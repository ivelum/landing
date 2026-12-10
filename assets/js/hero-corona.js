/*!
 * hero-corona.js v2 "Sparks": twinkling four-point sparkles around the Developer 2.0 hero ring (ivelum.com).
 * Flat style to match the flat hero illustration: solid colours, no blur, no glow, no blend modes.
 * No dependencies. Draws on a <canvas> placed behind the hero image.
 *
 * Usage:
 *   <div class="hero-visual"><img class="hero-img" src="/img/hero.webp" width="804" height="565" alt="..."></div>
 *   <script src="/js/hero-corona.js" defer></script>
 *   <script>addEventListener('DOMContentLoaded',()=>HeroCorona.mount(document.querySelector('.hero-img')))</script>
 *
 * The ring position is stored as fractions of the image, so the effect follows the image at any size.
 */
(function () {
  'use strict';

  // Approved parameters (prototype, 2026-12-10)
  var DEFAULTS = {
    opacity: 0.9,     // overall opacity of the sparkles
    speed: 1.35,      // animation speed multiplier
    rotation: 0,      // slow drift of all sparkles around the ring; 0 = they stay where they appear
    reachPx: 50,      // how far from the ring sparkles can appear, px when the image is shown 804px wide
    amount: 4,        // number of sparkles = round(6 + amount * 2.5) -> 16
    colors: ['#FF5A00', '#C9B7FF'], // orange, lilac; a third of sparkles are white
    white: '#FFFFFF'
  };

  // Ring geometry in the hero image (hero export 1608x1129 = 2x of 804x564.5)
  var RING = { cx: 428.3 / 804, cy: 294.3 / 564.5, r: 222.2 / 804 };

  function mount(img, opts) {
    if (!img || img.__corona) return null;
    var P = {}, key;
    for (key in DEFAULTS) P[key] = DEFAULTS[key];
    for (key in (opts || {})) P[key] = opts[key];

    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    // The element the canvas is positioned inside. It defaults to the image's
    // parent, but that parent is a <picture> whenever the image is served
    // through image.html, and a <picture> may only contain <source> and <img>,
    // so the caller passes the wrapper instead.
    var host = (opts && opts.host) || img.parentElement;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';

    var cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:absolute;pointer-events:none;z-index:0';
    // Behind the image: its own child when the host is the image's parent,
    // otherwise the host's first child, since insertBefore needs a real child.
    host.insertBefore(cv, host === img.parentElement ? img : host.firstChild);
    if (getComputedStyle(img).position === 'static') img.style.position = 'relative';
    img.style.zIndex = img.style.zIndex || '1';

    var ctx = cv.getContext('2d');
    var G = {}, items = [], t = 0, last = performance.now(), raf = 0, visible = true;

    function spawn(o, now) {
      o.a0 = Math.random() * Math.PI * 2;           // angle around the ring
      o.d = 0.15 + Math.random() * 1.05;            // distance from the ring, in units of reach
      o.sz = 0.55 + Math.random() * 0.6;            // size factor
      o.per = 1.6 + Math.random() * 1.8;            // lifetime, s
      o.c = Math.random() < 0.45 ? 0 : (Math.random() < 0.5 ? 1 : 2); // 0 orange, 1 lilac, 2 white
      o.spin = (Math.random() - 0.5) * 1.2;         // small rotation over the lifetime
      o.born = now;
    }

    function layout() {
      var iw = img.clientWidth, ih = img.clientHeight;
      if (!iw || !ih) return false;
      G.k = iw / 804;                    // 1 when the image is shown at 804px wide
      G.R = RING.r * iw + 6 * G.k;       // sparkles start just outside the ring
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
      var n = Math.round(6 + P.amount * 2.5);
      items.length = 0;
      for (var i = 0; i < n; i++) { var o = {}; spawn(o, t); o.born = t - Math.random() * o.per; items.push(o); }
      return true;
    }

    function colour(i) { return i === 2 ? P.white : P.colors[i % P.colors.length]; }

    // Four-point sparkle, same shape as the star in the centre of the emblem
    function sparkle(S) {
      ctx.beginPath();
      for (var j = 0; j < 8; j++) {
        var ang = j * Math.PI / 4, rr = j % 2 ? S * 0.22 : S;
        var px = Math.cos(ang - Math.PI / 2) * rr, py = Math.sin(ang - Math.PI / 2) * rr;
        if (j === 0) ctx.moveTo(px, py);
        else { var pa = (j - 0.5) * Math.PI / 4; ctx.quadraticCurveTo(Math.cos(pa - Math.PI / 2) * S * 0.12, Math.sin(pa - Math.PI / 2) * S * 0.12, px, py); }
      }
      ctx.quadraticCurveTo(Math.cos(-Math.PI / 8 - Math.PI / 2) * S * 0.12, Math.sin(-Math.PI / 8 - Math.PI / 2) * S * 0.12, 0, -S);
      ctx.fill();
    }

    function draw() {
      var c = G.box / 2, k = G.k, A = P.opacity;
      ctx.setTransform(G.dpr, 0, 0, G.dpr, 0, 0);
      ctx.clearRect(0, 0, G.box, G.box);
      for (var i = 0; i < items.length; i++) {
        var o = items[i], age = (t - o.born) / o.per;
        if (age >= 1 || age < 0) { spawn(o, t); age = 0; }
        var life = Math.sin(Math.PI * age);
        if (life < 0.02) continue;
        var a = o.a0 + P.rotation * 0.5 * t, r = G.R + 6 * k + G.reach * o.d;
        var S = (7 + 9 * o.sz) * k * (0.35 + 0.65 * life);   // grows in, then shrinks out
        ctx.save();
        ctx.translate(c + Math.cos(a) * r, c + Math.sin(a) * r);
        ctx.rotate(o.spin * age);
        ctx.globalAlpha = A * Math.min(1, life * 1.4);
        ctx.fillStyle = colour(o.c);
        sparkle(S);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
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
      if (reduce) { t = 1.3; draw(); return; } // one still frame, no motion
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
      set: function (o) { for (var key2 in o) P[key2] = o[key2]; layout(); if (reduce) draw(); },
      destroy: function () { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); cv.remove(); img.__corona = null; }
    };
    img.__corona = api;
    return api;
  }

  window.HeroCorona = { mount: mount, defaults: DEFAULTS };
})();
