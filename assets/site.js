/* Homepage and pricing page: old price links, the January offer, the form's two steps and the phone bar. */
(function () {
  // Prices moved to their own page. Old links such as /#marketing still land on the right spot.
  var moved = /^#(pricing|ai-employees|missed-call-calculator|find-your-plan|plan-finder|projects|numbers|addons|leads|marketing|autopilot|ai|agents|offer|how)$/;
  function forward() {
    if (!document.body.hasAttribute('data-home') || !moved.test(location.hash)) return;
    location.replace((document.body.getAttribute('data-pricing') || '/pricing/') + location.search + (location.hash === '#pricing' ? '' : location.hash));
  }
  forward();
  addEventListener('hashchange', forward);

  // The free 1099 offer ends January 15, 2027, Central time.
  if (Date.now() >= Date.parse('2027-01-16T00:00:00-06:00')) document.querySelectorAll('[data-until-jan15]').forEach(function (n) { n.remove(); });

  var menu = document.querySelector('.menu');
  if (menu) {
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) menu.open = false; });
    document.addEventListener('click', function (e) { if (!menu.contains(e.target)) menu.open = false; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu.open = false; });
  }

  function track(name, more) { if (window.gtag) gtag('event', name, Object.assign({ page_path: location.pathname }, more || {})); }

  // The form asks one thing first. Name and email appear once something is picked.
  document.querySelectorAll('form.leadform').forEach(function (form) {
    var started = false;
    form.classList.add('steps');
    function check(ev) {
      if (!form.querySelector('[name^=topic_]:checked')) return;
      form.classList.add('open');
      if (ev && !started) { started = true; track('lead_form_start'); }
    }
    form.addEventListener('change', check);
    check();
  });

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="/books-checkup"]');
    if (a) track('books_checkup_click');
  });

  var bar = document.querySelector('.quick'), ask = document.getElementById('ask');
  if (bar && ask && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (s) { bar.classList.toggle('off', s[s.length - 1].isIntersecting); }, { threshold: 0.05 }).observe(ask);
  }
})();
