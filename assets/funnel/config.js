/* Settings shared by both funnels. Leave a value empty until it is ready. */
window.FUNNEL_CONFIG = {
  // Calendly event each funnel books into, e.g. "https://calendly.com/harrison-uscale/free-audit"
  calendly: {
    "new-customers": "https://calendly.com/harrison-uscale/30min?primary_color=53b536",
    "scaling-plan": "https://calendly.com/harrison-uscale/30min?primary_color=53b536"
  },
  // Uscale's own Meta pixel ID
  pixelId: "",
  api: "https://onboarding.uscale.co.uk"
};
(function () {
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), q = new URLSearchParams(location.search), c = window.FUNNEL_CONFIG;
  // Test overrides, only on this computer
  if (local && q.get("api")) c.api = q.get("api");
  if (local && q.get("cal")) c.calendly = { "new-customers": q.get("cal"), "scaling-plan": q.get("cal") };
  if (!c.pixelId) return;
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq("init", c.pixelId); fbq("track", "PageView");
  if (document.body.hasAttribute("data-applied")) fbq("track", "SubmitApplication");
})();
