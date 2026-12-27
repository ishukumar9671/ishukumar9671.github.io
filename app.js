/* ==========================================================================
   ISHU SAINI — Portfolio 2026
   Vanilla JS. No dependencies. Everything is progressive + guarded.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------------------------------------------------------------
     CONFIG — change your Instagram handle here, once.
     --------------------------------------------------------------- */
  var PROFILE = {
    name: 'Ishu Saini',
    handle: 'editor_ishukumar',
    dmBase: 'https://ig.me/m/',
    profileBase: 'https://www.instagram.com/'
  };
  var IG_DM = PROFILE.dmBase + PROFILE.handle;
  var IG_PROFILE = PROFILE.profileBase + PROFILE.handle + '/';

  var root = document.documentElement;
  var body = document.body;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function safe(fn) {
    try { return fn(); } catch (err) { if (window.console && console.warn) console.warn('[portfolio]', err); }
  }

  /* ---------- 1. Instagram links & handle text (single source of truth) ---------- */
  $$('[data-ig-link]').forEach(function (a) { a.setAttribute('href', IG_PROFILE); });
  $$('[data-ig-dm]').forEach(function (a) { a.setAttribute('href', IG_DM); });
  safe(function () {
    var walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT, null);
    var node;
    while ((node = walker.nextNode())) {
      if (node.nodeValue && node.nodeValue.indexOf('editor_ishukumar') !== -1) {
        var parent = node.parentNode && node.parentNode.nodeName;
        if (parent === 'SCRIPT' || parent === 'STYLE') continue;
        node.nodeValue = node.nodeValue.split('editor_ishukumar').join(PROFILE.handle);
      }
    }
  });

  /* ---------- 2. Scroll lock manager (menu / modal / bot) ---------- */
  var scrollLocks = {};
  function lockScroll(key, on) {
    if (on) scrollLocks[key] = true; else delete scrollLocks[key];
    var locked = Object.keys(scrollLocks).length > 0;
    body.classList.toggle('no-scroll', locked);
    root.classList.toggle('no-scroll', locked);
  }

  /* ---------- 3. Toasts ---------- */
  var toastStack = $('#toastStack');
  function showToast(msg) {
    if (!toastStack || !msg) return;
    while (toastStack.children.length >= 3) toastStack.removeChild(toastStack.firstChild);
    var t = document.createElement('div');
    t.className = 'toast';
    t.setAttribute('role', 'status');
    t.textContent = msg;
    toastStack.appendChild(t);
    setTimeout(function () { t.classList.add('out'); }, 3200);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 3600);
  }

  /* ---------- 4. Preloader ---------- */
  function runPreloader() {
    var loader = $('#preloader');
    var fill = $('#preloaderFill');
    var pct = $('#preloaderPct');
    function finish() {
      root.classList.remove('is-loading');
      root.classList.add('is-ready');
      try { sessionStorage.setItem('ishu_seen_intro', '1'); } catch (e) {}
    }
    if (!root.classList.contains('is-loading')) { root.classList.add('is-ready'); return; }
    if (reduceMotion || !loader) { finish(); return; }
    var start = null;
    var duration = 950;
    var finished = false;
    function done() {
      if (finished) return;
      finished = true;
      loader.classList.add('done');
      root.classList.add('is-ready');
      setTimeout(finish, 640);
    }
    function tick(now) {
      if (start === null) start = now;
      var p = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      var v = Math.round(eased * 100);
      if (pct) pct.textContent = String(v).padStart(2, '0');
      if (fill) fill.style.width = v + '%';
      if (p < 1) requestAnimationFrame(tick); else done();
    }
    requestAnimationFrame(tick);
    // Absolute safety net: never let the page stay hidden.
    setTimeout(done, 2800);
  }

  /* ---------- 5. Hero title split ---------- */
  (function splitTitle() {
    var idx = 0;
    $$('[data-split]').forEach(function (el) {
      var text = el.getAttribute('data-split') || el.textContent || '';
      el.textContent = '';
      Array.prototype.forEach.call(text, function (ch) {
        var span = document.createElement('span');
        span.className = 'char';
        span.style.setProperty('--i', idx++);
        span.textContent = ch === ' ' ? '\u00A0' : ch;
        el.appendChild(span);
      });
    });
  })();

  /* ---------- 6. Hero timecode + timeline clock ---------- */
  (function clocks() {
    var tc = $('#timecode');
    var tl = $('#timelineClock');
    if (!tc && !tl) return;
    var FPS = 24;
    var baseSeconds = 12; // 00:00:12:xx
    var startedAt = performance.now();
    function pad(n) { return String(n).padStart(2, '0'); }
    function paint() {
      var elapsed = (performance.now() - startedAt) / 1000;
      var total = baseSeconds + elapsed;
      var frames = Math.floor((total % 1) * FPS);
      var secs = Math.floor(total);
      var hh = Math.floor(secs / 3600), mm = Math.floor((secs % 3600) / 60), ss = secs % 60;
      if (tc) tc.textContent = pad(hh) + ':' + pad(mm) + ':' + pad(ss) + ':' + pad(frames);
      if (tl) {
        var t2 = 40 + elapsed;
        tl.textContent = '00:00:' + pad(Math.floor(t2) % 60) + ':' + pad(Math.floor((t2 % 1) * FPS));
      }
    }
    paint();
    if (reduceMotion) return;
    setInterval(paint, 42);
  })();

  /* ---------- 7. Custom cursor (fine pointers only) ---------- */
  (function customCursor() {
    if (reduceMotion) return;
    var fine = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
    if (!fine) return;
    var dot = $('#cursorDot');
    var ring = $('#cursorRing');
    if (!dot || !ring) return;
    root.classList.add('has-cursor');
    var mx = window.innerWidth / 2, my = window.innerHeight / 2, rx = mx, ry = my, shown = false;
    var hoverSel = 'a, button, .project, .phone, input, .seal--hero, .chip-btn, .fx-pill, .extras-tags span';
    window.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
      if (!shown) { shown = true; dot.style.opacity = '1'; ring.style.opacity = '1'; }
    }, { passive: true });
    document.addEventListener('mouseleave', function () { shown = false; dot.style.opacity = '0'; ring.style.opacity = '0'; });
    (function follow() {
      rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
      ring.style.transform = 'translate3d(' + rx.toFixed(2) + 'px,' + ry.toFixed(2) + 'px,0)';
      requestAnimationFrame(follow);
    })();
    document.addEventListener('mouseover', function (e) {
      if (e.target && e.target.closest && e.target.closest(hoverSel)) root.classList.add('cursor-hover');
    });
    document.addEventListener('mouseout', function (e) {
      if (e.target && e.target.closest && e.target.closest(hoverSel)) root.classList.remove('cursor-hover');
    });
    document.addEventListener('mousemove', function (e) {
      var t = e.target;
      var dark = t && t.closest && t.closest('.services, .process, .footer, .ticker, .bot-panel, .bot-launcher, .mobile-menu.open, .site-header.scrolled, .modal-card');
      root.classList.toggle('cursor-light', !!dark);
    }, { passive: true });
    window.addEventListener('mousedown', function () { root.classList.add('cursor-down'); });
    window.addEventListener('mouseup', function () { root.classList.remove('cursor-down'); });
  })();

  /* ---------- 8. Header state + scroll progress ---------- */
  (function headerAndProgress() {
    var header = $('#siteHeader');
    var bar = $('#scrollProgressBar');
    var ticking = false;
    function update() {
      ticking = false;
      var y = window.pageYOffset || root.scrollTop || 0;
      if (header) header.classList.toggle('scrolled', y > 40);
      if (bar) {
        var max = root.scrollHeight - window.innerHeight;
        bar.style.width = (max > 0 ? Math.max(0, Math.min(100, (y / max) * 100)) : 0) + '%';
      }
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
    return onScroll;
  })();

  /* ---------- 9. Mobile menu ---------- */
  var mobileMenuState = { open: false, toggle: null, menu: null, header: null };
  (function mobileMenu() {
    var toggle = $('#navToggle');
    var menu = $('#mobileMenu');
    var header = $('#siteHeader');
    if (!toggle || !menu) return;
    mobileMenuState.toggle = toggle; mobileMenuState.menu = menu; mobileMenuState.header = header;
    function setMenu(open) {
      mobileMenuState.open = open;
      menu.classList.toggle('open', open);
      menu.setAttribute('aria-hidden', String(!open));
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (header) header.classList.toggle('menu-open', open);
      lockScroll('menu', open);
    }
    mobileMenuState.set = setMenu;
    toggle.addEventListener('click', function () { setMenu(!mobileMenuState.open); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    window.addEventListener('resize', function () { if (window.innerWidth > 900 && mobileMenuState.open) setMenu(false); });
  })();

  /* ---------- 10. Scroll reveal ---------- */
  (function reveals() {
    var els = $$('.reveal');
    if (!els.length) return;
    if (reduceMotion || !('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (el) { io.observe(el); });
    // Safety: anything still hidden after 6s (e.g. odd layout) gets revealed.
    setTimeout(function () { els.forEach(function (el) { if (!el.classList.contains('in')) el.classList.add('in'); }); }, 6000);
  })();

  /* ---------- 11. Stat counters ---------- */
  (function counters() {
    var nums = $$('.stat [data-count]');
    if (!nums.length) return;
    function animate(el) {
      if (el.getAttribute('data-done')) return;
      el.setAttribute('data-done', '1');
      var target = parseInt(el.getAttribute('data-count'), 10) || 0;
      var pad = parseInt(el.getAttribute('data-pad') || '0', 10) || 0;
      function fmt(n) { var s = String(n); return pad > 0 ? s.padStart(pad, '0') : s; }
      if (reduceMotion) { el.textContent = fmt(target); return; }
      var start = null, dur = 1400;
      function step(now) {
        if (start === null) start = now;
        var p = Math.min(1, (now - start) / dur);
        var e = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(Math.round(target * e));
        if (p < 1) requestAnimationFrame(step); else el.textContent = fmt(target);
      }
      requestAnimationFrame(step);
    }
    var band = $('.stats-band');
    if (!band) return;
    if (reduceMotion || !('IntersectionObserver' in window)) { nums.forEach(animate); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { nums.forEach(animate); io.disconnect(); } });
    }, { threshold: 0.25 });
    io.observe(band);
  })();

  /* ---------- 12. Active nav link + active process step ---------- */
  (function scrollSpy() {
    if (!('IntersectionObserver' in window)) return;
    var navLinks = $$('.nav-links a');
    var sections = ['services', 'work', 'process', 'contact'].map(function (id) { return document.getElementById(id); }).filter(Boolean);
    if (sections.length) {
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          navLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id); });
        });
      }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
      sections.forEach(function (s) { spy.observe(s); });
    }
    var steps = $$('#processSteps .step');
    if (steps.length) {
      // Exactly one step is lit: the last one whose top has crossed the reading line.
      var lastStep = -2;
      var stepTick = function () {
        var line = window.innerHeight * 0.52, idx = -1;
        for (var i = 0; i < steps.length; i++) {
          if (steps[i].getBoundingClientRect().top <= line) idx = i;
        }
        if (idx === lastStep) return;
        lastStep = idx;
        steps.forEach(function (s, i) { s.classList.toggle('active', i === idx); });
      };
      window.addEventListener('scroll', stepTick, { passive: true });
      window.addEventListener('resize', stepTick);
      stepTick();
    }
  })();

  /* ---------- 13. IST live clock ---------- */
  (function istClock() {
    var el = $('#istClock');
    if (!el) return;
    function tick() {
      try {
        var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(new Date());
        el.textContent = 'IST ' + parts;
      } catch (e) {
        var d = new Date();
        el.textContent = 'IST ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ':' + String(d.getSeconds()).padStart(2, '0');
      }
    }
    tick();
    setInterval(tick, 1000);
  })();

  /* ---------- 14. Keyboard: Escape closes whatever is open ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' && e.key !== 'Esc') return;
    if (mobileMenuState.open && mobileMenuState.set) mobileMenuState.set(false);
    if (window.__ishuCloseModal) window.__ishuCloseModal();
    if (window.__ishuCloseBot) window.__ishuCloseBot();
  });

  // Boot the intro immediately; expose small shared helpers for the other modules.
  window.__ishu = {
    PROFILE: PROFILE, IG_DM: IG_DM, IG_PROFILE: IG_PROFILE,
    reduceMotion: reduceMotion,
    showToast: showToast,
    lockScroll: lockScroll
  };

  runPreloader();
})();

/* ==========================================================================
   HERO FX — ink rain, drifting embers, maple leaves, bokeh + click bursts
   ========================================================================== */
