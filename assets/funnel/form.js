(function () {
  var root = document.getElementById("apply-form"); if (!root) return;
  var funnel = root.dataset.funnel, API = window.FUNNEL_CONFIG.api.replace(/\/$/, "");
  var qs = new URLSearchParams(location.search);
  fetch(API + "/", { mode: "no-cors", cache: "no-store" }).catch(function () {}); // wake the server early

  var REVENUE = ["£30,000 - £50,000", "£50,000 - £100,000", "£100,000 - £500,000", "£500,000 - £1,000,000", "£1,000,000+"];
  var email = { key: "email", type: "email", q: "Your Email Address", d: "Please use your business email address" };
  var phone = { key: "phone", type: "phone", q: "Your Phone Number" };
  var FORMS = {
    "new-customers": [
      { key: "firstName", type: "text", q: "Your First Name", ac: "given-name" },
      { key: "lastName", type: "text", q: "Your Last Name", ac: "family-name" },
      email, phone,
      { key: "revenue", type: "select", q: "Last question! What is your average monthly revenue?", d: "Across the whole business.",
        options: ["£0 - £10,000", "£10,000 - £30,000"].concat(REVENUE),
        next: function (v) { return v === "£0 - £10,000" || v === "£10,000 - £30,000" ? "budgetOk" : "book"; } },
      { key: "budgetOk", type: "select", q: "Our clients typically invest a minimum of £50-100/day in ad spend. Are you comfortable with this level of investment?",
        options: ["Yes", "No"], next: function (v) { return v === "Yes" ? "book" : "done"; } }
    ],
    "scaling-plan": [
      { key: "fullName", type: "text", q: "Your Full Name", ac: "name" },
      email, phone,
      { key: "revenue", type: "select", q: "What’s your average monthly revenue?", d: "Across the whole business, not just one product.",
        options: ["£0 - £10,000", "£10,000 - £20,000", "£20,000 - £30,000"].concat(REVENUE),
        next: function (v) { return v === "£0 - £10,000" || v === "£10,000 - £20,000" ? "website" : "book"; } },
      { key: "website", type: "url", q: "What is your website URL?", d: "Put NA.com if you don’t have one", next: function () { return "more-info"; } }
    ]
  };
  var steps = FORMS[funnel], answers = {}, trail = [], cur = null, sending = false;
  var CC = [["GB","44"],["US","1"],["CA","1"],["IE","353"],["AU","61"],["NZ","64"],["AT","43"],["BE","32"],["BG","359"],["BR","55"],["CH","41"],["CY","357"],["CZ","420"],["DE","49"],["DK","45"],["EE","372"],["ES","34"],["FI","358"],["FR","33"],["GR","30"],["HK","852"],["HR","385"],["HU","36"],["IL","972"],["IN","91"],["IT","39"],["JP","81"],["LT","370"],["LU","352"],["LV","371"],["MT","356"],["MX","52"],["NL","31"],["NO","47"],["PL","48"],["PT","351"],["RO","40"],["SA","966"],["SE","46"],["SG","65"],["SI","386"],["SK","421"],["TR","90"],["UA","380"],["AE","971"],["ZA","27"]];
  var flag = function (c) { return String.fromCodePoint(127397 + c.charCodeAt(0), 127397 + c.charCodeAt(1)); };
  var chev = function (up) { return '<svg width="16" height="10" viewBox="0 0 16 10" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="' + (up ? "M2 8l6-6 6 6" : "M2 2l6 6 6-6") + '"/></svg>'; };

  root.innerHTML = '<div class="uf"><div class="uf-bar"><i></i></div><div class="uf-stage"></div>' +
    '<div class="uf-nav" hidden><button type="button" aria-label="Previous question">' + chev(true) + '</button><button type="button" aria-label="Next question">' + chev(false) + '</button></div>' +
    '<label class="uf-hp" aria-hidden="true">Leave this empty<input id="uf-fax" tabindex="-1" autocomplete="off"></label></div>';
  var stage = root.querySelector(".uf-stage"), bar = root.querySelector(".uf-bar i"), nav = root.querySelector(".uf-nav");
  nav.style.display = "none";
  nav.children[0].onclick = back; nav.children[1].onclick = submitStep;

  function byKey(k) { return steps.filter(function (s) { return s.key === k; })[0]; }
  function mount(html, isBack) { stage.innerHTML = '<form class="uf-step' + (isBack ? " back" : "") + '" novalidate><div class="uf-in">' + html + "</div></form>"; stage.firstChild.onsubmit = function (e) { e.preventDefault(); submitStep(); }; }
  function welcome() {
    mount('<div class="uf-center"><span class="uf-q">Tap start 👇 (takes 60 seconds)</span><div class="uf-ok"><button class="uf-btn">Start</button></div></div>');
    stage.firstChild.style.animation = "none"; // the Start button must show instantly
  }
  function show(step, isBack) {
    cur = step; nav.style.display = "flex"; nav.children[0].disabled = !trail.length;
    var n = trail.length + 1, isSel = step.type === "select";
    bar.style.width = Math.round((n - 1) / steps.length * 100) + "%";
    var ph = { email: "name@example.com", phone: "07400 123456", url: "https://", select: "Type or select an option", text: "Type your answer here..." }[step.type];
    var attrs = { email: 'type="email" autocomplete="email" inputmode="email"', phone: 'type="tel" autocomplete="tel-national"', url: 'type="text" inputmode="url" autocomplete="url"', select: 'type="text" role="combobox" aria-expanded="false" aria-controls="uf-list" autocomplete="off"', text: 'type="text" autocomplete="' + step.ac + '"' }[step.type];
    mount('<label class="uf-q" for="uf-i"><span class="uf-n">' + n + " →</span>" + step.q + "*</label>" + (step.d ? '<p class="uf-d" id="uf-d">' + step.d + "</p>" : "") +
      '<div class="uf-field">' + (step.type === "phone" ? '<select class="uf-cc" aria-label="Country code">' + CC.map(function (c) { return '<option value="' + c[0] + '">' + flag(c[0]) + " +" + c[1] + "</option>"; }).join("") + "</select>" : "") +
      '<input id="uf-i" maxlength="200" ' + attrs + ' placeholder="' + ph + '"' + (step.d ? ' aria-describedby="uf-d"' : "") + ">" +
      (isSel ? '<button type="button" class="uf-chev" tabindex="-1" aria-label="Show options">' + chev(false) + "</button>" : "") + "</div>" +
      (isSel ? '<ul class="uf-list" id="uf-list" role="listbox" hidden></ul>' : "") +
      '<p class="uf-err" role="alert" hidden></p><div class="uf-ok"><button class="uf-btn">OK</button><span class="uf-key">press <b>Enter ↵</b></span></div>', isBack);
    var i = stage.querySelector("#uf-i"), prev = answers[step.key];
    if (step.type === "phone" && answers._phone) { i.value = answers._phone[1]; stage.querySelector(".uf-cc").value = answers._phone[0]; }
    else if (prev) i.value = prev;
    i.addEventListener("input", function () { err(""); });
    if (isSel) combo(step, i);
    i.focus({ preventScroll: true });
  }
  function combo(step, i) {
    var list = stage.querySelector(".uf-list"), on = -1;
    function draw(filter) {
      var f = filter.trim().toLowerCase().replace(/,/g, ""), opts = step.options.filter(function (o) { return o.toLowerCase().replace(/,/g, "").indexOf(f) > -1; });
      on = -1; list.innerHTML = opts.map(function (o, n) { return '<li role="option" aria-selected="false" id="uf-o' + n + '">' + o + "</li>"; }).join("");
      list.hidden = !opts.length; i.setAttribute("aria-expanded", String(!!opts.length)); i.removeAttribute("aria-activedescendant");
    }
    function close() { list.hidden = true; i.setAttribute("aria-expanded", "false"); }
    function pick(li) { i.value = li.textContent; close(); err(""); setTimeout(submitStep, 180); }
    i.onclick = function () { if (list.hidden) draw(""); };
    i.addEventListener("input", function () { draw(i.value); });
    stage.querySelector(".uf-chev").onclick = function () { if (list.hidden) { draw(""); i.focus(); } else close(); };
    list.onclick = function (e) { if (e.target.tagName === "LI") pick(e.target); };
    i.onkeydown = function (e) {
      var li = list.children;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault(); if (list.hidden) { draw(""); li = list.children; } if (!li.length) return;
        if (li[on]) { li[on].classList.remove("on"); li[on].setAttribute("aria-selected", "false"); }
        on = (on + (e.key === "ArrowDown" ? 1 : on < 0 ? 0 : -1) + li.length) % li.length;
        li[on].classList.add("on"); li[on].setAttribute("aria-selected", "true"); li[on].scrollIntoView({ block: "nearest" }); i.setAttribute("aria-activedescendant", li[on].id);
      } else if (e.key === "Enter" && !list.hidden && (li[on] || li.length === 1)) { e.preventDefault(); pick(li[on] || li[0]); }
      else if (e.key === "Escape") close();
    };
  }
  function err(m) { var p = stage.querySelector(".uf-err"); if (p) { p.textContent = m; p.hidden = !m; } return false; }
  function check() {
    var v = stage.querySelector("#uf-i").value.trim();
    if (!v) return err("Please fill this in");
    if (cur.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return err("Hmm... that email doesn't look right");
    if (cur.type === "url") { if (!/^(https?:\/\/)?[^\s\/.]+(\.[^\s\/.]+)+(\/\S*)?$/i.test(v)) return err("Hmm... that web address doesn't look right"); }
    if (cur.type === "select" && cur.options.indexOf(v) < 0) return err("Please choose an option from the list");
    if (cur.type === "phone") {
      var c = stage.querySelector(".uf-cc").value, code = CC.filter(function (x) { return x[0] === c; })[0][1], digits = v.replace(/\D/g, "");
      if (/^\s*(\+|00)/.test(v)) digits = digits.replace(/^00/, ""); else digits = code + digits.replace(c === "IT" ? /^$/ : /^0/, "");
      if (digits.length < 8 || digits.length > 15 || /[a-z]/i.test(v)) return err("Hmm... that phone number doesn't look right");
      answers._phone = [c, v]; v = "+" + digits;
    }
    answers[cur.key] = v; return true;
  }
  function submitStep() {
    if (sending) return;
    if (!cur) return show(steps[0]);
    if (!check()) return;
    var to = cur.next ? cur.next(answers[cur.key]) : steps[steps.indexOf(cur) + 1].key, step = byKey(to);
    if (step) { trail.push(cur); return show(step); }
    send(to);
  }
  function back() { if (!sending && trail.length) show(trail.pop(), true); }
  function send(to) {
    var btn = stage.querySelector(".uf-btn"), used = trail.concat(cur).map(function (s) { return s.key; }), body = { funnel: funnel, outcome: to, company_fax: document.getElementById("uf-fax").value };
    used.forEach(function (k) { body[k] = answers[k]; }); // only answers on the route they took
    if (body.firstName) { body.name = body.firstName + " " + body.lastName; delete body.firstName; delete body.lastName; } else { body.name = body.fullName; delete body.fullName; }
    body.source = (qs.get("utm_source") || "").slice(0, 200); body.campaign = (qs.get("utm_campaign") || "").slice(0, 200); body.ad = (qs.get("utm_content") || "").slice(0, 200);
    sending = true; btn.disabled = true; btn.textContent = "Sending..."; bar.style.width = "100%";
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 60000);
    fetch(API + "/api/funnel-lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: ctl.signal })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.ok) throw new Error(j.error || ""); }); })
      .then(function () {
        try { sessionStorage.setItem("uscale_lead", JSON.stringify({ name: body.name, email: body.email })); } catch (e) {}
        if (to === "done") { nav.style.display = "none"; mount('<div class="uf-center"><span class="uf-q" role="status">All done! Thanks for your time!</span></div>'); return; }
        location.href = to + "/" + location.search; // search holds ad tags only, never their details
      })
      .catch(function () { sending = false; btn.disabled = false; btn.textContent = "Try again"; err("Sorry, that didn't send. Please try again, or email harrison@uscale.co.uk"); })
      .finally(function () { clearTimeout(t); });
  }
  welcome();
})();
