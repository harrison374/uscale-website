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
  var tick = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 5"/></svg>';
  var go = '<svg width="13" height="13" viewBox="57.6 8.97 50 49.82" fill="currentColor" aria-hidden="true"><polygon points="57.6 8.97 57.6 29.6 72.5 29.6 57.6 44.5 57.6 58.79 72.49 58.79 86.97 44.31 86.97 58.79 107.6 58.79 107.6 8.97"/></svg>'; // the Uscale arrow

  root.innerHTML = '<div class="uf"><div class="uf-top"><span></span><div class="uf-bar" aria-hidden="true"><i></i></div></div><div class="uf-stage"></div>' +
    '<label class="uf-hp" aria-hidden="true">Leave this empty<input id="uf-fax" tabindex="-1" autocomplete="off"></label></div>';
  var stage = root.querySelector(".uf-stage"), head = root.querySelector(".uf-top"), count = head.querySelector("span"), bar = root.querySelector(".uf-bar i");
  // Extra questions only some people see are left out of the total until they reach them
  var base = steps.filter(function (s) { return s.key !== "budgetOk" && s.key !== "website"; }).length;

  function byKey(k) { return steps.filter(function (s) { return s.key === k; })[0]; }
  function mount(html, cls) { stage.innerHTML = '<form class="uf-step ' + (cls || "") + '" novalidate>' + html + "</form>"; stage.firstChild.onsubmit = function (e) { e.preventDefault(); submitStep(); }; }
  function show(step, cls) {
    cur = step; var shownAt = Date.now();
    var n = trail.length + 1, total = Math.max(base, n), isSel = step.type === "select", prev = answers[step.key];
    count.textContent = "Question " + n + " of " + total; bar.style.transform = "scaleX(" + n / total + ")";
    var ph = { email: "name@yourbrand.com", phone: "07400 123456", url: "yourbrand.com", text: "" }[step.type];
    var attrs = { email: 'type="email" autocomplete="email" inputmode="email"', phone: 'type="tel" autocomplete="tel-national"', url: 'type="text" inputmode="url" autocomplete="url"', text: 'type="text" autocomplete="' + step.ac + '"' }[step.type];
    var hint = step.d ? '<p class="uf-d" id="uf-d">' + step.d + "</p>" : "", desc = ' aria-describedby="' + (step.d ? "uf-d " : "") + 'uf-err"';
    mount((isSel
      ? '<p class="uf-q" id="uf-q" tabindex="-1">' + step.q + "</p>" + hint + '<div class="uf-opts" role="group" aria-labelledby="uf-q">' +
        step.options.map(function (o) { return '<button type="button" class="uf-opt" aria-pressed="' + (o === prev) + '"><span>' + o + "</span>" + tick + "</button>"; }).join("") + "</div>"
      : '<label class="uf-q" for="uf-i">' + step.q + "</label>" + hint + '<div class="uf-field">' +
        (step.type === "phone" ? '<select class="uf-cc" aria-label="Country code">' + CC.map(function (c) { return '<option value="' + c[0] + '">' + flag(c[0]) + " +" + c[1] + "</option>"; }).join("") + "</select>" : "") +
        '<input id="uf-i" maxlength="200" ' + attrs + ' placeholder="' + ph + '"' + desc + "></div>") +
      '<p class="uf-err" id="uf-err" role="alert" hidden></p><div class="uf-act">' + (trail.length ? '<button type="button" class="uf-back">Back</button>' : "") +
      (isSel && !prev ? "" : '<button class="btn"><span>Continue</span>' + go + "</button>") + "</div>", cls);
    var bk = stage.querySelector(".uf-back"); if (bk) bk.onclick = back;
    if (isSel) {
      var opts = [].slice.call(stage.querySelectorAll(".uf-opt"));
      opts.forEach(function (b, x) { b.onclick = function () {
        if (sending || Date.now() - shownAt < 350) return; // a double tap on Continue must not pick an answer
        answers[step.key] = step.options[x]; err("");
        opts.forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); });
        setTimeout(function () { if (cur === step) submitStep(); }, 220); // long enough to see the tick
      }; });
      stage.querySelector(".uf-q").focus({ preventScroll: true });
      return;
    }
    var i = stage.querySelector("#uf-i");
    if (step.type === "phone" && answers._phone) { i.value = answers._phone[1]; stage.querySelector(".uf-cc").value = answers._phone[0]; }
    else if (prev) i.value = prev;
    i.addEventListener("input", function () { err(""); });
    if (cls !== "first") i.focus({ preventScroll: true }); // don't pop the phone keyboard up on arrival
  }
  function err(m) {
    var p = stage.querySelector(".uf-err"), i = stage.querySelector("#uf-i"); if (p) { p.textContent = m; p.hidden = !m; }
    if (i) { if (m) { i.setAttribute("aria-invalid", "true"); i.focus({ preventScroll: true }); } else i.removeAttribute("aria-invalid"); }
    return false;
  }
  function check() {
    if (cur.type === "select") return cur.options.indexOf(answers[cur.key]) > -1 || err("Please choose one of the options");
    var v = stage.querySelector("#uf-i").value.trim();
    if (!v) return err("Please fill this in");
    if (cur.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return err("Enter a valid email, like name@yourbrand.com");
    if (cur.type === "url") { if (!/^(https?:\/\/)?[^\s\/.]+(\.[^\s\/.]+)+(\/\S*)?$/i.test(v)) return err("Enter a web address, like yourbrand.com"); }
    if (cur.type === "phone") {
      var c = stage.querySelector(".uf-cc").value, code = CC.filter(function (x) { return x[0] === c; })[0][1], digits = v.replace(/\D/g, "");
      if (/^\s*(\+|00)/.test(v)) digits = digits.replace(/^00/, ""); else digits = code + digits.replace(c === "IT" ? /^$/ : /^0/, "");
      if (digits.length < 8 || digits.length > 15 || /[a-z]/i.test(v)) return err("Enter a valid phone number, like 07400 123456");
      answers._phone = [c, v]; v = "+" + digits;
    }
    answers[cur.key] = v; return true;
  }
  function submitStep() {
    if (sending) return;
    if (!check()) return;
    var to = cur.next ? cur.next(answers[cur.key]) : steps[steps.indexOf(cur) + 1].key, step = byKey(to);
    if (step) { trail.push(cur); return show(step); }
    send(to);
  }
  function back() { if (!sending && trail.length) show(trail.pop(), "back"); }
  function send(to) {
    var btn = stage.querySelector(".btn"), bk = stage.querySelector(".uf-back"), used = trail.concat(cur).map(function (s) { return s.key; }), body = { funnel: funnel, outcome: to, company_fax: document.getElementById("uf-fax").value };
    used.forEach(function (k) { body[k] = answers[k]; }); // only answers on the route they took
    if (body.firstName) { body.name = body.firstName + " " + body.lastName; delete body.firstName; delete body.lastName; } else { body.name = body.fullName; delete body.fullName; }
    body.source = (qs.get("utm_source") || "").slice(0, 200); body.campaign = (qs.get("utm_campaign") || "").slice(0, 200); body.ad = (qs.get("utm_content") || "").slice(0, 200);
    if (!btn) { btn = document.createElement("button"); btn.className = "btn"; stage.querySelector(".uf-act").appendChild(btn); }
    sending = true; btn.disabled = true; btn.textContent = "Sending..."; if (bk) bk.disabled = true;
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 60000);
    fetch(API + "/api/funnel-lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: ctl.signal })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.ok) throw new Error(j.error || ""); }); })
      .then(function () {
        try { sessionStorage.setItem("uscale_lead", JSON.stringify({ name: body.name, email: body.email })); } catch (e) {}
        if (to === "done") { head.hidden = true; head.style.display = "none"; mount('<p class="uf-done" role="status">All done! Thanks for your time!</p>'); return; }
        location.href = to + "/" + location.search; // search holds ad tags only, never their details
      })
      .catch(function () { sending = false; btn.disabled = false; if (bk) bk.disabled = false; btn.textContent = "Try again"; err("Sorry, that didn't send. Please try again, or email harrison@uscale.co.uk"); })
      .finally(function () { clearTimeout(t); });
  }
  show(steps[0], "first");
})();
