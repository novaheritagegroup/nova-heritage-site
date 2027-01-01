/* Plan finder: recommends one plan at one price. Prices must match standards/pricing.md in nhg_main. */
  (function () {
    var CAL = "https://calendly.com/greg-novaheritagegroupllc/fit-call";
    var NEED = { key: "need", q: "What do you want help with most?", opts: [
        ["books", "Monthly books"], ["behind", "Books that are behind"],
        ["payroll", "Payroll"], ["tax", "Just my tax return"],
        ["leads", "More customers: Google, ads, social or email"],
        ["ai", "Missed calls and busywork: AI"],
        ["all", "All of it: books, marketing and AI"], ["unsure", "Not sure yet"] ] };
    var BOOKS = [
      { key: "now", q: "Who handles your books today?", opts: [
        ["me", "Me, or nobody"], ["inhouse", "My spouse or someone in-house"],
        ["bookkeeper", "An outside bookkeeper"], ["cpa_year", "A CPA, mostly at tax time"],
        ["cpa_month", "A CPA, every month"] ] },
      { key: "emp", q: "How many people are on payroll?", opts: [
        ["0", "None (just me, or 1099 subs)"], ["1-5", "1 to 5"], ["6-15", "6 to 15"], ["16+", "16 or more"] ] },
      { key: "stax", q: "Do you collect sales tax?", opts: [
        ["yes", "Yes"], ["no", "No"], ["unsure", "Not sure"] ] } ];
    var LEADS = [ { key: "chan", q: "Where do you want to start?", opts: [
        ["gbp", "More Google reviews and a better Google profile"], ["email", "Email my past customers"],
        ["seo", "Show up in local search, Maps and AI answers"], ["social", "Regular social posts"],
        ["ads", "Google Ads"], ["four", "All four: ads, Google profile, social and email"],
        ["site", "A new website"], ["crm", "One place to track every lead"] ] } ];
    var AI = [ { key: "slip", q: "What's slipping right now?", opts: [
        ["sales", "Quotes that go quiet and leads I never get back to"], ["office", "Chasing invoices, receipts and bills"],
        ["text", "Missed calls (I just need a text-back)"], ["team", "All of it: calls, quotes and invoices"] ] } ];
    function questions() {
      if (A.need === "leads") return [NEED].concat(LEADS);
      if (A.need === "ai") return [NEED].concat(AI);
      if (A.need === "tax" || A.need === "all" || A.need === "unsure") return [NEED];
      return [NEED].concat(BOOKS);
    }
    var A = {}, step = 0;
    var body = document.getElementById("finderBody"), count = document.getElementById("finderCount");
    if (!body) return;

    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }

    function render() {
      body.innerHTML = "";
      var Q = questions();
      if (step >= Q.length) return result();
      var item = Q[step];
      count.textContent = step === 0 ? "A few quick questions. No email required." : "Question " + (step + 1) + " of " + Q.length;
      body.appendChild(el("p", "q", item.q));
      var opts = el("div", "opts");
      item.opts.forEach(function (o) {
        var b = el("button", null, o[1]); b.type = "button";
        b.addEventListener("click", function () { if (item.key === "need") A = {}; A[item.key] = o[0]; step++; render(); });
        opts.appendChild(b);
      });
      body.appendChild(opts);
      if (step > 0) { var back = el("button", "back", "← Back"); back.type = "button"; back.addEventListener("click", function () { step--; render(); }); body.appendChild(back); }
    }

    function pick() {
      var SETUP = "This is a starting point, not a quote. Setup is a one-time fee, and the monthly is month to month.";
      var MORE = "Want more than one? All four marketing channels are $1,250/mo, or get everything in Growth Partner";
      var AUDIT = { plan: "Growth Audit", price: "$499 one-time", why: ["I check your books for anything costing you money", "I review your website, Google profile and ads", "I set up three AI quick wins and hand you a 90-day plan", "The $499 comes off any plan or setup you start within 30 days"], fine: "This is a starting point, not a quote. Book a fit call to start your Growth Audit." };
      var GP = { plan: "Growth Partner", price: "$2,995/mo + $2,500 setup", why: ["Everything in Essentials: books, payroll and sales tax", "Google Ads, Google profile and reviews, social posts and email, managed every month", "The whole AI team on your company brain: sales rep, office manager and front desk", "Want the AI team and books without marketing? Whole Office is $1,795/mo. Not ready for monthly? Start with the $499 Growth Audit"], fine: SETUP };
      if (A.need === "unsure") return AUDIT;
      if (A.need === "all") return GP;
      if (A.need === "leads") {
        var L = {
          gbp: { plan: "Google profile & reviews", price: "$250/mo + $399 setup", why: ["Weekly Google Business Profile posts and photos", "A review-request text after every job", "Replies to every review", MORE] },
          email: { plan: "Email", price: "$300/mo + $499 setup", why: ["Two emails a month to your customer list", "Automatic follow-ups for estimates, seasonal reminders and win-backs", MORE] },
          seo: { plan: "Local SEO & AI search", price: "$400/mo + $499 setup", why: ["Service and area pages, listings and reviews tuned for Maps and local search", "Tuned to show up in AI answers like ChatGPT", "Calls and booked jobs from search, tracked every month"] },
          social: { plan: "Social posts", price: "$500/mo + $499 setup", why: ["Three posts a week on Facebook and Instagram", "Built from your real jobs, drafted for your OK before they go out", MORE] },
          ads: { plan: "Google Ads", price: "$600/mo + $750 setup", why: ["Ads built around the jobs and areas you want", "Call tracking and weekly trimming toward booked jobs", "Ad spend is paid to Google directly", MORE] },
          four: { plan: "All four channels", price: "$1,250/mo + $1,500 setup", why: ["Google Ads, Google profile and reviews, social posts and email, managed together", "One monthly report tied to booked jobs", "$400 a month less than buying each channel on its own", "Want your books and the AI team too? That's Growth Partner, $2,995/mo"] },
          site: { plan: "Website build", price: "from $1,500 one-time", why: ["A fast, mobile-friendly site built to rank on Google", "Call and booking tracking set up", "Kept up to date on the Growth Partner plan"], fine: "This is a starting point, not a quote. I quote the site at a fixed price on the fit call." },
          crm: { plan: "CRM & lead tracking", price: "$1,500 one-time setup", why: ["Every lead from calls, forms, ads and Google in one place, with its source", "Each won job tied to its invoice in your books"] } };
        var l = L[A.chan] || AUDIT; if (!l.fine) l.fine = SETUP; return l;
      }
      if (A.need === "ai") {
        var I = {
          sales: { plan: "AI sales rep", price: "$499/mo + $1,500 setup", why: ["Follows up every open quote at 2, 7 and 14 days", "Checks back in with leads that went quiet", "Nothing goes out until you've approved how it reads"] },
          office: { plan: "AI office manager", price: "$499/mo + $750 setup", why: ["Invoice reminders before and after the due date", "Receipts and bills sorted into your books", "A short cash note on Mondays when something needs you"] },
          team: { plan: "AI team", price: "$1,299/mo + $2,500 setup", why: ["The AI sales rep and the AI office manager", "Plus an AI front desk: missed-call text-back, website chat and phone", "One inbox and one weekly report"] },
          text: { plan: "Lead response", price: "$199/mo, no setup fee", why: ["Missed-call text-back in seconds", "Instant replies to web and Google leads, so no lead goes cold", "Up to 500 texts a month"] }
        };
        var a = I[A.slip] || AUDIT; if (!a.fine) a.fine = SETUP; return a;
      }
      if (A.need === "tax") return { plan: "Tax preparation", price: "Personal from $199 · Business from $850",
        why: ["Personal 1040 + Missouri from $199 ($349 with a Schedule C)", "Business returns (1120-S or 1065) from $850", "Business returns are included in the S-Corp Owner and Full Department plans"], fine: "This is a starting point, not a quote. You get one fixed price before I start your return." };
      var emp = A.emp, r;
      var AUDIT = { plan: "Growth Audit", price: "$499 one-time", why: ["I check your books for anything costing you money", "I review your website, Google profile and ads", "I set up three AI quick wins and hand you a 90-day plan"], fine: "This is a starting point, not a quote. Book a fit call to start your Growth Audit. It's the first step toward my Growth Partner plan." };
      if (emp === "16+") r = { plan: "Fractional CFO", price: "from $2,000/mo, quoted", why: ["Books, payroll, sales tax and your business return", "Live profit dashboard and a monthly review call", "Budget vs. actual and a 12-month forecast"] };
      else if (emp === "6-15") r = { plan: "Full Department", price: "$1,000/mo", why: ["Everything in Essentials", "Your business tax return (1120-S or 1065) included", "A quarterly planning call"] };
      else if (emp === "0" && A.need === "payroll") r = { plan: "S-Corp Owner", price: "$399/mo", why: ["For an S-corp where you're the only one on payroll", "Books closed by the 5th, plus your owner payroll, payroll tax filings and W-2", "Your federal and Missouri S-corp returns and a quarterly reasonable-salary check"], fine: "This is a starting point, not a quote. The fit call confirms the plan and the price. S-corp election and owner payroll setup is $500 with this plan, instead of $750 on its own." };
      else if (emp === "1-5" || A.need === "payroll") r = { plan: "Essentials", price: "$500/mo", why: ["Monthly books, closed by the 5th", "Payroll, payroll tax filings, W-2s and 1099s", "Sales tax filings for up to 2 states"] };
      else if (emp === "0" && A.stax === "no" && (A.need === "books" || A.need === "unsure") && (A.now === "me" || A.now === "inhouse")) r = { plan: "Autopilot Books", price: "$149/mo", href: "/autopilot-books/", cta: "See Autopilot Books", why: ["Bank and card feeds categorized automatically, reviewed every month", "Profit and loss report and dashboard by the 5th", "Email support, up to 75 transactions a month. Need calls or 1099s? Launch is $250/mo"], fine: "This is a starting point, not a quote. Autopilot Books has no setup fee." };
      else r = { plan: "Launch", price: A.stax === "yes" ? "$250/mo + $75/mo for sales tax filing" : "$250/mo", why: ["Monthly books and reconciliations", "A simple monthly profit and loss report", "1099s for up to 5 contractors"], fine: "This is a starting point, not a quote. The fit call confirms the plan and the price. Launch has no setup fee." };
      if (r.plan === "Launch" && emp === "0") r.why.push("Taxed as an S-corp with just you on payroll? My S-Corp Owner plan is $399/mo with your owner payroll and S-corp returns");
      if (A.need === "behind") r.why.push("Plus a fixed catch-up quote, and free 1099 filing when you start a plan by January 15");
      r.why.push("Want help growing too? My $499 Growth Audit checks your books, website and ads and sets up three AI quick wins");
      if (A.now === "cpa_year") r.why.push("Keep your CPA for the return. Your CPA gets clean, reconciled books at year end");
      return r;
    }

    function result() {
      var r = pick();
      count.textContent = "Your starting point";
      var wrap = el("div", "result");
      wrap.appendChild(el("p", "q", "Based on your answers, start with:"));
      wrap.appendChild(el("p", "result-plan", r.plan));
      wrap.appendChild(el("p", "result-price", r.price));
      var ul = el("ul"); r.why.forEach(function (w) { ul.appendChild(el("li", null, w)); }); wrap.appendChild(ul);
      var summary = "Plan finder: need=" + A.need + "; books today=" + (A.now || "-") + "; payroll=" + (A.emp || "-") + "; sales tax=" + (A.stax || "-") + "; marketing=" + (A.chan || "-") + "; AI=" + (A.slip || "-") + "; suggested=" + r.plan;
      var cta = el("a", "cta", r.cta || "Book a 15-minute fit call");
      if (r.href) { cta.href = r.href; } else { cta.href = CAL + "?a1=" + encodeURIComponent(summary); cta.target = "_blank"; cta.rel = "noopener"; }
      wrap.appendChild(cta);
      wrap.appendChild(el("p", "fine", r.fine || "This is a starting point, not a quote. The fit call confirms the plan and the price, and the setup fee is waived if you sign within 7 days of it."));
      var again = el("button", "back", "Start over"); again.type = "button";
      again.addEventListener("click", function () { A = {}; step = 0; render(); });
      wrap.appendChild(again);
      body.appendChild(wrap);
      if (window.gtag) gtag("event", "plan_finder_complete", { need: A.need, books_today: A.now || "", payroll: A.emp || "", sales_tax: A.stax || "", marketing: A.chan || "", ai: A.slip || "", suggested_plan: r.plan });
    }

    render();
  })();
