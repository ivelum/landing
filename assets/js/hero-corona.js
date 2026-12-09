/*!
 * hero-corona.js: animated arcs around the Developer 2.0 hero ring (ivelum.com).
 * No dependencies. Draws on a <canvas> placed behind the hero image.
 *
 * Usage:
 *   <div class="hero-visual"><img class="hero-img" src="/img/hero.webp" ...></div>
 *   <script src="/js/hero-corona.js" defer></script>
 *   <script>addEventListener('DOMContentLoaded',()=>HeroCorona.mount(document.querySelector('.hero-img')))</script>
 *
 * The ring position is given as fractions of the image (see RING below), so the
 * corona follows the image at any size and breakpoint.
 */
(function () {
  'use strict';

  // Approved parameters (from the prototype, 2026-12-08)
  var DEFAULTS = {
    intensity: 0.7,   // overall brightness
    speed: 1.75,      // animation speed multiplier
    rotation: 0.4,    // arcs drift around the ring, rad/s at speed 1; negative = other way
    reachPx: 30,      // how far arcs peel off the ring, px when the image is shown at 804px wide
    detail: 7.3,      // controls the number of arcs: round(detail * 2.6), clamped 4..16
    colors: [[0.62, 0.10, 0.12], [1, 0.34, 0.04], [1, 0.70, 0.35]] // deep, main, hot (0..1 RGB)
  };

  // Ring geometry in the hero image, as fractions of the hero artwork (804x565)
  var RING = { cx: 428.3 / 804, cy: 294.3 / 565, r: 222.2 / 804 };

  function mount(img, opts) {
    if (!img || img.__corona) return null;
    var P = {}, k;
    for (k in DEFAULTS) P[k] = DEFAULTS[k];
    for (k in (opts || {})) P[k] = opts[k];

    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    // The element the canvas is positioned inside. It defaults to the image's
    // parent, but that parent is a <picture> whenever the image is served
    // through image.html, and a <picture> may only contain <source> and <img>,
    // so the caller passes the wrapper instead.
    var host = (opts && opts.host) || img.parentElement;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';

    var cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:absolute;pointer-events:none;z-index:0;mix-blend-mode:screen';
    // Behind the image: its own child when the host is the image's parent,
    // otherwise the host's first child, since insertBefore needs a real child.
    host.insertBefore(cv, host === img.parentElement ? img : host.firstChild);
    if (getComputedStyle(img).position === 'static') img.style.position = 'relative';
    img.style.zIndex = img.style.zIndex || '1';

    var ctx = cv.getContext('2d');
    var G = {}, arcs = [], t = 0, last = performance.now(), raf = 0, visible = true;

    function col(m, a) { // m: 0..1 deep->main, 1..2 main->hot
      var c = P.colors, lo = m <= 1 ? c[0] : c[1], hi = m <= 1 ? c[1] : c[2], u = m <= 1 ? m : m - 1;
      return 'rgba(' + [0, 1, 2].map(function (j) { return Math.round((lo[j] * (1 - u) + hi[j] * u) * 255); }).join(',') + ',' + a + ')';
    }

    function respawn(o, now) {
      o.a0 = (o.slot + 0.5) / G.n * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      o.w = 0.22 + Math.random() * 0.16;
      o.h = 0.55 + Math.random() * 0.45;
      o.per = 3 + Math.random() * 2.2;
      o.born = now;
      o.drift = 0.75 + Math.random() * 0.5;
      o.lw = 0.9 + Math.random() * 0.5;
    }

    function layout() {
      var iw = img.clientWidth, ih = img.clientHeight;
      if (!iw || !ih) return false;
      G.k = iw / 804; // 1 when the hero image is shown at its native 804px width
      G.R = RING.r * iw;
      G.reach = P.reachPx * G.k;
      G.box = Math.ceil(2 * (G.R + G.reach * 2.4));
      // Measure the image against the host rather than using offsetLeft and
      // offsetTop: the hero image is nudged with a CSS transform, which the
      // offsets ignore. clientLeft and clientTop drop the host's border,
      // because an absolutely positioned canvas is placed against its padding box.
      var ir = img.getBoundingClientRect(), hr = host.getBoundingClientRect();
      var cx = ir.left - hr.left - host.clientLeft + RING.cx * iw;
      var cy = ir.top - hr.top - host.clientTop + RING.cy * ih;
      cv.style.left = (cx - G.box / 2) + 'px';
      cv.style.top = (cy - G.box / 2) + 'px';
      cv.style.width = cv.style.height = G.box + 'px';
      G.dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = cv.height = Math.round(G.box * G.dpr);
      G.n = Math.max(4, Math.min(16, Math.round(P.detail * 2.6)));
      arcs.length = 0;
      for (var i = 0; i < G.n; i++) { var o = { slot: i }; respawn(o, t); o.born = t - Math.random() * o.per; arcs.push(o); }
      return true;
    }

    // One arc: a line that peels off the ring and bulges outward; its ends stay on the ring
    function arch(o, a, h, alpha) {
      var c = G.box / 2, R = G.R, kk = G.k, N = 40, w = o.w * (1 + 0.35 * h / (G.reach || 1));
      var path = new Path2D(), A, B;
      for (var i = 0; i <= N; i++) {
        var u = i / N * 2 - 1, th = a + u * w, b = Math.max(0, 1 - u * u), r = R + 1.5 * kk + h * Math.pow(b, 1.3);
        var x = c + Math.cos(th) * r, y = c + Math.sin(th) * r;
        if (i === 0) { path.moveTo(x, y); A = [x, y]; } else path.lineTo(x, y);
        if (i === N) B = [x, y];
      }
      [[1.0, 0.10, 9], [1.12, 0.22, 4], [1.4, 0.8, 1.6]].forEach(function (L) {
        var g = ctx.createLinearGradient(A[0], A[1], B[0], B[1]), v = L[1] * alpha;
        g.addColorStop(0, col(L[0], 0)); g.addColorStop(0.3, col(L[0], v * 0.6)); g.addColorStop(0.5, col(L[0], v));
        g.addColorStop(0.7, col(L[0], v * 0.6)); g.addColorStop(1, col(L[0], 0));
        ctx.strokeStyle = g; ctx.lineWidth = o.lw * kk * L[2]; ctx.stroke(path);
      });
    }

    function draw() {
      var c = G.box / 2, R = G.R, I = P.intensity, kk = G.k;
      ctx.setTransform(G.dpr, 0, 0, G.dpr, 0, 0);
      ctx.clearRect(0, 0, G.box, G.box);
      ctx.globalCompositeOperation = 'lighter';
      var pulse = 0.88 + 0.12 * Math.sin(t * 0.8);
      // soft aura
      var g = ctx.createRadialGradient(c, c, R * 0.97, c, c, R + G.reach * 1.3);
      g.addColorStop(0, col(1.05, 0.14 * I * pulse)); g.addColorStop(0.5, col(0.9, 0.04 * I * pulse)); g.addColorStop(1, col(0.5, 0));
      ctx.fillStyle = g; ctx.fillRect(0, 0, G.box, G.box);
      // warm halo hugging the ring
      var hw = 12 * kk;
      g = ctx.createRadialGradient(c, c, R - hw * 0.4, c, c, R + hw * 1.6);
      g.addColorStop(0, col(1, 0)); g.addColorStop(0.2, col(1.15, 0.5 * I * pulse)); g.addColorStop(0.5, col(0.95, 0.2 * I * pulse)); g.addColorStop(1, col(0.7, 0));
      ctx.fillStyle = g; ctx.fillRect(0, 0, G.box, G.box);
      ctx.lineCap = 'round';
      for (var i = 0; i < arcs.length; i++) {
        var o = arcs[i], age = (t - o.born) / o.per;
        if (age >= 1 || age < 0) { respawn(o, t); age = 0; }
        var ease = 1 - Math.pow(1 - age, 2), life = Math.pow(Math.sin(Math.PI * Math.min(1, age * 1.05)), 0.9);
        if (life < 0.01) continue;
        var a = o.a0 + P.rotation * (t + (o.drift - 1) * (t - o.born)), H = G.reach * 0.75 * o.h * ease;
        arch(o, a, H, life * I);            // main arc
        arch(o, a, H * 0.62, life * I * 0.45); // fainter rows behind it
        arch(o, a, H * 0.3, life * I * 0.25);
      }
      ctx.globalCompositeOperation = 'source-over';
    }

    function loop(now) {
      raf = requestAnimationFrame(loop);
      var dt = Math.min(0.1, (now - last) / 1000); last = now;
      if (!visible || document.hidden) return;
      t += dt * P.speed;
      draw();
    }

    function start() {
      if (!layout()) return;
      if (reduce) { t = 2; draw(); return; } // one still frame, no motion
      cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(loop);
    }

    var ro = new ResizeObserver(function () { if (layout() && reduce) draw(); });
    ro.observe(img);
    // The image can keep its size while the wrapper around it moves, which
    // changes where the ring sits inside the host.
    if (host !== img.parentElement) ro.observe(host);
    var io = new IntersectionObserver(function (es) { visible = es[0].isIntersecting; });
    io.observe(host);

    if (img.complete && img.naturalWidth) start(); else img.addEventListener('load', start, { once: true });

    var api = {
      set: function (o) { for (var key in o) P[key] = o[key]; layout(); if (reduce) draw(); },
      destroy: function () { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); cv.remove(); img.__corona = null; }
    };
    img.__corona = api;
    return api;
  }

  window.HeroCorona = { mount: mount, defaults: DEFAULTS };
})();
