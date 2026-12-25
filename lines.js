// Fine lines: a folded field of hairlines that settles into even, parallel lines.
(function () {
  var c = document.querySelector('.lines'), g = c.getContext('2d');
  var COUNT = 41, GREEN = 25, STEPS = 90, HOLD = 700, TIME = 6200;
  var css = getComputedStyle(document.documentElement);
  var ink = css.getPropertyValue('--ink').trim(), accent = css.getPropertyValue('--accent').trim();
  var W, H, p = 0, clock = 0, frame = 0, last = 0, start = 0, playing = false;
  var mx = 0, my = 0, tx = 0, ty = 0, push = 0, want = 0;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TAU = Math.PI * 2;
  function ease(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * t * (t * (6 * t - 15) + 10); }

  function size() {
    var r = c.getBoundingClientRect(), d = Math.max(1, window.devicePixelRatio || 1);
    W = r.width; H = r.height; c.width = Math.round(W * d); c.height = Math.round(H * d);
    g.setTransform(d, 0, 0, d, 0, 0); draw();
  }
  function draw() {
    g.clearRect(0, 0, W, H);
    for (var i = 0; i < COUNT; i++) line(i, ink, 1, .62 - .2 * ease(p));
    line(GREEN, accent, 1.75, 1);
  }
  function line(i, color, width, alpha) {
    var u = i / (COUNT - 1), pad = 1, span = W - 2 * pad, edge = Math.sin(Math.PI * u);
    if (i === GREEN && color === ink) return;
    g.beginPath();
    for (var k = 0; k <= STEPS; k++) {
      var v = k / STEPS;
      // calm arrives at the top first and runs down the lines
      var a = 1 - ease(p * 1.55 - v * .55), x = u;
      if (a > 0) {
        var s = clock * .22;
        x += a * edge * (.24 * Math.sin(TAU * (.85 * v + .95 * u + .08) + s)
          + .13 * a * Math.sin(TAU * (1.7 * v - 1.5 * u + .3) - s * 1.4)
          + .05 * a * a * Math.sin(TAU * (3.1 * v + 2.3 * u) + s * 1.9));
        x = x < 0 ? -x * .5 : x > 1 ? 1 - (x - 1) * .5 : x;
      }
      var X = pad + x * span, Y = v * H;
      if (push > .001) {
        var ddx = X - mx, ddy = Y - my, R = 62;
        X += push * edge * 26 * (ddx / R) * Math.exp(.5 - (ddx * ddx + ddy * ddy) / (2 * R * R));
      }
      k ? g.lineTo(X, Y) : g.moveTo(X, Y);
    }
    g.strokeStyle = color; g.lineWidth = width; g.globalAlpha = alpha; g.stroke();
  }
  function tick(now) {
    var dt = Math.min(.05, (now - (last || now)) / 1000); last = now; clock += dt;
    if (playing) {
      start = start || now;
      p = Math.min(1, Math.max(0, (now - start - HOLD) / TIME));
      if (p === 1) playing = false;
    }
    var f = 1 - Math.exp(-dt * 7);
    mx += (tx - mx) * f; my += (ty - my) * f; push += (want - push) * (1 - Math.exp(-dt * 4));
    draw();
    var busy = playing || push > .001 || want;
    frame = busy ? requestAnimationFrame(tick) : 0; if (!busy) last = 0;
  }
  function run() { if (!frame) { last = 0; frame = requestAnimationFrame(tick); } }

  if (still) p = 1;
  new ResizeObserver(size).observe(c); size();
  if (still) return;
  c.addEventListener('pointermove', function (e) {
    var r = c.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top;
    if (push < .02) { mx = tx; my = ty; }
    want = 1; run();
  });
  ['pointerleave', 'pointercancel', 'pointerup'].forEach(function (n) { c.addEventListener(n, function () { want = 0; }); });
  playing = true; run();
})();