(function () {
  var f = document.getElementById("calcForm"); if (!f) return;
  var out = document.getElementById("calcOut");
  function num(id, max) { var v = parseFloat(document.getElementById(id).value); if (!isFinite(v) || v < 0) v = 0; return Math.min(v, max); }
  function money(n) { return "$" + Math.round(n).toLocaleString("en-US"); }
  function run() {
    var missed = num("cMissed", 500), book = num("cBook", 100) / 100, job = num("cJob", 100000);
    var jobs = missed * 4.33 * book, lost = jobs * job;
    out.textContent = "";
    var big = document.createElement("div"); big.className = "big";
    big.textContent = "About " + money(lost) + " a month";
    var p1 = document.createElement("p");
    p1.textContent = "That's roughly " + (Math.round(jobs * 10) / 10) + " jobs a month that may go to the next company on Google.";
    var p2 = document.createElement("p");
    if (lost <= 0) { p2.textContent = "Change the numbers above to see your estimate."; }
    else if (lost < 1500) { p2.textContent = "Missed-call text-back is $199 a month: every missed call gets a text in seconds. Winning back one job a month would cover it" + (job >= 199 ? "." : " or come close."); }
    else { p2.textContent = "The AI team is $1,299 a month: an AI front desk that texts back and answers your phone and website chat, plus a sales rep that follows up every quote. Missed-call text-back alone is $199."; }
    out.appendChild(big); out.appendChild(p1); out.appendChild(p2);
  }
  f.addEventListener("input", run); run();
})();
(function () {
  // A link to one plan (/pricing/#whole-office) opens it.
  function open() { var d = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (d && d.tagName === 'DETAILS') { d.open = true; d.scrollIntoView(); } }
  addEventListener('hashchange', open); open();
})();
