/* ============================================================
   أطياب الجاسم — محرّك الحركة ثلاثية الأبعاد لقسم العروض
   (يُحمَّل بعد src/offers.js — ولا يعمل إلا داخل #offersView)

   ماذا يفعل بالضبط؟
     1) عمق حقيقي: يكتب على كل شريحة `--of-c` = موضعها بالنسبة لمنتصف
        الشاشة (+1 أسفل · ٠ في المنتصف · ‎-1 أعلى)، وعنصر `.of-inner`
        يقرأها فيطوي الشريحة القادمة ويفتحها وهي تدخل — نشوء «دفتر»
        ثلاثي الأبعاد أثناء التمرير، مع اختلاف منظر بين الكلام والصورة
        لأن العمودين على عمقين مختلفين (translateZ في src/offers.css).
     2) ميل يتبع المؤشّر: موضع الفأرة داخل الصفحة ⟶ `--of-rx/--of-ry`
        على الشريحة النشطة، والكتلة تميل نحو المؤشّر كأنها تُدار باليد.
     3) لمعة على زجاج الصورة تتبع المؤشّر (`--of-mx/--of-my/--of-sheen`).
     4) حسّاس الميل (الجيرسكوب) على الجوال إن سمح المتصفح بلا طلب إذن —
        وإلا فميلٌ هادئ تلقائي بدل السكون.
     5) حماية الأداء: يقيس زمن الإطار، وإن هبط الإطار عن ~38fps يخفّف
        (يُطفئ اللمعة) ثم يوقف نفسه كلياً فتستقر الصفحة بلا حركة.

   لماذا لا مكتبة ثلاثية الأبعاد؟ هذه الصفحة «ورق عرض» مسطّح، فالعمق
   يُصنع بمنظور CSS (مجاناً على الـGPU) لا بمشهد WebGL — أخف وأسرع
   وأصفى للنصّ العربي. كل الحساب في حلقة رسم واحدة.

   واجهة التصحيح: window.AtyabOffers3D = { start, stop, state, setQuality,
                                             DEFAULT, quality }
   ============================================================ */
