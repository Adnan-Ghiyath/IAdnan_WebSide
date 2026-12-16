/* ============================================================
   أطياب الجاسم — «النهر» الأزرق في الصفحة الرئيسية (#home)

   خيط ماء يمرّ من أعلى الصفحة إلى أسفلها مارّاً بمنتصف كل قسم موسوم
   بـdata-river="1" (الهيرو · العطور · البخور · الشريط · الآراء)،
   فيبدو واصلاً من منتجٍ إلى منتج. مأخوذ من صفحة الزبون الجاهزة
   (standalone) ومُعاد كتابته مستقلاً هنا كي لا يتشابك مع حزمة المشاهد:

     • الماركب + طبقات SVG الخمس في index.html داخل #homeView.
     • الأنماط في src/home.css (كلها داخل #homeView).
     • هنا الحساب فقط: بناء المسار، عُقد المحطّات، وتقدّم الماء مع التمرير.

   ★ لماذا لا نستخدم مُشغّل النهر داخل حزمة المشهد (scene.bundle.js)؟
   لأنه يبحث عن المحطّات بـ«#main .page:not([hidden]) [data-river]» —
   وصفحاتنا كلها `.view` لا `.page`، فلو استُخدم لأفرغ عُقدنا عند كل
   تغيير مقاس. لذلك معرّفاتنا كلها homeRiver* وذاك يبقى خامداً.

   الإحداثيات: نشير إلى منتصف كل محطّة بـoffsetTop نسبةً إلى #homeView
   (وهو position: relative)، ومسار #homeRiverSvg مرسوم في نفس الصندوق
   بـviewBox="0 0 W H" — فتتوافق المساحتان تماماً في كل مقاس.
   ============================================================ */
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  /** نسبة انحراف المسار عن المركز + حدّه الأقصى (كما في الصفحة الأصلية) */
  var SWAY_RATIO = 0.27;
  var SWAY_MAX = 360;
  /** أقلّ هامش أفقي حتى لا تخرج الضفّة الضبابية عن الحافة */
  var MARGIN_RATIO = 0.06;
  var MARGIN_MIN = 40;
  var SAMPLE_COUNT = 720;
  var REBUILD_DELAY = 140;

  var root = document.getElementById("homeView");
  var wrap = document.getElementById("homeRiver");
  var svg = document.getElementById("homeRiverSvg");
  if (!root || !wrap || !svg) return;

  var part = {
    track: document.getElementById("homeRiverTrack"),
    bank: document.getElementById("homeRiverBank"),
    glow: document.getElementById("homeRiverGlow"),
    fill: document.getElementById("homeRiverFill"),
    edge: document.getElementById("homeRiverEdge"),
    shine: document.getElementById("homeRiverShine"),
    head: document.getElementById("homeRiverHead"),
    clip: document.getElementById("homeRiverClipRect"),
    nodes: document.getElementById("homeRiverNodes")
  };
  if (!part.track || !part.fill || !part.nodes) return;

  var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  var st = {
    W: 0,
    H: 0,
    total: 0,
    stops: [],      // طول المسار عند كل محطّة (والأخير = الطول الكامل)
    table: [],      // عيّنات {x,y,l} على المسار: للإحداثيات ⟷ الطول
    sections: [],   // عناصر [data-river]
    nodes: [],      // { ring, dot, stop, on }
    current: 0,
    target: 0,
    built: false,
    running: false
  };

  var rebuildTimer = null;
  var started = false;

  function $(sel, ctx) { return (ctx || root).querySelector(sel); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /* ------------------------------------------------------------
     1 · بناء المسار: منحنى يمرّ بالنقاط (Catmull-Rom → بيزيه مكعّب)
     ------------------------------------------------------------ */
  function pathFrom(points) {
    var d = ["M " + points[0].x.toFixed(2) + " " + points[0].y.toFixed(2)];
    for (var i = 0; i < points.length - 1; i++) {
      var p0 = points[i - 1] || points[i];
      var p1 = points[i];
      var p2 = points[i + 1];
      var p3 = points[i + 2] || points[i + 1];
      var c1x = p1.x + (p2.x - p0.x) / 6;
      var c1y = p1.y + (p2.y - p0.y) / 6;
      var c2x = p2.x - (p3.x - p1.x) / 6;
      var c2y = p2.y - (p3.y - p1.y) / 6;
      d.push("C " + c1x.toFixed(2) + " " + c1y.toFixed(2) + " " +
        c2x.toFixed(2) + " " + c2y.toFixed(2) + " " +
        p2.x.toFixed(2) + " " + p2.y.toFixed(2));
    }
    return d.join(" ");
  }

  /* ------------------------------------------------------------
     2 · البناء: يقيس المحطّات ويرسم المسار والعُقد
     ------------------------------------------------------------ */
  function build() {
    st.sections = [].slice.call(root.querySelectorAll("[data-river]"));
    st.built = false;

    if (root.hasAttribute("hidden") || !isShown()) {
      part.nodes.innerHTML = "";
      st.stops = [];
      st.table = [];
      st.nodes = [];
      return;
    }

    st.W = wrap.clientWidth || window.innerWidth;
    st.H = wrap.clientHeight;
    if (!st.W || !st.H || !st.sections.length) {
      part.nodes.innerHTML = "";
      st.stops = [];
      st.table = [];
      st.nodes = [];
      return;
    }

    svg.setAttribute("viewBox", "0 0 " + st.W + " " + st.H);

    var cx = st.W / 2;
    var sway = Math.min(st.W * SWAY_RATIO, SWAY_MAX);
    var margin = Math.max(MARGIN_RATIO * st.W, MARGIN_MIN);
    var points = [{ x: cx, y: 0 }];
    var inner = [];

    for (var i = 0; i < st.sections.length; i++) {
      var sec = st.sections[i];
      var y = sec.offsetTop + sec.offsetHeight / 2;
      var side = i % 2 === 0 ? 1 : -1;
      var p = { x: clamp(cx + side * sway, margin, st.W - margin), y: y };
      points.push(p);
      inner.push(p);
    }
    points.push({ x: cx, y: st.H });

    var d = pathFrom(points);
    var keys = ["track", "bank", "fill", "glow", "edge", "shine"];
    for (var k = 0; k < keys.length; k++) part[keys[k]].setAttribute("d", d);

    st.total = part.fill.getTotalLength();

    /* جدول أطوال → إحداثيات: لمعرفة طول المسار عند كل محطّة */
    st.table = [];
    for (var s = 0; s <= SAMPLE_COUNT; s++) {
      var len = (s / SAMPLE_COUNT) * st.total;
      var pt = part.fill.getPointAtLength(len);
      st.table.push({ x: pt.x, y: pt.y, l: len });
    }

    st.stops = [];
    part.nodes.innerHTML = "";
    st.nodes = [];

    for (var n = 0; n < inner.length; n++) {
      var stop = nearestLength(st.table, inner[n]);
      st.stops.push(stop);

      var ring = document.createElementNS(NS, "circle");
      ring.setAttribute("class", "river-node");
      ring.setAttribute("cx", inner[n].x.toFixed(1));
      ring.setAttribute("cy", inner[n].y.toFixed(1));
      ring.setAttribute("r", "10");

      var dot = document.createElementNS(NS, "circle");
      dot.setAttribute("class", "river-node-dot");
      dot.setAttribute("cx", inner[n].x.toFixed(1));
      dot.setAttribute("cy", inner[n].y.toFixed(1));
      dot.setAttribute("r", "3.2");

      part.nodes.appendChild(ring);
      part.nodes.appendChild(dot);
      st.nodes.push({ ring: ring, dot: dot, stop: stop, on: null });
    }
    st.stops.push(st.total);

    part.clip.setAttribute("width", String(st.W));
    part.clip.setAttribute("height", "0");

    st.built = true;
    st.current = Math.max(st.stops[activeIndex()] || 0, viewportStop());
    draw(st.current);
  }

  function nearestLength(table, p) {
    var best = 0;
    var bestDist = Infinity;
    for (var i = 0; i < table.length; i++) {
      var dx = table[i].x - p.x;
      var dy = table[i].y - p.y;
      var dist = dx * dx + dy * dy;
      if (dist < bestDist) { bestDist = dist; best = table[i].l; }
    }
    return best;
  }

  /* ------------------------------------------------------------
     3 · الرسم: مقدار الماء الظاهر + الرأس + إيقاظ العُقد
     ------------------------------------------------------------ */
  function draw(len) {
    if (!st.built) return;
    var L = clamp(len, 0, st.total);
    var dash = L.toFixed(1) + " " + (st.total + 24).toFixed(1);
    part.fill.setAttribute("stroke-dasharray", dash);
    part.glow.setAttribute("stroke-dasharray", dash);
    if (part.edge) part.edge.setAttribute("stroke-dasharray", dash);

    var head = part.fill.getPointAtLength(L);
    part.head.setAttribute("transform", "translate(" + head.x.toFixed(1) + " " + head.y.toFixed(1) + ")");
    part.head.setAttribute("opacity", L > 2 ? "1" : "0");
    /* الوميض الأبيض يظهر خلف الرأس فقط (أي في الماء الذي مرّ) */
    part.clip.setAttribute("height", head.y.toFixed(1));

    for (var i = 0; i < st.nodes.length; i++) {
      var node = st.nodes[i];
      var on = L >= node.stop - 3;
      if (on === node.on) continue;
      node.on = on;
      node.ring.classList.toggle("active", on);
      node.ring.setAttribute("r", on ? "15" : "10");
      node.dot.setAttribute("r", on ? "4.6" : "3.2");
    }
  }

  /* أي محطّة نستهدفها الآن؟ آخر قسم تجاوز منتصف الشاشة،
     أو الأخيرة تماماً إن وصلنا لآخر الصفحة */
  function activeIndex() {
    if (!st.sections.length) return 0;
    var vh = window.innerHeight || 0;
    var y = window.scrollY || window.pageYOffset || 0;
    if (y + vh >= document.documentElement.scrollHeight - 8) return st.stops.length - 1;
    var idx = 0;
    for (var i = 0; i < st.sections.length; i++) {
      if (st.sections[i].getBoundingClientRect().top <= vh * 0.5) idx = i;
    }
    return idx;
  }

  /* طول المسار عند أسفل الشاشة تقريباً: يضمن ألّا تجفّ المياه أمام
     عين الزائر. في الصفحة الأصلية كان كل قسم بطول شاشة كاملة، فكان
     كافياً أن يصل الماء إلى منتصف القسم الحالي. أما أقسامنا فأطول من
     شاشة، ولو اكتفينا بمنتصف القسم لبقي معظم الشاشة يابساً (لا يُرى
     إلا أثر المجرى الباهت). فنأخذ الأبعد بين الاثنين. */
  function viewportStop() {
    if (!st.built || !st.table.length) return 0;
    var vh = window.innerHeight || 0;
    var sy = window.scrollY || window.pageYOffset || 0;
    var top = root.getBoundingClientRect().top + sy;
    var wantY = sy + vh * 0.97 - top;
    if (wantY <= 0) return 0;
    if (wantY >= st.H) return st.total;
    /* البحث الثنائي: y تتزايد دوماً على طول المسار */
    var lo = 0;
    var hi = st.table.length - 1;
    while (lo < hi) {
      var mid = (lo + hi) >> 1;
      if (st.table[mid].y < wantY) lo = mid + 1;
      else hi = mid;
    }
    return st.table[lo].l;
  }

  function step() {
    if (!st.built) return;
    /* التخطيط قد يتغيّر بعد وصول الصور/المشاهد (ارتفاع الصفحة) —
       نعيد البناء فوراً بدل انتظار حدث المقاس */
    if (Math.abs(wrap.clientHeight - st.H) > 1) { schedule(); return; }
    var secStop = st.stops[Math.min(activeIndex(), st.stops.length - 1)] || 0;
    st.target = Math.max(secStop, viewportStop());
    var diff = st.target - st.current;
    if (reduceMotion || Math.abs(diff) < 0.7) st.current = st.target;
    else st.current += diff * 0.08;
    draw(st.current);
  }

  function loop() {
    if (!st.running) return;
    window.requestAnimationFrame(loop);
    step();
  }

  /* ------------------------------------------------------------
     4 · الظهور والتمرير والمقاسات
     ------------------------------------------------------------ */
  function isShown() {
    return !root.hasAttribute("hidden") && root.offsetParent !== null;
  }

  function schedule() {
    /* ★ لا نُعيد ضبط المؤقّت إن كان معلّقاً: step() تُنادي schedule() في كل إطار
       عند تغيّر المقاس، فلو أعدنا الضبط لَما انطلق المؤقّت أبداً (تجفّ المياه). */
    if (rebuildTimer) return;
    rebuildTimer = window.setTimeout(function () {
      rebuildTimer = null;
      /* ★ سباق الإقلاع/إعادة الرسم: قد يُنادى activate ونحن في لحظة يكون
         فيها #homeView مخفياً (قبل أن يُظهره الموجّه) فيتوقف الماء نهائياً.
         هنا نُعيد التفعيل قبل البناء حتى لا تموت الحلقة أبداً. */
      if (!st.running) {
        activate();
        if (!st.running) return;
      }
      var keep = st.current;
      var limit = st.target || st.total;
      build();
      if (st.built) {
        st.current = clamp(keep, 0, limit);
        draw(st.current);
      }
    }, REBUILD_DELAY);
  }

  function activate() {
    var onHome = window.AtyabRouter ? window.AtyabRouter.isHome() : !root.hasAttribute("hidden");
    if (!onHome || !isShown()) {
      st.running = false;
      return;
    }
    if (!st.running) {
      st.running = true;
      window.requestAnimationFrame(loop);
    }
    schedule();
  }

  function start() {
    if (started) return;
    started = true;

    window.addEventListener("resize", schedule);
    window.addEventListener("orientationchange", function () { window.setTimeout(schedule, 260); });
    window.addEventListener("load", schedule);
    /* احتياط لو تعطّل rAF في بيئة المعاينة: نخطو خطوة عند كل تمرير */
    window.addEventListener("scroll", function () { if (st.running) step(); }, { passive: true });
    /* المحتوى الكسول (المشاهد/الصور) قد يغيّر ارتفاع الصفحة */
    if ("ResizeObserver" in window) {
      try { new ResizeObserver(schedule).observe(wrap); } catch (e) {}
    }
    document.addEventListener("atyab:route", function () {
      activate();
      window.setTimeout(schedule, 320);
    });
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) { activate(); schedule(); }
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(schedule).catch(function () {});
    }
    if (window.AtyabRouter && window.AtyabRouter.onChange) {
      window.AtyabRouter.onChange(function () { activate(); });
    }
    activate();
    /* مهلة احتياطية: بعد استقرار التخطيط ووصول المشاهد */
    window.setTimeout(schedule, 700);
    window.setTimeout(schedule, 1800);
    window.setTimeout(schedule, 3200);
  }

  /* مقبض تشخيصي بسيط (على غرار AtyabRouter) — لفحص حالة النهر من الكونسول */
  window.AtyabRiver = { build: build, schedule: schedule, activate: activate, draw: draw, viewportStop: viewportStop, state: st };

  start();
})();
