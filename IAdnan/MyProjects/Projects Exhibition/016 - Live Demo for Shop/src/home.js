/* ============================================================
   أطياب الجاسم — منطق الصفحة الرئيسية (#home)

   الصفحة الرئيسية منقولة من الصفحة الجاهزة للزبون (standalone):
   هيكلها في index.html داخل <section id="homeView">، وأنماطها في
   src/home.css (كلها مقصورة داخل #homeView)، ومشاهدها الثلاثية
   الأبعاد في حزم كبيرة نُحمّلها عند الحاجة فقط:

     src/home/scene-data.js       بيانات مشهد العطور (نصوص/صور)
     src/home/scene.bundle.js     مشهد العطور (three.js) + الشريط
                                  المتحرّك + الآراء + كلمات الهيرو
     src/home/mabkhara-config.js  إعدادات مشهد المبخرة
     src/home/mabkhara.bundle.js  مشهد المبخرة (three.js + GLB مُدمج)

   لماذا التحميل الكسول؟
   حجم الحزم ≈ 6 ميجابايت، فلا معنى لتحميلها لمن يفتح العطور أو البحث.
   • حزم الصفحة الرئيسية (≈2.9م.ب) تُحمَّل عند أول دخول لمسار #home، لكن
     بعد أول رسم فعلي (afterFirstPaint) حتى لا تزاحم الهيرو على المعالج،
     والثلاثة تُنزَّل بالتوازي وتُنفَّذ بالترتيب (async=false).
   • مشهد المبخرة (≈3.3م.ب) لا يُحمَّل إلّا إذا اقترب قسمه من الشاشة، أو بعد
     تفاعل حقيقي من العميل (تمرير/لمس/ضغط) ثم مهلة 6 ثوانٍ — بلا تفاعل:
     لا يُحمَّل أبداً (صفر بايت).

   ملاحظات ربط مهمّة:
   • الحزم لا تُنادي #themeToggle ولا #navToggle ولا #newsletterForm
     ولا موجّهها الداخلي (عُدِّلت في scene.bundle.js) حتى لا تتكرّر
     مع src/site.js و src/router.js — التكرار يجعل الأزرار بلا أثر.
   • src/router.js يملك المسار: نستمع إلى AtyabRouter.onChange فقط.
   • الحزم تُصدر حدث document "atyab:route" وتستمع إليه هي لتُشغّل/تُوقف
     المشاهد — لذلك نُطلقه عند ظهور الصفحة الرئيسية.
   ============================================================ */
