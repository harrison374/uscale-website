/* Settings shared by both funnels. Leave a value empty until it is ready. */
window.FUNNEL_CONFIG = {
  // Calendly event each funnel books into, e.g. "https://calendly.com/harrison-uscale/free-audit"
  calendly: {
    "new-customers": "https://calendly.com/harrison-uscale/30min?primary_color=12804b",
    "scaling-plan": "https://calendly.com/harrison-uscale/30min?primary_color=12804b"
  },
  // Meta pixel on the "Uscale Ad Account" (Meta calls it "Uscale Tiktok LP Data")
  pixelId: "1349306696207789",
  api: "https://onboarding.uscale.co.uk"
};
(function () {
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), q = new URLSearchParams(location.search), c = window.FUNNEL_CONFIG;
  // Test overrides, only on this computer
  if (local && q.get("api")) c.api = q.get("api");
  if (local && q.get("cal")) c.calendly = { "new-customers": q.get("cal"), "scaling-plan": q.get("cal") };
  if (!c.pixelId) return;
  // UK law: nothing from Meta loads until the visitor says yes.
  var KEY = "uscale_ad_cookies", choice = null;
  try { choice = localStorage.getItem(KEY); } catch (e) {}
  if (choice === "yes") return track();
  if (choice === "no") return;
  var bar = document.createElement("div");
  bar.setAttribute("role", "region"); bar.setAttribute("aria-label", "Cookies");
  // On phones it sits over the top line, because at the bottom it would cover the Start button.
  var phone = matchMedia("(max-width:600px)").matches;
  bar.style.cssText = (phone ? "position:absolute;top:6px;left:50%;transform:translateX(-50%);font-size:13px;" : "position:fixed;left:12px;bottom:12px;font-size:14px;") + "z-index:50;box-sizing:border-box;max-width:calc(100vw - 24px);display:flex;gap:6px;align-items:center;white-space:nowrap;padding:7px 8px 7px 12px;border:1px solid var(--line);border-radius:12px;background:var(--panel);color:var(--text);line-height:1.4;box-shadow:0 8px 24px rgba(0,0,0,.18)";
  var link = "text-decoration:underline;color:inherit", btn = "font:inherit;font-weight:600;padding:4px 10px;border:1px solid var(--mark);border-radius:8px;background:transparent;color:var(--ink);cursor:pointer";
  bar.innerHTML = '<span style="margin-right:2px">Allow a Meta ads cookie? <a href="/privacy/" target="_blank" rel="noopener" style="' + link + '">Details</a></span><button type="button" style="' + btn + '">Yes</button><button type="button" style="' + btn + '">No</button>';
  var b = bar.querySelectorAll("button");
  function pick(v) { try { localStorage.setItem(KEY, v); } catch (e) {} bar.remove(); if (v === "yes") track(); }
  b[0].onclick = function () { pick("yes"); }; b[1].onclick = function () { pick("no"); };
  document.body.appendChild(bar);

  function track() {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq("init", c.pixelId); fbq("track", "PageView");
    if (document.body.hasAttribute("data-applied")) fbq("track", "SubmitApplication");
  }
})();