(function () {
  'use strict';
  var helpers = window.__ishu || {};
  var reduceMotion = !!helpers.reduceMotion;
  var hero = document.getElementById('home');
  var canvas = document.getElementById('fxCanvas');
  if (!hero || !canvas) return;
  var ctx = canvas.getContext && canvas.getContext('2d');
  if (!ctx) return;

  var W = 1, H = 1, DPR = 1;
  var quality = 'high';
  var rainOn = true;
  var visible = true;
  var raf = null;
  var last = 0;
  var pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  var parts = [];
  var bursts = [];
  var parallaxEl = document.getElementById('heroParallax');
  var sealEl = document.getElementById('heroSeal');

  var COUNTS = {
    high: { drop: 44, speck: 64, ember: 22, leaf: 9, bokeh: 5 },
    lite: { drop: 16, speck: 26, ember: 9, leaf: 4, bokeh: 2 }
  };
  var PALETTE = {
    drop: ['26,16,12', '26,16,12', '26,16,12', '176,28,20', '116,22,16', '190,132,52'],
    ember: ['255,138,76', '232,65,47', '255,179,107', '217,164,65'],
    leaf: ['#c9271d', '#e8412f', '#d97a2f', '#a51d17', '#e2a23c'],
    bokeh: ['255,170,120', '255,236,214', '232,65,47', '217,164,65'],
    burst: ['201,39,29', '232,65,47', '255,138,76', '217,164,65', '255,236,214', '40,24,18']
  };

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }

  /* ---------- Spawners ---------- */
  function spawnDrop(initial) {
    var len = rnd(12, 44) * (quality === 'high' ? 1 : 0.8);
    return {
      type: 'drop', x: rnd(-40, W + 40), y: initial ? rnd(-H * 0.2, H) : rnd(-H * 0.35, -24),
      len: len, w: rnd(0.9, 2.1), vy: rnd(6, 13) * (0.7 + len / 40), vx: rnd(-0.7, 0.15),
      col: pick(PALETTE.drop), a: rnd(0.26, 0.66)
    };
  }
  function spawnSpeck(initial) {
    return {
      type: 'speck', x: rnd(0, W), y: initial ? rnd(0, H) : rnd(0, H), r: rnd(0.7, 2.4),
      vx: rnd(-0.28, 0.36), vy: rnd(-0.36, 0.24), a: rnd(0.24, 0.62), tw: rnd(0.015, 0.055),
      ph: rnd(0, 6.28), col: Math.random() < 0.72 ? '28,17,12' : (Math.random() < 0.5 ? '176,30,22' : '168,118,48')
    };
  }
  function spawnEmber(initial) {
    return {
      type: 'ember', x: rnd(0, W), y: initial ? rnd(0, H) : rnd(H * 0.55, H + 20), r: rnd(1.1, 2.9),
      vx: rnd(-0.5, 0.5), vy: rnd(-1.35, -0.45), a: rnd(0.5, 0.95), ph: rnd(0, 6.28),
      tw: rnd(0.02, 0.07), col: pick(PALETTE.ember)
    };
  }
  function spawnLeaf(initial) {
    return {
      type: 'leaf', x: rnd(-20, W + 20), y: initial ? rnd(-H * 0.1, H) : rnd(-90, -20), size: rnd(6, 14),
      rot: rnd(0, 6.28), vr: rnd(-0.028, 0.028), vx: rnd(-0.85, 0.25), vy: rnd(0.7, 1.9),
      ph: rnd(0, 6.28), sway: rnd(0.35, 1.05), flip: rnd(0.25, 1), col: pick(PALETTE.leaf), a: rnd(0.5, 0.9)
    };
  }
  function spawnBokeh() {
    return {
      type: 'bokeh', x: rnd(0, W), y: rnd(0, H), r: rnd(26, 92), vx: rnd(-0.18, 0.18),
      vy: rnd(-0.22, 0.05), a: rnd(0.05, 0.12), col: pick(PALETTE.bokeh)
    };
  }

  function buildParts() {
    parts = [];
    var c = COUNTS[quality];
    var i;
    if (rainOn) for (i = 0; i < c.drop; i++) parts.push(spawnDrop(true));
    for (i = 0; i < c.bokeh; i++) parts.push(spawnBokeh());
    for (i = 0; i < c.speck; i++) parts.push(spawnSpeck(true));
    for (i = 0; i < c.ember; i++) parts.push(spawnEmber(true));
    for (i = 0; i < c.leaf; i++) parts.push(spawnLeaf(true));
  }

  /* ---------- Update ---------- */
  function update(dt) {
    pointer.sx += (pointer.x - pointer.sx) * 0.07 * dt;
    pointer.sy += (pointer.y - pointer.sy) * 0.07 * dt;
    var wind = pointer.sx * 0.7;
    var i, p, np;
    for (i = 0; i < parts.length; i++) {
      p = parts[i];
      switch (p.type) {
        case 'drop':
          p.y += p.vy * dt; p.x += (p.vx + wind) * dt;
          if (p.y - p.len > H + 20) { np = spawnDrop(false); np.y = rnd(-H * 0.3, -30); Object.assign(p, np); }
          break;
        case 'speck':
          p.ph += p.tw * dt * 6; p.x += (p.vx + wind * 0.5) * dt; p.y += p.vy * dt;
          if (p.x < -10) p.x = W + 10; else if (p.x > W + 10) p.x = -10;
          if (p.y < -10) p.y = H + 10; else if (p.y > H + 10) p.y = -10;
          break;
        case 'ember':
          p.ph += p.tw * dt * 6; p.x += (p.vx + Math.sin(p.ph) * 0.45 + wind * 0.6) * dt; p.y += p.vy * dt;
          if (p.y < -24) { np = spawnEmber(false); Object.assign(p, np); }
          if (p.x < -20) p.x = W + 20; else if (p.x > W + 20) p.x = -20;
          break;
        case 'leaf':
          p.ph += 0.022 * dt; p.rot += p.vr * dt; p.y += p.vy * dt;
          p.x += (p.vx + Math.sin(p.ph) * p.sway + wind * 1.4) * dt;
          if (p.y > H + 30) { np = spawnLeaf(false); Object.assign(p, np); }
          break;
        case 'bokeh':
          p.x += (p.vx + wind * 0.4) * dt; p.y += p.vy * dt;
          if (p.y < -p.r) p.y = H + p.r; if (p.x < -p.r) p.x = W + p.r; else if (p.x > W + p.r) p.x = -p.r;
          break;
      }
    }
    for (i = bursts.length - 1; i >= 0; i--) {
      var b = bursts[i];
      b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 0.075 * dt;
      b.vx *= Math.pow(0.972, dt); b.vy *= Math.pow(0.985, dt);
      b.life -= dt;
      if (b.life <= 0) bursts.splice(i, 1);
    }
    if (parallaxEl) {
      parallaxEl.style.transform = 'translate3d(' + (-pointer.sx * 16).toFixed(2) + 'px,' + (-pointer.sy * 10).toFixed(2) + 'px,0)';
    }
  }

  /* ---------- Draw ---------- */
  function leafPath(c) {
    var pts = [[0, -1], [0.17, -0.5], [0.48, -0.62], [0.37, -0.22], [0.9, -0.16], [0.5, 0.14], [0.64, 0.5], [0.22, 0.38], [0.09, 0.82], [0, 0.64], [-0.09, 0.82], [-0.22, 0.38], [-0.64, 0.5], [-0.5, 0.14], [-0.9, -0.16], [-0.37, -0.22], [-0.48, -0.62], [-0.17, -0.5]];
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.closePath();
  }

  function drawBursts() {
    for (var i = 0; i < bursts.length; i++) {
      var b = bursts[i];
      var alpha = Math.max(0, b.life / b.max);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgb(' + b.col + ')';
      ctx.beginPath();
      ctx.arc(b.x, b.y, Math.max(0.4, b.r * (0.35 + 0.65 * alpha)), 0, 6.2832);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    var ox = pointer.sx * 16, oy = pointer.sy * 10;
    var i, p, g;
    for (i = 0; i < parts.length; i++) {
      p = parts[i];
      switch (p.type) {
        case 'bokeh':
          g = ctx.createRadialGradient(p.x + ox * 0.4, p.y + oy * 0.4, 0, p.x + ox * 0.4, p.y + oy * 0.4, p.r);
          g.addColorStop(0, 'rgba(' + p.col + ',' + p.a + ')');
          g.addColorStop(1, 'rgba(' + p.col + ',0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(p.x + ox * 0.4, p.y + oy * 0.4, p.r, 0, 6.2832); ctx.fill();
          break;
        case 'speck':
          ctx.globalAlpha = p.a * (0.62 + 0.38 * Math.sin(p.ph));
          ctx.fillStyle = 'rgb(' + p.col + ')';
          ctx.beginPath(); ctx.arc(p.x + ox * 0.5, p.y + oy * 0.5, p.r, 0, 6.2832); ctx.fill();
          break;
        case 'drop':
          ctx.globalAlpha = 1;
          ctx.strokeStyle = 'rgba(' + p.col + ',' + p.a + ')';
          ctx.lineWidth = p.w; ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.x + ox * 0.35, p.y + oy * 0.35);
          ctx.lineTo(p.x + p.vx * 3 + ox * 0.35, p.y + p.len + oy * 0.35);
          ctx.stroke();
          break;
        case 'ember':
          var fl = 0.55 + 0.45 * Math.sin(p.ph);
          var ex = p.x + ox * 0.7, ey = p.y + oy * 0.7;
          ctx.globalAlpha = p.a * fl * 0.3;
          ctx.fillStyle = 'rgb(' + p.col + ')';
          ctx.beginPath(); ctx.arc(ex, ey, p.r * 3.4, 0, 6.2832); ctx.fill();
          ctx.globalAlpha = p.a * fl;
          ctx.beginPath(); ctx.arc(ex, ey, p.r, 0, 6.2832); ctx.fill();
          break;
        case 'leaf':
          ctx.save();
          ctx.globalAlpha = p.a;
          ctx.translate(p.x + ox * 0.9, p.y + oy * 0.9);
          ctx.rotate(p.rot + Math.sin(p.ph) * 0.3);
          ctx.scale(p.size * (0.35 + 0.65 * Math.abs(Math.sin(p.ph * 0.8 + 0.6))) * p.flip, p.size);
          leafPath(ctx);
          ctx.fillStyle = p.col; ctx.fill();
          ctx.restore();
          break;
      }
    }
    ctx.globalAlpha = 1;
    drawBursts();
  }

  /* ---------- Loop ---------- */
  function frame(now) {
    raf = null;
    if (!visible || document.hidden) return;
    var dt = Math.min(2.4, (now - last) / 16.667) || 1;
    last = now;
    update(dt); draw();
    raf = requestAnimationFrame(frame);
  }
  function start() {
    if (reduceMotion) { draw(); return; }
    if (raf || !visible || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = null; }

  function resize() {
    var rect = hero.getBoundingClientRect();
    W = Math.max(1, Math.round(rect.width));
    H = Math.max(1, Math.round(rect.height));
    DPR = Math.min(window.devicePixelRatio || 1, quality === 'high' ? 1.75 : 1);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    pointer.x = 0; pointer.y = 0; pointer.sx = 0; pointer.sy = 0;
    if (parallaxEl) parallaxEl.style.transform = '';
    buildParts();
    if (reduceMotion) draw(); else if (visible) start();
  }

  /* ---------- Bursts ---------- */
  function burstAt(clientX, clientY, count, power) {
    var rect = canvas.getBoundingClientRect();
    var x = clientX - rect.left, y = clientY - rect.top;
    for (var i = 0; i < count; i++) {
      var ang = Math.random() * Math.PI * 2;
      var sp = rnd(1.1, 6.4) * power;
      var life = rnd(26, 62);
      bursts.push({
        x: x, y: y, vx: Math.cos(ang) * sp + rnd(-0.8, 0.8), vy: Math.sin(ang) * sp - rnd(0.4, 2.2) * power,
        r: rnd(1.1, 4) * power, life: life, max: life, col: pick(PALETTE.burst)
      });
    }
    if (reduceMotion) { draw(); return; }
    start();
  }

  /* ---------- Toggles ---------- */
  var btnQ = document.getElementById('fxQuality');
  var lblQ = document.getElementById('fxQualityLabel');
  var btnR = document.getElementById('fxRain');
  if (btnQ) {
    btnQ.addEventListener('click', function () {
      quality = quality === 'high' ? 'lite' : 'high';
      btnQ.setAttribute('aria-pressed', String(quality === 'high'));
      if (lblQ) lblQ.textContent = quality === 'high' ? 'High' : 'Lite';
      resize();
      if (helpers.showToast) helpers.showToast(quality === 'high' ? 'Graphics: High — full ink rain' : 'Graphics: Lite — lighter particles, same drama');
    });
  }
  if (btnR) {
    btnR.addEventListener('click', function () {
      rainOn = !rainOn;
      btnR.setAttribute('aria-pressed', String(rainOn));
      if (rainOn) {
        var c = COUNTS[quality].drop;
        for (var i = 0; i < c; i++) parts.push(spawnDrop(false));
      } else {
        parts = parts.filter(function (p) { return p.type !== 'drop'; });
      }
      if (reduceMotion) draw(); else start();
      if (helpers.showToast) helpers.showToast(rainOn ? 'Ink rain: ON' : 'Ink rain: OFF');
    });
  }

  /* ---------- Seal + hero click bursts + pointer parallax ---------- */
  if (sealEl) {
    sealEl.addEventListener('click', function () {
      var r = sealEl.getBoundingClientRect();
      burstAt(r.left + r.width / 2, r.top + r.height / 2, quality === 'high' ? 48 : 26, 1.25);
      sealEl.classList.remove('pop');
      void sealEl.offsetWidth;
      sealEl.classList.add('pop');
      setTimeout(function () { sealEl.classList.remove('pop'); }, 620);
    });
  }
  hero.addEventListener('pointerdown', function (e) {
    if (e.target && e.target.closest && e.target.closest('a, button, input, .seal--hero')) return;
    burstAt(e.clientX, e.clientY, quality === 'high' ? 18 : 10, 0.95);
  });
  hero.addEventListener('pointermove', function (e) {
    if (reduceMotion) return;
    var r = hero.getBoundingClientRect();
    pointer.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
    pointer.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
  }, { passive: true });
  hero.addEventListener('pointerleave', function () { pointer.x = 0; pointer.y = 0; });

  /* ---------- Visibility + resize ---------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        visible = en.isIntersecting;
        if (visible) start(); else stop();
      });
    }, { threshold: 0.01 });
    io.observe(hero);
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else start();
  });
  var resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 140);
  });
  resize();
})();

/* ==========================================================================
   BRIEF BUILDER — chips, live DM preview, copy & open Instagram
   ========================================================================== */
(function () {
  'use strict';
  var h = window.__ishu || {};
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var showToast = h.showToast || function () {};

  var builder = $('#builder');
  var previewEl = $('#dmPreviewText');
  var stepEl = $('#builderStep');
  var nameInput = $('#briefName');
  var ideaInput = $('#briefIdea');
  var sendBtn = $('#sendBrief');
  var sendLabel = $('#sendBriefLabel');
  var noteEl = $('#builderNote');
  var defaultNote = noteEl ? noteEl.textContent : '';
  var DEFAULT_BRIEF = previewEl ? previewEl.textContent : "Hey Ishu! 👋 I found your portfolio and I want to build something cool. Not sure which service yet — can you help me figure it out?";

  var groups = {
    services: $('#chipServices'),
    goal: $('#chipGoal'),
    timeline: $('#chipTimeline')
  };
  var selected = { services: [], goal: '', timeline: '' };

  function chipOf(group, value) { return group ? group.querySelector('.chip-btn[data-value="' + value + '"]') : null; }

  function pressedValue(group) {
    if (!group) return '';
    var b = group.querySelector('.chip-btn[aria-pressed="true"]');
    return b ? (b.getAttribute('data-value') || '') : '';
  }
  function getState() {
    return {
      services: groups.services ? $$('.chip-btn[aria-pressed="true"]', groups.services).map(function (b) { return b.getAttribute('data-value'); }) : [],
      goal: pressedValue(groups.goal),
      timeline: pressedValue(groups.timeline)
    };
  }

  function buildBrief() {
    var st = getState();
    var name = nameInput ? nameInput.value.trim() : '';
    var idea = ideaInput ? ideaInput.value.trim() : '';
    var nothing = !st.services.length && !st.goal && !st.timeline && !name && !idea;
    if (nothing) return DEFAULT_BRIEF;
    var lines = [];
    lines.push('Hey Ishu! 👋' + (name ? " I'm " + name + '.' : ''));
    if (st.services.length) {
      lines.push('I need help with: ' + st.services.join(', ') + '.');
    } else {
      lines.push("I'm not sure which service I need yet — can you help me pick?");
    }
    if (st.goal) lines.push('Main goal: ' + st.goal + '.');
    if (st.timeline) lines.push('Timeline: ' + st.timeline + '.');
    if (idea) lines.push('About the idea: ' + idea);
    lines.push("Saw your portfolio — let's build something cool!");
    return lines.join('\n');
  }

  function update() {
    var st = getState();
    var brief = buildBrief();
    if (previewEl) previewEl.textContent = brief;
    var filled = (st.services.length ? 1 : 0) + (st.goal ? 1 : 0) + (st.timeline ? 1 : 0);
    if (stepEl) stepEl.textContent = (filled === 3 ? '03 / 03 ✓' : '0' + filled + ' / 03');
    return brief;
  }

  /* ---------- Chip behaviour ---------- */
  if (groups.services) {
    groups.services.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.chip-btn') : null;
      if (!btn) return;
      var on = btn.getAttribute('aria-pressed') !== 'true';
      if (on) {
        if (btn.hasAttribute('data-exclusive')) {
          $$('.chip-btn', groups.services).forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
        } else {
          $$('.chip-btn[data-exclusive]', groups.services).forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
        }
      }
      btn.setAttribute('aria-pressed', String(on));
      update();
    });
  }
  [groups.goal, groups.timeline].forEach(function (group) {
    if (!group) return;
    group.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.chip-btn') : null;
      if (!btn) return;
      var on = btn.getAttribute('aria-pressed') !== 'true';
      $$('.chip-btn', group).forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
      btn.setAttribute('aria-pressed', String(on));
      update();
    });
  });
  if (nameInput) nameInput.addEventListener('input', update);
  if (ideaInput) ideaInput.addEventListener('input', update);

  /* ---------- Add a service from anywhere ---------- */
  function addService(service, opts) {
    opts = opts || {};
    if (!groups.services) return;
    if (service === 'Not sure yet') {
      $$('.chip-btn', groups.services).forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-value') === 'Not sure yet'));
      });
    } else {
      var chip = chipOf(groups.services, service);
      if (chip) {
        $$('.chip-btn', groups.services).forEach(function (b) {
          if (b.hasAttribute('data-exclusive')) b.setAttribute('aria-pressed', 'false');
        });
        var already = chip.getAttribute('aria-pressed') === 'true';
        chip.setAttribute('aria-pressed', 'true');
        if (opts.toast !== false) showToast(already ? service + ' is already in your brief ✦' : service + ' added to your brief ✦');
        if (opts.focus) { try { chip.focus({ preventScroll: true }); } catch (e) { chip.focus(); } }
      }
    }
    update();
    if (builder) {
      builder.classList.remove('flash');
      void builder.offsetWidth;
      builder.classList.add('flash');
      if (opts.scroll !== false) {
        try { builder.scrollIntoView({ behavior: h.reduceMotion ? 'auto' : 'smooth', block: 'center' }); }
        catch (e) { builder.scrollIntoView(); }
      }
    }
  }

  $$('[data-service]').forEach(function (btn) {
    btn.addEventListener('click', function () { addService(btn.getAttribute('data-service'), { scroll: true, focus: false }); });
  });
  $$('[data-lab-service]').forEach(function (btn) {
    btn.addEventListener('click', function () { addService(btn.getAttribute('data-lab-service'), { scroll: true, focus: false }); });
  });

  /* ---------- Copy & open DM ---------- */
  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:-9999px;opacity:0;';
      document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }
  function copyText(text) {
    return new Promise(function (resolve) {
      function done(ok) { resolve(ok); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
      } else { done(fallbackCopy(text)); }
      setTimeout(function () { done(false); }, 900); // never hang
    });
  }

  var resetTimer = null;
  if (sendBtn) {
    sendBtn.addEventListener('click', function () {
      var brief = update();
      clearTimeout(resetTimer);
      copyText(brief).then(function (ok) {
        if (sendLabel) sendLabel.textContent = ok ? 'Copied ✓ — opening Instagram…' : 'Opening Instagram DM…';
        sendBtn.classList.toggle('copied', !!ok);
        if (noteEl) {
          noteEl.textContent = ok ? 'Brief copied! Paste it into the DM (Ctrl / ⌘ + V) and hit send.' : 'Opening Instagram — paste your brief into the DM if it is not there yet.';
          noteEl.classList.toggle('ok', !!ok);
        }
        showToast(ok ? 'Brief copied — paste it in the Instagram DM' : 'Opening Instagram DM — your brief is in the preview');
        resetTimer = setTimeout(function () {
          if (sendLabel) sendLabel.textContent = 'Copy brief & open Instagram DM';
          sendBtn.classList.remove('copied');
          if (noteEl) { noteEl.textContent = defaultNote; noteEl.classList.remove('ok'); }
        }, 3200);
      });
    });
  }

  update();
  h.addService = addService;
})();

