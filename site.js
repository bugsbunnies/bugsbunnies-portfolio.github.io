// Click-to-enlarge for images. A modal <dialog> keeps focus inside, closes on
// Escape and returns focus to the image that opened it.
(function () {
  var box = document.querySelector('dialog.lightbox');
  if (!box || !box.showModal) return;
  var img = box.querySelector('img');
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a.zoom');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    var src = a.querySelector('img');
    img.src = a.href; img.alt = src ? src.alt : '';
    document.body.style.overflow = 'hidden';
    box.showModal();
  });
  box.addEventListener('click', function () { box.close(); });
  box.addEventListener('close', function () { img.removeAttribute('src'); document.body.style.overflow = ''; });
})();

// Screen recordings start when scrolled into view, unless reduced motion is on.
(function () {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      var p = e.target.play(); if (p) p.catch(function () {});
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('figure video').forEach(function (v) { io.observe(v); });
})();