(function () {
  "use strict";

  var HOME_TITLE = "أطياب الجاسم — العطور والبخور";

  /* حالة تحميل الحزم: idle → base → ready (أو failed لمرة واحدة) */
  var state = "idle";
  var mabkharaState = "idle";
  var mabkharaTimer = null;
  var mabkharaArmed = false;
  var mabkharaWatch = false;

  /* يُنفّذ الدالة بعد أول رسم فعلي للصفحة (وبعد جاهزية الخطوط إن كانت
     سريعة) — حتى يرسم الهيرو بالنصّ والصور أولاً، ثم تأتي حزم الـ3D
     الثقيلة (~٢.٩م.ب) فلا تزاحم أول رسم على المعالج. سقف ١.٥ ثانية. */
  function afterFirstPaint(fn) {
    var ran = false, cap = null;
    function run() {
      if (ran) return;
      ran = true;
      if (cap) { clearTimeout(cap); cap = null; }
      fn();
    }
    try {
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
            document.fonts.ready.then(function () { setTimeout(run, 0); });
          } else {
            setTimeout(run, 0);
          }
        });
      });
    } catch (e) { setTimeout(run, 0); }
    cap = setTimeout(run, 1500);
  }

  function loadScript(src, isModule) {
    return new Promise(function (resolve) {
      var el = document.createElement("script");
      if (isModule) el.type = "module";
      else el.async = false;
      el.src = src;
      el.onload = function () { resolve(true); };
      el.onerror = function () {
        console.warn("[home] تعذّر تحميل " + src);
        resolve(false);
      };
      document.body.appendChild(el);
    });
  }

  /* ------------------------------------------------------------
     كشف العناصر (بديل آمن عن IntersectionObserver)
     ------------------------------------------------------------ */
  function inViewport(el) {
    if (!el) return false;
    var r = el.getBoundingClientRect();
    var h = window.innerHeight || document.documentElement.clientHeight || 800;
    return r.height > 0 && r.top < h * 0.92 && r.bottom > 0;
  }

  /* احتياط لقسم «الظهور التدريجي» (.reveal): الحزمة تُضيف الفئة .in
     عند التمرير، وهذا ضمان إضافي في اللحظة التي تُعرض فيها الصفحة
     الرئيسية (خصوصاً بعد تبديل المسار من صفحة أخرى). */
  function revealFallback() {
    var root = document.getElementById("homeView");
    if (!root) return;
    var list = root.querySelectorAll(".reveal");
    for (var i = 0; i < list.length; i++) {
      if (!list[i].classList.contains("in") && inViewport(list[i])) list[i].classList.add("in");
    }
  }

  /* إخبار حزم المشاهد بأن المسار تغيّر: تعيد قياس المشاهد وتُشغّلها */
  function wakeStages() {
    try { document.dispatchEvent(new CustomEvent("atyab:route", { detail: { route: "home" } })); } catch (e) {}
    try { window.dispatchEvent(new Event("resize")); } catch (e) {}
  }

  function onHomeShown() {
    maybeLoadMabkhara();
    wakeStages();
    revealFallback();
    wireStageLinks();
    setTimeout(revealFallback, 400);
    setTimeout(revealFallback, 1100);
    setTimeout(wakeStages, 700);
  }

  /* ------------------------------------------------------------
     تحميل الحزم: البيانات + إعدادات المبخرة أولاً (معاً)، ثم
     مشهد العطور (ثم مشهد المبخرة عند اقتراب قسمه).
     ------------------------------------------------------------ */
  function loadHome() {
    if (state === "loading" || state === "ready") return;
    state = "loading";
    /* src/site.js ربط زر الوضع الليلي/النهاري مسبقاً */
    window.__atyabThemeWired = true;

    /* ننتظر أول رسم ثم نُحمّل الحزم (لا تزاحم أول رسم على المعالج).
       الثلاثة تُدرَج معاً: المتصفح يُنزّلها بالتوازي لكن ينفّذها بالترتيب
       (async=false) — فلا ننتظر انتهاء تنزيل الأول لنبدأ الثاني. */
    afterFirstPaint(function () {
      Promise.all([
        loadScript("src/home/scene-data.js"),
        loadScript("src/home/mabkhara-config.js"),
        loadScript("src/home/scene.bundle.js")
      ]).then(function () {
        state = "ready";
        onHomeShown();
      }).catch(function (e) {
        state = "failed";
        console.error("[home] فشل تحميل حزم المشهد", e);
      });
    });
  }

  function loadMabkhara() {
    if (mabkharaState === "loading" || mabkharaState === "ready") return;
    mabkharaState = "loading";
    if (mabkharaTimer) { clearTimeout(mabkharaTimer); mabkharaTimer = null; }
    loadScript("src/home/mabkhara.bundle.js", true).then(function () {
      mabkharaState = "ready";
      setTimeout(wakeStages, 300);
    });
  }

  /* مشهد المبخرة ثقيل (نموذج GLB مُدمج ≈ ٢.٤م.ب + three.js ≈ ٣.٣م.ب إجمالاً)
     — لا نُحمّله إلّا إذا اقترب قسمه فعلاً من الشاشة، أو بعد تفاعل حقيقي من
     العميل (تمرير/لمس/ضغط) مع مهلة أمان. بدون تفاعل: لا يُحمَّل أبداً،
     فيوفّر ٣.٣م.ب على من يقرأ الهيرو ويمضي. */
  function maybeLoadMabkhara() {
    if (mabkharaState !== "idle" || mabkharaWatch) return;
    mabkharaWatch = true;
    var el = document.getElementById("homeIncense");
    if (!el) { loadMabkhara(); return; }
    if (!("IntersectionObserver" in window)) { loadMabkhara(); return; }
    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) { io.disconnect(); loadMabkhara(); return; }
      }
    }, { rootMargin: "900px 0px" });
    io.observe(el);
    /* احتياط 1: بعد أول تمرير حقيقي (لو كان القسم قريباً أصلاً) */
    function onScroll() {
      var r = el.getBoundingClientRect();
      if (r.top < (window.innerHeight || 800) + 900) {
        window.removeEventListener("scroll", onScroll);
        loadMabkhara();
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    /* احتياط 2: مهلة أمان — لكن مشروطة بأول تفاعل من العميل */
    function arm() {
      if (mabkharaArmed) return;
      mabkharaArmed = true;
      if (mabkharaTimer) clearTimeout(mabkharaTimer);
      mabkharaTimer = setTimeout(loadMabkhara, 6000);
    }
    ["scroll", "wheel", "touchstart", "pointerdown", "keydown"].forEach(function (ev) {
      window.addEventListener(ev, arm, { passive: true, once: true });
    });
  }

  /* ------------------------------------------------------------
     المشهد ثلاثي الأبعاد = زرّ تنقّل أيضاً:
     نقرة واحدة (بلا سحب) على مشهد العطور تفتح صفحة العطور،
     وعلى المبخرة تفتح صفحة البخور. أمّا السحب/القرص فلا ينقل
     أبداً لأن الحزم تستخدمهما للتدوير والتقريب، ولذلك نسجّل
     موضع الضغط وحركته ونقارنها عند الإفلات.
     ------------------------------------------------------------ */
  var ARROW_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>';

  function wireStageNav(selector, label, open) {
    var el = document.querySelector(selector);
    if (!el || el.dataset.stageNav) return;
    el.dataset.stageNav = "1";
    el.setAttribute("role", "link");
    el.setAttribute("tabindex", "0");
    el.setAttribute("title", label);
    el.setAttribute("aria-label", label);

    var chip = document.createElement("span");
    chip.className = "scene-nav-hint";
    chip.innerHTML = ARROW_ICON + label;
    el.appendChild(chip);

    var down = null;
    var active = 0;
    var multi = false;
    function reset() { active = 0; multi = false; down = null; }

    el.addEventListener("pointerdown", function (e) {
      active += 1;
      if (active > 1) multi = true;
      if (active === 1) down = { x: e.clientX, y: e.clientY, t: Date.now(), id: e.pointerId, target: e.target };
    });
    el.addEventListener("pointerup", function (e) {
      active = Math.max(0, active - 1);
      if (active > 0) return;
      var start = down;
      var wasMulti = multi;
      reset();
      if (!start || wasMulti || start.id !== e.pointerId) return;
      if (Math.abs(e.clientX - start.x) > 8 || Math.abs(e.clientY - start.y) > 8) return;
      if (Date.now() - start.t > 700) return;
      if (start.target && start.target.closest && start.target.closest("button, a, input, select, label")) return;
      open();
    });
    el.addEventListener("pointercancel", reset);
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") { e.preventDefault(); open(); }
    });
  }

  function wireStageLinks() {
    wireStageNav("#homePerfumes .showcase-media", "اضغط لعرض كل العطور", function () {
      if (window.AtyabRouter) window.AtyabRouter.showListing("perfumes");
    });
    wireStageNav("#homeIncense .showcase-media", "اضغط لعرض كل البخور", function () {
      if (window.AtyabRouter) window.AtyabRouter.showIncense();
    });
  }

  /* ------------------------------------------------------------
     الربط مع الموجّه + البداية
     ------------------------------------------------------------ */
  function wire() {
    if (!window.AtyabRouter) return false;
    window.AtyabRouter.onChange(function (route) {
      if (route.name === "home") {
        document.title = HOME_TITLE;
        loadHome();
        onHomeShown();
      }
    });
    window.addEventListener("scroll", revealFallback, { passive: true });
    wireStageLinks();
    if (window.AtyabRouter.current().name === "home") {
      document.title = HOME_TITLE;
      loadHome();
    }
    return true;
  }

  if (!wire()) {
    /* src/router.js يُحمَّل قبل هذا الملف، وهذا مسار أمان فقط */
    var tries = 0;
    var id = window.setInterval(function () {
      tries += 1;
      if (wire() || tries > 100) window.clearInterval(id);
    }, 20);
  }
})();
