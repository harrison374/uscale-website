/* Embedded Calendly calendar. Loads when the visitor gets near it or clicks a booking button.
   Pages can call window.setBookingPackage('core,ugc') to pass the chosen package to Calendly. */
(function () {
  var URL_ = 'https://calendly.com/harrison-uscale/30min?primary_color=53b536';
  var box = document.getElementById('cal');
  if (!box) return;
  var pkg = box.getAttribute('data-package') || '', started = false, timer;

  function draw() {
    if (!window.Calendly) return;
    box.textContent = '';
    box.style.height = '';
    window.Calendly.initInlineWidget({ url: URL_, parentElement: box, utm: pkg ? { utmContent: pkg } : {} });
  }
  function start() {
    if (started) return;
    started = true;
    var s = document.createElement('script');
    s.src = 'https://assets.calendly.com/assets/external/widget.js';
    s.async = true;
    s.onload = draw;
    document.head.appendChild(s);
  }
  window.setBookingPackage = function (p) {
    if (p === pkg) return;
    pkg = p;
    clearTimeout(timer);
    timer = setTimeout(draw, 400);
  };
  // Calendly reports its real height, so the calendar never needs its own scrollbar.
  window.addEventListener('message', function (e) {
    if (e.origin !== 'https://calendly.com' || !e.data || e.data.event !== 'calendly.page_height') return;
    var h = parseInt(e.data.payload && e.data.payload.height, 10);
    if (h > 300) box.style.height = h + 'px';
  });
  document.querySelectorAll('a[href="#book"]').forEach(function (a) { a.addEventListener('click', start); });
  if (location.hash === '#book' || !('IntersectionObserver' in window)) { start(); return; }
  var io = new IntersectionObserver(function (es) {
    if (es.some(function (x) { return x.isIntersecting; })) { io.disconnect(); start(); }
  }, { rootMargin: '1000px 0px' });
  io.observe(box);
})();