/* ==========================================================================
   CASE STUDY MODAL
   ========================================================================== */
(function () {
  'use strict';
  var h = window.__ishu || {};
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var modal = $('#caseModal');
  if (!modal) return;
  var visual = $('#modalVisual');
  var metaEl = $('#modalMeta');
  var titleEl = $('#modalTitle');
  var tagEl = $('#modalTagline');
  var descEl = $('#modalDesc');
  var listEl = $('#modalList');
  var stackEl = $('#modalStack');
  var cta = $('#modalCta');
  var ctaLabel = $('#modalCtaLabel');
  var closeBtn = $('#modalClose');
  var lastFocus = null;
  var current = null;
  var isOpen = false;

  var CASES = {
    alien: {
      meta: 'CASE FILE 01 — WEB DESIGN × FRONTEND × MOTION',
      title: 'The Alien Court',
      tagline: 'A luxury township, told like an interactive digital almanac.',
      desc: 'A cinematic digital almanac for The Alien Court — a 4.2-acre gated township in Ghaziabad by Care Group / Pratham Buildcon. Instead of a static brochure, visitors scroll through one long story: the hero film, 2, 3 & 4 BHK residences, amenities, specs, location and the full catalogue.',
      list: [
        'Film-style hero with site walkthrough and residence preview cards',
        'Chaptered storytelling: residences, club & retail, living, specs, location, catalogue, legacy',
        'Floor plans, amenities video, image galleries and brochure pages',
        'Scroll progress, GSAP + Motion transitions and hover-rich cards',
        'Book-a-visit enquiry flow with click-to-call',
        'Responsive layout from mobile to wide desktop'
      ],
      stack: ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS 4', 'GSAP', 'Motion'],
      cta: 'Build a site like The Alien Court',
      service: 'Web Development',
      visual: { type: 'image', src: 'assets/projects/alien-court.jpg', alt: 'The Alien Court — interactive digital almanac hero', url: 'the-alien-court.vercel.app', flag: 'LIVE BUILD · NEXT.JS' }
    },
    clippulse: {
      meta: 'CASE FILE 02 — AI × VIDEO PIPELINE × FULL-STACK',
      title: 'ClipPulse AI',
      tagline: 'Paste a link. Get the moments worth clipping.',
      desc: 'ClipPulse AI is a long-to-short video pipeline. Drop in a YouTube URL and it imports the video, transcribes it with Whisper, asks Gemini to score and pick the most clip-worthy moments, then cuts captioned shorts in 9:16, 16:9 or 1:1.',
      list: [
        'YouTube import & media processing',
        'Whisper transcription for accurate timestamps',
        'Gemini-powered clip detection with virality scores',
        'Auto-cut exports in 9:16, 16:9 and 1:1',
        'FastAPI + Celery + Redis job pipeline'
      ],
      stack: ['Next.js', 'FastAPI', 'Celery', 'Redis', 'Whisper', 'Gemini', 'FFmpeg'],
      cta: 'Get an AI pipeline like ClipPulse',
      service: 'AI Services',
      visual: { type: 'clone', selector: '.project--clippulse .project-preview' }
    },
    kiara: {
      meta: 'CASE FILE 03 — AI ASSISTANT × AUTOMATION × LOCAL-FIRST',
      title: 'Kiara OS',
      tagline: 'A personal AI that lives in your browser — and answers only to you.',
      desc: 'Kiara OS is a local-first personal AI assistant. It brings agents, skills, memory, voice and scheduled automations into a single private workspace — no account, no backend, your data stays on your device.',
      list: [
        '10 specialised agents & 31 built-in skills',
        'Persistent memory across conversations',
        'Voice input and spoken replies via Web APIs',
        'Journal, research and daily planning flows',
        'Automations & reminders that run on schedule',
        'Local-first storage — LLM-ready, private by default'
      ],
      stack: ['Vanilla JS', 'Web APIs', 'Local-first storage', 'Voice / Speech APIs', 'LLM-ready'],
      cta: 'Build my own AI assistant',
      service: 'Automations',
      visual: { type: 'clone', selector: '.project--kiara .project-preview' }
    },
    cutscene: {
      meta: 'CASE FILE 04 — REAL-TIME AI × SPEECH × TRANSLATION',
      title: 'CUTSCENE AI',
      tagline: 'Every game. Every language. One experience.',
      desc: 'CUTSCENE AI breaks language barriers in games without touching them. It captures game audio through Windows WASAPI loopback, transcribes speech with Faster-Whisper, translates with context memory and a gaming glossary, then streams dual subtitles into a transparent click-through overlay.',
      list: [
        'Real-time WASAPI loopback capture with voice-activity detection',
        'Faster-Whisper speech recognition with automatic language ID',
        'Context-aware translation: rolling memory, character names & gaming slang',
        'Click-through Win32 subtitle overlay — Minimal, Cinematic, Gaming, Accessibility',
        'Dual subtitles, F9 / F10 / F11 hotkeys and SRT, CSV, JSON export',
        'Anti-cheat safe: no injection, no game edits, zero permanent audio retention'
      ],
      stack: ['Python', 'Faster-Whisper', 'WASAPI Loopback', 'CustomTkinter', 'Win32 Overlay', 'Translation APIs'],
      cta: 'Build an AI tool like CUTSCENE',
      service: 'AI Services',
      visual: { type: 'clone', selector: '.project--cutscene .project-preview' }
    },
    blocky: {
      meta: 'CASE FILE 05 — 3D ENGINE × MOTION × AI VIDEO',
      title: 'Blocky Studio',
      tagline: 'Blocky story shorts, rendered entirely in code.',
      desc: 'Blocky Studio is a code-driven 3D story-video engine. Shots, sets, looks, camera paths, acting clips and lip-sync are declared in JSON, built procedurally in Three.js and rendered frame by frame with Remotion — made for vertical "In this world…" style story shorts.',
      list: [
        'Procedural blocky avatars: faces, hair, outfits & crowds',
        'Modular sets and cinematic camera paths evaluated per frame',
        'JSON shot lists: actors, acting clips, expressions and dialogue cues',
        'Frame-exact Three.js rendering inside Remotion compositions',
        'Story checker, storyboard and QA scripts in the pipeline',
        '720 × 960 vertical output made for Shorts, Reels and TikTok'
      ],
      stack: ['Three.js', 'Remotion', 'React', 'TypeScript', 'Zod', 'TTS / SFX pipeline'],
      cta: 'Make AI videos like Blocky Studio',
      service: 'AI Services',
      visual: { type: 'clone', selector: '.project--blocky .project-preview' }
    },
    videoedit: {
      meta: 'CASE FILE 06 — VIDEO EDITING × SHORT-FORM × MOTION',
      title: 'Short-Form Edits',
      tagline: 'Cuts built for the scroll: hook, pace, caption, payoff.',
      desc: 'A selection of recent vertical edits — a cinematic supercar edit, a one-colour real-estate reel and a viral-style creator reel. Each one is cut for the first second, graded scene to scene and captioned to be watched on mute.',
      list: [
        'One-colour reel with clean kinetic captions',
        'Cinematic supercar edit with beat-matched cuts and grade',
        'Viral-style creator reel with captions and sound design',
        'Hook-first pacing with zero dead air',
        '9:16 exports optimised for Reels, Shorts and TikTok'
      ],
      stack: ['Premiere Pro', 'After Effects', 'FFmpeg', 'Colour Grading', 'Sound Design'],
      cta: 'Get edits like these',
      service: 'Video Editing',
      visual: { type: 'image', src: 'assets/projects/video-edit.jpg', alt: 'Collage of recent vertical edits — supercar edit, one-colour reel and viral-style creator reel', flag: 'REAL EDITS · 9:16' }
    },
    vanta: {
      meta: 'CASE FILE 07 — WEB DESIGN × FRONTEND × MOTION',
      title: 'VANTA Motors',
      tagline: 'A supercar site that feels like the car itself.',
      desc: 'A dark-luxury concept build for a fictional supercar marque. The brief was simple: make a website feel like a night drive. Cinematic reveals, bold typography and a live configurator carry visitors from "whoa" to "reserve mine".',
      list: [
        'Cinematic hero with cinematic car reveals',
        'Live build configurator: colour, wheels & package',
        'Spec panels with count-up stats',
        'Reservation flow with instant summary',
        'Fully responsive, motion-led layout'
      ],
      stack: ['React', 'Vite', 'Tailwind CSS', 'Framer Motion', 'Component-driven UI'],
      cta: 'Build a site like VANTA',
      service: 'Web Development',
      visual: { type: 'image', src: 'assets/projects/vanta-hero.jpg', alt: 'VANTA Motors supercar hero', url: 'vanta-motors.build', flag: 'CONCEPT BUILD · 2026' }
    },
    aether: {
      meta: 'CASE FILE 08 — WEBGL × MOTION × BOOKING UX',
      title: 'AETHER.STUDIO',
      tagline: 'A creative studio site that feels like liquid light.',
      desc: 'A neon creative-studio landing page built around a liquid shader background, magnetic 3D cards and an instant booking studio. Every scroll was designed to feel like motion design, not a static page.',
      list: [
        'Liquid WebGL-style shader hero',
        'Magnetic, tilt-reactive 3D cards',
        'Kinetic typography & scroll motion',
        'Instant booking studio with generated ticket',
        'Bold neon art direction end to end'
      ],
      stack: ['WebGL', 'CSS Shaders', 'JavaScript', 'Kinetic UI', 'Motion Design'],
      cta: 'Design a site like AETHER',
      service: 'Web Development',
      visual: { type: 'image', src: 'assets/projects/aether.jpg', alt: 'AETHER.STUDIO neon studio landing page', url: 'aether.studio', flag: 'CONCEPT BUILD · 2026' }
    }
  };

  function setText(el, text) { if (el) el.textContent = text; }

  function populate(d) {
    if (metaEl) metaEl.textContent = d.meta;
    setText(titleEl, d.title);
    setText(tagEl, d.tagline);
    setText(descEl, d.desc);
    if (listEl) {
      listEl.innerHTML = '';
      d.list.forEach(function (item) { var li = document.createElement('li'); li.textContent = item; listEl.appendChild(li); });
    }
    if (stackEl) {
      stackEl.innerHTML = '';
      d.stack.forEach(function (item) { var s = document.createElement('span'); s.textContent = item; stackEl.appendChild(s); });
    }
    if (ctaLabel) ctaLabel.textContent = d.cta;
    if (visual) {
      visual.innerHTML = '';
      if (d.visual.type === 'image') {
        var img = document.createElement('img');
        img.src = d.visual.src; img.alt = d.visual.alt || d.title;
        visual.appendChild(img);
        if (d.visual.url) {
          var bar = document.createElement('div');
          bar.className = 'browser-bar';
          bar.innerHTML = '<span class="dots"><i></i><i></i><i></i></span><span class="browser-url"></span><span class="browser-lock">↗</span>';
          bar.querySelector('.browser-url').textContent = d.visual.url;
          visual.appendChild(bar);
        }
        if (d.visual.flag) {
          var flag = document.createElement('span');
          flag.className = 'project-flag'; flag.textContent = d.visual.flag;
          visual.appendChild(flag);
        }
      } else {
        var src = $(d.visual.selector);
        if (src) {
          var clone = src.cloneNode(true);
          clone.removeAttribute('style');
          visual.appendChild(clone);
        }
      }
    }
  }

  function focusables() {
    return $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', modal).filter(function (el) {
      return el.offsetParent !== null;
    });
  }

  function openCase(id, trigger) {
    var d = CASES[id];
    if (!d) return;
    current = d;
    lastFocus = trigger || document.activeElement;
    populate(d);
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    if (h.lockScroll) h.lockScroll('modal', true);
    isOpen = true;
    setTimeout(function () { if (closeBtn) { try { closeBtn.focus({ preventScroll: true }); } catch (e) { closeBtn.focus(); } } }, 60);
  }

  function closeCase() {
    if (!isOpen) return;
    isOpen = false;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    if (h.lockScroll) h.lockScroll('modal', false);
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
  }

  $$('.project').forEach(function (card) {
    var btn = $('.project-open', card);
    if (!btn) return;
    btn.addEventListener('click', function () { openCase(card.getAttribute('data-project'), btn); });
  });
  if (closeBtn) closeBtn.addEventListener('click', closeCase);
  $$('[data-modal-close]', modal).forEach(function (el) { el.addEventListener('click', closeCase); });

  if (cta) {
    cta.addEventListener('click', function () {
      var svc = current ? current.service : 'Web Development';
      closeCase();
      setTimeout(function () {
        if (h.addService) h.addService(svc, { scroll: true, focus: false });
      }, 220);
    });
  }

  modal.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab' || !isOpen) return;
    var f = focusables();
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  window.__ishuCloseModal = closeCase;
})();

