(function () {
  var box = document.getElementById("calendly-widget"), base = window.FUNNEL_CONFIG.calendly[box.dataset.funnel], lead = {};
  try { lead = JSON.parse(sessionStorage.getItem("uscale_lead")) || {}; } catch (e) {}
  if (!base) {
    box.className = "cal-missing"; box.innerHTML = '<p>Online booking opens soon. Email <a href="mailto:harrison@uscale.co.uk">harrison@uscale.co.uk</a> with a few times that suit you.</p>';
  } else {
    var s = document.createElement("script"); s.src = "https://assets.calendly.com/assets/external/widget.js"; s.async = true;
    s.onload = function () {
      Calendly.initInlineWidget({
        url: base + (base.indexOf("?") < 0 ? "?" : "&") + "hide_event_type_details=1&hide_gdpr_banner=1&background_color=ffffff&text_color=0f1714",
        parentElement: box, prefill: { name: lead.name || "", email: lead.email || "" }
      });
    };
    document.head.appendChild(s);
    window.addEventListener("message", function (e) {
      if (e.origin !== "https://calendly.com" || !e.data || e.data.event !== "calendly.page_height") return;
      var f = box.querySelector("iframe"), h = parseInt(e.data.payload && e.data.payload.height, 10);
      if (f && h) { h = Math.max(h, box.offsetHeight); // only ever grow, so the page never jumps
        f.style.height = h + "px"; box.style.height = h + "px"; }
    });
  }
  var o = document.getElementById("exitPopup"), shown = false, from;
  function show() {
    try { if (sessionStorage.getItem("uscale_exit")) return; sessionStorage.setItem("uscale_exit", "1"); } catch (e) {}
    if (shown) return; shown = true; from = document.activeElement; o.classList.add("show"); document.getElementById("exitCta").focus();
  }
  function hide() { if (!o.classList.contains("show")) return; o.classList.remove("show"); if (from) from.focus(); }
  document.addEventListener("mouseout", function (e) { if (!e.relatedTarget && e.clientY <= 0) show(); });
  document.getElementById("exitClose").onclick = hide;
  document.getElementById("exitCta").onclick = function () { hide(); box.scrollIntoView({ behavior: "smooth", block: "start" }); };
  o.onclick = function (e) { if (e.target === o) hide(); };
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") hide(); });
})();