(function () {
  "use strict";

  var view = document.getElementById("offersView");
  if (!view) return;

  function mq(q) {
    try { return !!(window.matchMedia && window.matchMedia(q).matches); } catch (e) { return false; }
  }
  var REDUCE = mq("(prefers-reduced-motion: reduce)");
  var FINE = mq("(hover: hover) and (pointer: fine)");

  var slides = [];          /* عناصر .of-slide الحالية */
  var active = null;        /* الشريحة النشطة (الأقرب للمنتصف) */
  var rafId = null;
  var running = false;
  var quality = REDUCE ? 0 : 2;   /* 2 = كامل · 1 = بلا لمعة · 0 = متوقف */
  var degraded = false;

  /* حالة المؤشّر: الهدف (tx/ty) والحالي (x/y) بعد التمهيد (lerp) */
  var ptr = { x: 0, y: 0, tx: 0, ty: 0, seen: 0, live: false };
  /* الميل الحالي بالفعل (يُكتب في CSS) */
  var tilt = { x: 0, y: 0 };
  /* موضع اللمعة بالنسبة المئوية داخل الإطار */
  var sheen = { x: 50, y: 42, on: false };

  var fpsFrames = 0, fpsSum = 0, lastTs = 0, shownAt = 0;
  var MIN_FPS = 38;
  var IDLE_MS = 2200;       /* بعدها يبدأ الميل التلقائي الهادئ */

  function headerHeight() {
    var h = null;
    var el = document.querySelector("header.site, header");
    if (el) { var r = el.getBoundingClientRect(); if (r.height) h = r.height; }
    if (!h) {
      var v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h"));
      h = isFinite(v) && v > 0 ? v : 70;
    }
    return h;
  }

  function collect() {
    slides = Array.prototype.slice.call(view.querySelectorAll(".of-slide"));
    if (slides.indexOf(active) === -1) active = null;
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* ------------------------------------------------------------ */
  /* الإطار الواحد: قياس الموقع ثم كتابة المتغيّرات               */
  /* ------------------------------------------------------------ */
  function frame(ts) {
    rafId = window.requestAnimationFrame(frame);

    var vh = window.innerHeight || 800;
    var head = headerHeight();
    var mid = head + (vh - head) / 2;
    var span = Math.max(1, (vh - head) * 0.72);

    var best = Infinity;
    var bestIndex = -1;

    for (var i = 0; i < slides.length; i++) {
      var el = slides[i];
      var r = el.getBoundingClientRect();
      var c = clamp((r.top + r.height / 2 - mid) / span, -1, 1);
      el.style.setProperty("--of-c", c.toFixed(4));
      var d = Math.abs(c);
      if (d < best) { best = d; bestIndex = i; }
    }

    /* هل غيّرنا الشريحة النشطة؟ صفّر ميل الشريحة السابقة */
    var nextActive = bestIndex >= 0 ? slides[bestIndex] : null;
    if (nextActive !== active) {
      if (active) {
        active.style.setProperty("--of-rx", "0deg");
        active.style.setProperty("--of-ry", "0deg");
        active.style.setProperty("--of-sheen", "0");
      }
      active = nextActive;
      tilt.x = tilt.y = 0;
      ptr.x = ptr.y = ptr.tx = ptr.ty = 0;
    }

    if (!active) return;

    /* ---- الميل: مصدره المؤشّر أو الجيرسكوب، وإلا موجة هادئة ---- */
    var now = ts || Date.now();
    var idle = now - ptr.seen > IDLE_MS;
    var trx, try_;

    if (!idle && ptr.live) {
      trx = clamp(-ptr.y * 9.5, -11, 11);
      try_ = clamp(ptr.x * 12.5, -13, 13);
    } else if (!idle && !ptr.live && quality > 0) {
      trx = 0; try_ = 0;
    } else {
      /* موجة بطيئة جداً: المنتج يتنفّس بدل أن يتجمّد */
      trx = Math.cos(now / 6100) * 1.5;
      try_ = Math.sin(now / 4900) * 2.4;
    }

    var k = quality > 1 ? 0.09 : 0.2;   /* على الجهاز الضعيف نتجاهل التمهيد */
    tilt.x += (trx - tilt.x) * k;
    tilt.y += (try_ - tilt.y) * k;
    active.style.setProperty("--of-rx", tilt.x.toFixed(3) + "deg");
    active.style.setProperty("--of-ry", tilt.y.toFixed(3) + "deg");

    /* ---- اللمعة: تتبع المؤشّر داخل إطار الصورة النشط ---- */
    if (quality > 1 && FINE) {
      var wantOn = ptr.live && !idle;
      var frameEl = active.querySelector(".of-frame");
      if (wantOn && frameEl) {
        var fr = frameEl.getBoundingClientRect();
        if (fr.width > 0) {
          sheen.x = clamp((ptr.px - fr.left) / fr.width, 0, 1) * 100;
          sheen.y = clamp((ptr.py - fr.top) / fr.height, 0, 1) * 100;
        }
      }
      var on = wantOn ? 1 : 0;
      if (on !== (sheen.on ? 1 : 0) || on) {
        active.style.setProperty("--of-mx", (on ? sheen.x : 50).toFixed(2) + "%");
        active.style.setProperty("--of-my", (on ? sheen.y : 42).toFixed(2) + "%");
        active.style.setProperty("--of-sheen", on ? "1" : "0");
        sheen.on = !!on;
      }
    } else if (sheen.on) {
      active.style.setProperty("--of-sheen", "0");
      sheen.on = false;
    }

    /* ---- حماية الأداء: متوسط الإطارات لآخر ~90 إطاراً ---- */
    if (lastTs) {
      var dt = now - lastTs;
      if (dt > 0 && dt < 500) { fpsSum += dt; fpsFrames++; }
    }
    lastTs = now;

    if (fpsFrames >= 90) {
      var avg = fpsSum / fpsFrames;
      fpsFrames = 0; fpsSum = 0;
      if (avg > 1000 / MIN_FPS) {
        if (quality === 2) {
          quality = 1;
          degraded = true;
          sheen.on = false;
          active.style.setProperty("--of-sheen", "0");
        } else if (quality === 1 && now - shownAt > 1500) {
          stop(true);
        }
      }
    }
  }

  /* ------------------------------------------------------------ */
  /* المدخلات                                                      */
  /* ------------------------------------------------------------ */
  function onPointer(e) {
    if (!FINE) return;
    ptr.px = e.clientX;
    ptr.py = e.clientY;
    ptr.tx = clamp((e.clientX / (window.innerWidth || 1) - 0.5) * 2, -1, 1);
    ptr.ty = clamp((e.clientY / (window.innerHeight || 1) - 0.5) * 2, -1, 1);
    ptr.x = ptr.tx;
    ptr.y = ptr.ty;
    ptr.live = true;
    ptr.seen = performance.now ? performance.now() : Date.now();
  }

  function onLeave() { ptr.live = false; ptr.seen = 0; }

  /* جيرسكوب: بعض المتصفحات (أندرويد/كروم) ترسله بلا إذن — إن وصل نستفيد
     منه، وإن لم يصل لا شيء يتغيّر (ولا نُزعج الآيفون بطلب إذن) */
  function onOrient(e) {
    if (e.gamma === null || e.gamma === undefined) return;
    var g = clamp((e.gamma || 0) / 26, -1, 1);
    var b = clamp(((e.beta || 0) - 40) / 26, -1, 1);
    ptr.tx = g; ptr.ty = b;
    ptr.x = g; ptr.y = b;
    ptr.live = false;           /* ليس مؤشّراً، لكنه إدخال حيّ */
    ptr.seen = performance.now ? performance.now() : Date.now();
  }

  function bindOnce() {
    if (bindOnce.done) return;
    bindOnce.done = true;
    window.addEventListener("mousemove", onPointer, { passive: true });
    view.addEventListener("mouseleave", onLeave, { passive: true });
    window.addEventListener("touchstart", onLeave, { passive: true });
    window.addEventListener("deviceorientation", onOrient, { passive: true });
  }

  /* ------------------------------------------------------------ */
  /* التشغيل والإيقاف                                              */
  /* ------------------------------------------------------------ */
  function start() {
    if (running || REDUCE || quality === 0) return;
    if (!slides.length) collect();
    if (!slides.length) return;
    bindOnce();
    running = true;
    shownAt = performance.now ? performance.now() : Date.now();
    lastTs = 0; fpsFrames = 0; fpsSum = 0;
    view.classList.add("of3d-on");
    view.classList.remove("of3d-off");
    rafId = window.requestAnimationFrame(frame);
  }

  function stop(killed) {
    running = false;
    if (rafId !== null) { window.cancelAnimationFrame(rafId); rafId = null; }
    view.classList.remove("of3d-on");
    if (killed) {
      quality = 0;
      view.classList.add("of3d-off");
    }
    /* إعادة الشريحة إلى الاستواء حتى لا تبقى مايلة */
    for (var i = 0; i < slides.length; i++) {
      slides[i].style.setProperty("--of-c", "0");
      slides[i].style.setProperty("--of-rx", "0deg");
      slides[i].style.setProperty("--of-ry", "0deg");
      slides[i].style.setProperty("--of-sheen", "0");
    }
    active = null;
  }

  var mo = null;
  function watch() {
    if (mo || !window.MutationObserver) return;
    mo = new MutationObserver(function () {
      collect();
      if (!view.hidden) { if (!running) start(); }
    });
    mo.observe(view, { childList: true });
  }

  function syncRoute() {
    if (view.hidden || quality === 0) stop(false);
    else start();
  }

  if (window.AtyabRouter && window.AtyabRouter.onChange) window.AtyabRouter.onChange(syncRoute);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop(false);
    else syncRoute();
  });
  window.addEventListener("resize", function () { collect(); }, { passive: true });

  document.addEventListener("DOMContentLoaded", function () { collect(); syncRoute(); });
  collect();
  watch();
  syncRoute();

  window.AtyabOffers3D = {
    DEFAULT: 2,
    start: start,
    pause: function () { stop(false); },
    stop: function () { stop(true); },
    collect: collect,
    setQuality: function (q) {
      quality = clamp(Number(q) || 0, 0, 2);
      if (quality === 0) stop(true);
      else { view.classList.remove("of3d-off"); start(); }
      return quality;
    },
    state: function () {
      var s = active;
      return {
        running: running,
        quality: quality,
        degraded: degraded,
        reduceMotion: REDUCE,
        finePointer: FINE,
        slides: slides.length,
        activeIndex: s ? slides.indexOf(s) : -1,
        tilt: { x: Number(tilt.x.toFixed(2)), y: Number(tilt.y.toFixed(2)) },
        sheen: sheen.on,
        c: slides.map(function (el) { return Number(el.style.getPropertyValue("--of-c") || 0); })
      };
    }
  };
})();