/* ==========================================================================
   POCKET ASSISTANT — ISHU.AI (scripted, pre-written answers, zero backend)
   ========================================================================== */
(function () {
  'use strict';
  var h = window.__ishu || {};
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var bot = $('#bot');
  var launcher = $('#botLauncher');
  var panel = $('#botPanel');
  var closeBtn = $('#botClose');
  var messages = $('#botMessages');
  var quick = $('#botQuick');
  var form = $('#botForm');
  var input = $('#botInput');
  if (!bot || !launcher || !panel || !messages) return;

  var IG_DM = h.IG_DM || 'https://ig.me/m/editor_ishukumar';
  var isOpen = false;
  var greeted = false;
  var busy = false;
  var timers = [];

  var STARTERS = ['What do you do?', 'Pricing?', 'How does it work?', 'Show me work'];

  var INTENTS = [
    {
      id: 'greet',
      re: /^(hi+|hey+|hello+|yo|namaste|hola|sup|good (morning|afternoon|evening))\b/i,
      reply: "Hey! 👋 I'm **ISHU.AI** — Ishu's pocket assistant.\nAsk me about websites, video editing, short-form clipping, AI services or automations. What are you here for?",
      quick: ['What do you do?', 'Pricing?', 'How does it work?', 'Show me work']
    },
    {
      id: 'thanks',
      re: /\b(thanks|thank you|thx|shukriya|great|awesome|nice|cool|perfect)\b/i,
      reply: "Anytime! 🙌 If you're ready, the fastest next step is a quick DM on Instagram — Ishu replies personally.\n\nOr tap **DM Ishu** below and say hi.",
      quick: ['Pricing?', 'Show me work']
    },
    {
      id: 'price',
      re: /price|pricing|cost|rate|charge|budget|quote|fees|kitna|paise|money|₹|rupee|how much/i,
      reply: "Every project is quoted individually — it depends on scope, complexity and speed.\n\nNo hidden costs: you get a **fixed quote in plain language** before anything starts. The fastest way to get one is to build your brief in the 'Start a project' section and send it over DM. 💬",
      quick: ['Websites', 'Video editing', 'Automations', 'How does it work?']
    },
    {
      id: 'time',
      re: /how long|timeline|deadline|deliver|turnaround|\bfast\b|urgent|asap|\bdays?\b|\bweeks?\b|kab tak|kitne din|how soon/i,
      reply: "Timelines depend on scope:\n• **Clips / edits:** usually days, depending on volume\n• **Landing pages:** typically 1–2 weeks\n• **AI tools & automations:** mapped out after a short discovery chat\n\nNeed it urgently? Pick **ASAP** in your brief and Ishu will tell you honestly what's possible.",
      quick: ['Pricing?', 'How does it work?', 'Video editing']
    },
    {
      id: 'process',
      re: /process|how (do|does) (you|it|this) work|how it works|\bsteps?\b|how do we start|where do i start|next step/i,
      reply: "Simple 5-step flow:\n**01** Slide into DMs → **02** Blueprint & fixed quote (1–2 days) → **03** Build, cut, wire (with previews) → **04** Polish & launch → **05** Aftercare.\n\nNo 14-page proposals, no disappearing acts.",
      quick: ['Pricing?', 'How long does it take?', 'Show me work']
    },
    {
      id: 'revisions',
      re: /revision|revise|feedback|changes included|edit rounds/i,
      reply: "Feedback rounds are part of the plan — the exact number is agreed in your scope before we start, so there are no surprises.\n\nYou also see previews along the way, so nothing is a black box.",
      quick: ['How does it work?', 'Pricing?']
    },
    {
      id: 'payment',
      re: /payment|\bpay\b|advance|upi|invoice|refund|installment|milestone/i,
      reply: "For most projects it's a simple milestone split — an advance to book, the balance on delivery. Exact terms are written into your quote so both sides know what to expect.",
      quick: ['Pricing?', 'How does it work?']
    },
    {
      id: 'why',
      re: /\bwhy\b|different|unique|better than|\bagency\b|who are you|about (you|ishu)|trust/i,
      reply: "You get **one person** who designs, codes, edits, clips and automates — instead of juggling five freelancers.\n\nFewer hand-offs, faster decisions, and one person accountable for how the whole thing feels. That's the studio.",
      quick: ['What do you do?', 'Show me work', 'Pricing?']
    },
    {
      id: 'work',
      re: /\bwork\b|portfolio|projects?|case stud|samples?|examples?|vanta|clippulse|kiara|aether|cutscene|blocky|alien court|show me/i,
      reply: "Real builds worth a look:\n• **The Alien Court** — cinematic real-estate digital almanac (Next.js)\n• **CUTSCENE AI** — real-time in-game dialogue translator with a click-through overlay\n• **Blocky Studio** — code-rendered 3D story shorts with Three.js + Remotion\n• **ClipPulse AI** — paste a YouTube link, get scored captioned clips\n• **Kiara OS** — local-first personal AI with agents, memory & automations\n• **Short-Form Edits** — supercar, one-colour and viral-style vertical reels\n\nScroll to **Selected Work** and tap any card for the full case file.",
      quick: ['Websites', 'AI services', 'Video editing']
    },
    {
      id: 'automation',
      re: /automat|workflow|\bcrm\b|whatsapp|n8n|zapier|lead follow|lead capture|\bsheets?\b|integration/i,
      reply: "**Business Automations:**\n• Lead capture → AI qualification → CRM / WhatsApp follow-up\n• Forms, sheets & email workflows\n• Content pipelines and scheduled reports\n\nSo follow-ups go out instantly and your business keeps running while you sleep. 🌙",
      quick: ['AI services', 'Websites', 'Pricing?']
    },
    {
      id: 'ai',
      re: /\bai\b|chatbot|llm|gpt|agent|voice|machine learning|prompt/i,
      reply: "**AI Services:**\n• Custom chatbots & assistants\n• AI content systems (image, video, voice)\n• LLM-powered tools built around your workflow\n• Prompt engineering & AI consulting\n\nBuilt for your business — not generic prompt packs.",
      quick: ['Automations', 'Websites', 'Show me work']
    },
    {
      id: 'clipping',
      re: /clip|clipping|podcast|highlight|repurpose|viral|shorts?/i,
      reply: "**Short-Form Clipping:**\nOne long podcast, stream or webinar → up to 30 captioned, hook-first clips in 9:16 for Reels, Shorts & TikTok.\n\nI mine the moments that make people stop, feel and share.",
      quick: ['Video editing', 'Pricing?', 'Show me work']
    },
    {
      id: 'video',
      re: /video|editing|\bedit\b|youtube|reels?\b|thumbnail|motion graphic|colour|color grade/i,
      reply: "**Video Editing:**\n• YouTube long-form with retention-first pacing\n• Reels & Shorts with punchy captions\n• Motion graphics, colour, sound design & thumbnails\n\nEvery cut is engineered for the second second. 🎬",
      quick: ['Short-form clipping', 'Pricing?', 'How does it work?']
    },
    {
      id: 'web',
      re: /\bweb\b|website|websites|\bsite\b|landing|frontend|react|e-?commerce|web ?app|dashboard/i,
      reply: "**Web Development:**\n• Landing pages & business sites\n• Portfolios & e-commerce\n• Web apps & dashboards\n\nCustom-coded, buttery motion, mobile-first and fast. Think VANTA Motors or AETHER.STUDIO — have a look in Selected Work.",
      quick: ['Show me work', 'Pricing?', 'Automations']
    },
    {
      id: 'services',
      re: /services?|what do you do|what can you do|offer|weapons|kya karte|help with|capabilities/i,
      reply: "Ishu covers **five weapons**:\n• Web Development\n• Video Editing\n• Short-Form Clipping\n• AI Services\n• Business Automations\n\nPlus extras like thumbnails, brand kits, video ads and content systems. Which one do you need?",
      quick: ['Websites', 'Video editing', 'AI services', 'Automations']
    },
    {
      id: 'hire',
      re: /\bhire\b|\bcontact\b|\bdm\b|instagram|\breach\b|\btalk\b|\bbook\b|\bcall\b|email|message/i,
      reply: "Fastest way to reach the real human: **DM @editor_ishukumar on Instagram** — Ishu reads and replies to his own DMs.\n\nPrefer email? **bakhedex@gmail.com** works too. Or use the Project Brief-o-Matic in the 'Start a project' section: it builds a ready-to-send brief for you.",
      quick: ['Pricing?', 'How does it work?']
    }
  ];

  var FALLBACK = {
    id: 'fallback',
    reply: "Good question — that one's better answered by the real Ishu. 🙂\n\nTap **DM Ishu** below and ask directly, or pick a quick topic. For a ready-to-send brief, use the Project Brief-o-Matic in the 'Start a project' section.",
    quick: ['What do you do?', 'Pricing?', 'How does it work?', 'Show me work']
  };

  function match(text) {
    var t = String(text || '').trim();
    for (var i = 0; i < INTENTS.length; i++) {
      if (INTENTS[i].re.test(t)) return INTENTS[i];
    }
    return FALLBACK;
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function fmt(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); }

  function scrollBottom() {
    requestAnimationFrame(function () { messages.scrollTop = messages.scrollHeight; });
  }

  function addMsg(role, text) {
    var el = document.createElement('div');
    el.className = 'msg msg--' + role;
    if (role === 'bot') el.innerHTML = fmt(text); else el.textContent = text;
    messages.appendChild(el);
    scrollBottom();
    return el;
  }

  function showTyping() {
    var el = document.createElement('div');
    el.className = 'msg msg--bot msg--typing';
    el.setAttribute('aria-label', 'ISHU.AI is typing');
    el.innerHTML = '<span></span><span></span><span></span>';
    messages.appendChild(el);
    scrollBottom();
    return el;
  }

  function setQuick(list) {
    if (!quick) return;
    quick.innerHTML = '';
    var items = (list || STARTERS).slice();
    // The DM shortcut is always one tap away.
    if (!items.some(function (l) { return /^dm ishu/i.test(l); })) items.push('DM Ishu ↗');
    items.forEach(function (label) {
      if (/^dm ishu/i.test(label)) {
        var a = document.createElement('a');
        a.className = 'quick-btn quick-btn--dm';
        a.href = IG_DM; a.target = '_blank'; a.rel = 'noopener';
        a.textContent = 'DM Ishu ↗';
        quick.appendChild(a);
      } else {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'quick-btn'; b.textContent = label;
        b.addEventListener('click', function () { sendUser(label); });
        quick.appendChild(b);
      }
    });
  }

  function replyWith(topic) {
    if (busy) return;
    busy = true;
    setQuick([]);
    var typing = showTyping();
    var delay = h.reduceMotion ? 120 : (480 + Math.random() * 320);
    var timer = setTimeout(function () {
      if (typing.parentNode) typing.parentNode.removeChild(typing);
      addMsg('bot', topic.reply);
      setQuick(topic.quick || STARTERS);
      busy = false;
    }, delay);
    timers.push(timer);
  }

  function sendUser(text) {
    text = String(text || '').trim();
    if (!text || busy) return;
    addMsg('user', text);
    if (input) input.value = '';
    replyWith(match(text));
  }

  function greet() {
    if (greeted) return;
    greeted = true;
    addMsg('bot', "Hey, I'm **ISHU.AI** 👋 — Ishu's pocket assistant.\nAsk me anything about services, pricing, timelines or how the studio works.");
    setQuick(STARTERS.concat(['DM Ishu ↗']));
  }

  function setOpen(next, opts) {
    opts = opts || {};
    next = !!next;
    if (next === isOpen) return;
    isOpen = next;
    bot.classList.toggle('open', next);
    launcher.setAttribute('aria-expanded', String(next));
    panel.setAttribute('aria-hidden', String(!next));
    if (next) {
      if (!greeted) greet();
      scrollBottom();
      if (window.innerWidth > 640) {
        setTimeout(function () { if (input && isOpen) { try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); } } }, 420);
      }
    } else if (!opts.silent) {
      try { launcher.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  launcher.addEventListener('click', function () { setOpen(!isOpen); });
  if (closeBtn) closeBtn.addEventListener('click', function () { setOpen(false); });
  $$('[data-open-bot]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      setOpen(true);
      if (window.innerWidth <= 640) {
        // bring the panel into view without jumping the page
        scrollBottom();
      }
    });
  });

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      sendUser(input ? input.value : '');
    });
  }

  // Initial quick chips so the panel never looks empty before first open.
  setQuick(STARTERS.concat(['DM Ishu ↗']));

  // Keep the launcher out of the way: on desktop shrink to the seal while the
  // brief builder / footer sits underneath it; on phones & tablets shrink as
  // soon as the hero scrolls away so it never sits on top of body copy.
  var compactZones = [$('#builder'), $('.footer')].filter(Boolean);
  var heroZone = $('#home');
  if (compactZones.length && 'IntersectionObserver' in window) {
    var zoneState = [];
    var heroVisible = true;
    var applyCompact = function () {
      var compact = window.innerWidth > 1024 ? zoneState.some(Boolean) : (heroZone ? !heroVisible : false);
      bot.classList.toggle('bot--compact', compact);
    };
    var zoneIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { zoneState[compactZones.indexOf(en.target)] = en.isIntersecting; });
      applyCompact();
    }, { threshold: 0 });
    compactZones.forEach(function (z) { zoneIO.observe(z); });
    if (heroZone) {
      var heroIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { heroVisible = en.isIntersecting; });
        applyCompact();
      }, { threshold: 0 });
      heroIO.observe(heroZone);
    }
    window.addEventListener('resize', applyCompact);
  }

  window.__ishuCloseBot = function () { if (isOpen) setOpen(false, { silent: true }); };
})();

