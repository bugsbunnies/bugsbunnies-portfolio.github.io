// Home page line drawing: a tangle that slowly relaxes into a simple card.
// The tangle is stored as its offset from the card outline, split into sine
// waves. Fading the tight waves first makes it loosen like a real string.
(function () {
  var svg = document.querySelector('.untangle');
  if (!svg) return;
  var path = svg.querySelector('path');
  // Points along the tangle, in drawing order
  var P = [0,415, 125,413, 250,372, 355,275, 450,215, 600,185, 750,189, 900,225, 915,280, 850,357, 740,390, 625,397, 545,350, 532,290, 570,245, 700,205, 820,181, 890,205, 940,278, 1035,270, 1067,210, 1030,147, 800,130, 655,187, 605,245, 581,330, 628,460, 530,518, 300,558, 235,490, 208,360, 260,220, 330,155, 510,180, 610,245, 690,345, 707,455, 670,580, 555,651, 650,600, 850,530, 905,465, 925,380, 905,312, 850,296, 640,330, 430,373, 417,435, 470,490, 720,577, 990,573, 1070,430, 1031,325, 1060,307, 1170,355, 1197,420, 1180,450, 900,470, 750,445, 640,325, 455,139, 355,260, 319,410, 375,575, 500,670, 655,701, 850,583, 905,460, 970,365, 1080,375, 1150,390, 1218,350, 1280,430, 1326,415];
  var K = P.length / 2, N = 480, M = 110, i, j, n;
  function pt(k) { k = Math.max(0, Math.min(K - 1, k)); return [P[2 * k], P[2 * k + 1]]; }

  // The card outline: one lap from the middle of the bottom edge, clockwise
  var L = 4, T = 10, R = 774, B = 790, r = 52, mid = (L + R) / 2, q90 = Math.PI * r / 2;
  var sides = [[mid - L - r, function (d) { return [mid - d, B]; }], [q90, arc(L + r, B - r, 90)],
    [B - T - 2 * r, function (d) { return [L, B - r - d]; }], [q90, arc(L + r, T + r, 180)],
    [R - L - 2 * r, function (d) { return [L + r + d, T]; }], [q90, arc(R - r, T + r, 270)],
    [B - T - 2 * r, function (d) { return [R, T + r + d]; }], [q90, arc(R - r, B - r, 0)],
    [R - r - mid, function (d) { return [R - r - d, B]; }]];
  function arc(cx, cy, deg) { return function (d) { var g = deg * Math.PI / 180 + d / r; return [cx + r * Math.cos(g), cy + r * Math.sin(g)]; }; }
  var lap = sides.reduce(function (m, e) { return m + e[0]; }, 0);
  function card(u) {
    var d = u * lap, k = 0;
    while (k < sides.length - 1 && d > sides[k][0]) d -= sides[k++][0];
    return sides[k][1](d);
  }

  // Smooth curve through the points, resampled to even spacing
  var raw = [], len = [0];
  for (i = 0; i < K - 1; i++) {
    var a = pt(i - 1), b = pt(i), c = pt(i + 1), d = pt(i + 2);
    for (j = 0; j < 16; j++) {
      var t = j / 16, q = [0, 1].map(function (x) {
        return b[x] + .5 * t * (c[x] - a[x] + t * (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x] + t * (3 * (b[x] - c[x]) + d[x] - a[x])));
      });
      if (raw.length) { var l = raw[raw.length - 1]; len.push(len[len.length - 1] + Math.hypot(q[0] - l[0], q[1] - l[1])); }
      raw.push(q);
    }
  }
  var home = [], dx = [], dy = [], total = len[len.length - 1];
  for (i = 0, j = 0; i <= N; i++) {
    var s = total * i / N;
    while (j < len.length - 2 && len[j + 1] < s) j++;
    var f = (s - len[j]) / (len[j + 1] - len[j]);
    home.push(card(i / N));
    dx.push(raw[j][0] + f * (raw[j + 1][0] - raw[j][0]) - home[i][0]);
    dy.push(raw[j][1] + f * (raw[j + 1][1] - raw[j][1]) - home[i][1]);
  }
  // The two loose ends travel separately, so the waves can start and end at zero
  var ex = [dx[0], dx[N]], ey = [dy[0], dy[N]];
  for (i = 0; i <= N; i++) { dx[i] -= ex[0] + (ex[1] - ex[0]) * i / N; dy[i] -= ey[0] + (ey[1] - ey[0]) * i / N; }
  var sin = [], bx = [], by = [];
  for (n = 1; n <= M; n++) {
    var row = new Float32Array(N + 1), x = 0, y = 0;
    for (i = 0; i <= N; i++) { row[i] = Math.sin(Math.PI * n * i / N); x += dx[i] * row[i]; y += dy[i] * row[i]; }
    sin.push(row); bx.push(2 * x / N); by.push(2 * y / N);
  }

  // p = 0 is the full tangle, p = 1 is the card
  function draw(p) {
    var a = [], out = '', f = 1 - p, ends = f * f * (3 - 2 * f);
    for (n = 0; n < M; n++) a.push(f * Math.exp(-5 * p * Math.pow((n + 1) / 9, 1.6)));
    for (i = 0; i <= N; i++) {
      var u = i / N, X = home[i][0] + ends * (ex[0] + (ex[1] - ex[0]) * u), V = home[i][1] + ends * (ey[0] + (ey[1] - ey[0]) * u);
      for (n = 0; n < M; n++) { X += a[n] * bx[n] * sin[n][i]; V += a[n] * by[n] * sin[n][i]; }
      out += (i ? 'L' : 'M') + X.toFixed(1) + ' ' + V.toFixed(1);
    }
    path.setAttribute('d', out + (p === 1 ? 'Z' : ''));
    svg.classList.toggle('done', p > .93); // the contents of the card appear
  }
  svg.draw = draw;

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { draw(1); return; }
  var HOLD = 900, TIME = 4900, frame = 0, start = 0;
  function tick(now) {
    start = start || now;
    var t = Math.max(0, Math.min(1, (now - start - HOLD) / TIME));
    draw(t * t * (3 - 2 * t));
    frame = t < 1 ? requestAnimationFrame(tick) : 0;
  }
  function play() { if (!frame) { start = 0; frame = requestAnimationFrame(tick); } }
  draw(0);
  play();
  svg.addEventListener('pointerenter', play); // hover or tap to see it again
})();
