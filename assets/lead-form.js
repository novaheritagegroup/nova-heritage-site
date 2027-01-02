/* The "tell me what you need" form. It works without this file too (the form then posts to a plain page).
 * With it: remembers which ad, post or page someone came from, sends without leaving the page, and shows the answer. */
(function () {
  var KEY = 'nhg-from';
  var q = new URLSearchParams(location.search);
  var from = {};
  try { from = JSON.parse(sessionStorage.getItem(KEY) || '{}'); } catch (e) {}
  // A paid Google click is always "gads", with the campaign's name, or its number when the link has no name.
  var paid = q.get('gclid') || q.get('gbraid') || q.get('wbraid') || q.get('utm_medium') === 'cpc';
  if (q.get('utm_source') || paid) {
    from = { source: paid ? 'gads' : q.get('utm_source'), campaign: q.get('utm_campaign') || q.get('gad_campaignid') || '' };
    try { sessionStorage.setItem(KEY, JSON.stringify(from)); } catch (e) {}
  }

  function el(tag, text, cls) { var n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; }

  document.querySelectorAll('form.leadform').forEach(function (form) {
    var opened = Date.now(), err = form.querySelector('.err'), btn = form.querySelector('button'), phone = form.querySelector('.phone');
    form.elements.source.value = from.source || form.elements.source.value;
    form.elements.campaign.value = from.campaign || '';
    form.elements.page.value = location.pathname;
    form.noValidate = true;
    (q.get('topic') || '').split(',').forEach(function (t) { var c = /^[a-z0-9]+$/.test(t) && form.elements['topic_' + t]; if (c) c.checked = true; });
    if (/^(front-office|books)$/.test(q.get('check') || '')) form.elements.check.value = q.get('check');
    if (/\btax\b/.test(q.get('topic') || '')) form.querySelector('.tax').open = true;

    function call() { return form.querySelector('[name=contact][value=call]').checked; }
    function showPhone() { phone.hidden = !call(); }
    form.addEventListener('change', showPhone);
    showPhone();

    // The homepage counts this itself (site.js); every other page counts it here.
    var started = form.classList.contains('steps');
    form.addEventListener('input', function () {
      if (started || form.classList.contains('steps')) return;
      started = true;
      if (window.gtag) gtag('event', 'lead_form_start', { page_path: location.pathname });
    });
    // The bar at the bottom of a phone screen steps aside while the form is in view.
    var bar = document.querySelector('.sticky-call');
    if (bar && 'IntersectionObserver' in window) new IntersectionObserver(function (s) { bar.classList.toggle('off', s[s.length - 1].isIntersecting); }, { rootMargin: '-25% 0px -25% 0px' }).observe(form);

    function fail(msg, field) { err.textContent = msg; err.hidden = false; btn.disabled = false; btn.textContent = btn.dataset.label; if (field) field.focus(); else err.scrollIntoView({ block: 'nearest' }); }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      err.hidden = true;
      var topics = [].slice.call(form.querySelectorAll('[name^=topic_]:checked')).map(function (c) { return c.name.slice(6); });
      if (!topics.length) return fail(form.querySelector('.tax').open ? 'For taxes, call (913) 213-3503 or pick a time above. To send this form, pick something else you need too.' : 'Pick at least one thing you need help with.', form.querySelector('[name^=topic_]'));
      if (!form.elements.first_name.value.trim()) return fail('Please add your first name.', form.elements.first_name);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.elements.email.value.trim())) return fail('Please check your email address.', form.elements.email);
      if (call() && form.elements.phone.value.replace(/\D/g, '').length < 10) return fail('Please add a phone number so I can call you, or pick email.', form.elements.phone);
      var data = new URLSearchParams(new FormData(form));
      data.set('topics', topics.join(','));
      data.set('took', String(Date.now() - opened));
      btn.disabled = true;
      btn.textContent = 'Sending...';
      var sending = window.LEAD_PREVIEW ? window.LEAD_PREVIEW(data) : fetch(form.action, { method: 'POST', headers: { accept: 'application/json' }, body: data }).then(function (r) { return r.json(); });
      Promise.resolve(sending).then(function (a) {
        if (!a.ok) return fail(a.error || 'That didn\'t go through. Please call me at (913) 213-3503.');
        if (window.gtag) gtag('event', 'generate_lead', { method: 'lead_form', lead_source: form.elements.source.value || 'website', page_path: location.pathname });
        show(a);
      }).catch(function () { fail('That didn\'t go through. Try once more, or call me at (913) 213-3503.'); });
    });

    function show(a) {
      var d = el('div', '', 'done');
      d.tabIndex = -1;
      d.appendChild(el('h3', 'Thanks, ' + a.first + '. I have it.'));
      d.appendChild(el('p', 'I read these myself. ' + (a.contact === 'call' ? 'I\'ll call you by ' : 'You\'ll hear from me by email by ') + a.by + ' with what I\'d do, what it would cost, and whether you need me at all.'));
      if (a.lines.length) {
        var c = el('div', '', 'costs');
        a.lines.forEach(function (l) { var p = el('p'), as = form.querySelector('[data-as="' + l.label + '"]'); p.appendChild(el('strong', as ? as.textContent : l.label)); p.appendChild(document.createTextNode(l.price)); c.appendChild(p); });
        d.appendChild(c);
      }
      var b = el('a', 'Rather talk? Pick a time', 'btn');
      b.href = a.book; b.target = '_blank'; b.rel = 'noopener';
      d.appendChild(b);
      form.replaceChildren(d);
      d.focus({ preventScroll: true });
      form.scrollIntoView({ block: 'center' });
    }
  });
})();
