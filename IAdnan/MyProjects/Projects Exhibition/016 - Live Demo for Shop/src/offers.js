/* ============================================================
   أطياب الجاسم — صفحة العروض (#offers)

   فكرة الصفحة: كل عرض يأخذ الشاشة كاملة (Viewport)، والعميل يمرّ من عرض
   إلى عرض بالتمرير. والتصميم هادئ ومضبوط: ثلاث «أسطح» فقط في كل شاشة،
   والباقي نصّ صافٍ بلا صناديق داخل صناديق ولا زخارف مزدحمة.

   داخل الشاشة الواحدة:
     · العمود الأول (يمين في RTL): اسم المنتج ونوعه، ثم اسم العرض كبيراً،
       ثم المناسبة وتاريخها، ثم سطر وصف واحد، ثم ٣ مزايا كسطور بعلامة
       صحّ بلون العرض، ثم السطر الرئيسي للسعر (الرقم الكبير + ر.س + السعر
       القديم مشطوباً) وسطر تحته (شارة الخصم + مقدار التوفير)، ثم زرّ ذهبي
       «أضف للسلة» ورابط «التفاصيل»، وأخيراً سطر صغير: الكمية المتاحة
       والكود مع زرّ نسخ.
     · العمود الثاني: شريط العدّاد التنازلي (سطر العنوان + الوحدات الكبيرة
       + خطّ رقيق لنسبة ما مضى من الوقت)، وتحته إطار صورة واحدة نظيفة
       (بحواف رقيقة وحركة تقريب بطيئة). لا شيء آخر.

   الأسطح المرئية في العرض الواحد = الشريط + الإطار + الزرّ الذهبي (وشرارتان
   صغيرتان للسعر)، وكل ما حولها فراغ وتنفّس. كل العرض له لونان (--of-a /
   --of-b) تُشتقّ منهما بقية الألوان، فتبدو الشاشات متمايزة لا نسخة مكرّرة.
   (حقل motif في src/data.js موجود لكنه غير مستخدم حالياً بعد إزالة الزخارف.)

   المصادر:
     البيانات : window.ATYAB_OFFERS في src/data.js (أضف/احذف عرضاً من هناك)
     الأنماط  : src/offers.css (كل القواعد محصورة بـ#offersView)
     السعر    : مصدر واحد — Atyab.money (تحويل العملة من الملف الشخصي)

   ★ العدّاد التنازلي (deadlineOf):
       1) إن كانت المناسبة القادمة (countdown.month/day) خلال ٤٥ يوماً أو
          أقل → ينتهي العرض بنهاية نافذتها (موعد حقيقي: مثل نهاية يوم
          اليوم الوطني)، والبداية قبلها بـleadDays.
       2) وإلا → عدّاد متجدّد محفوظ في localStorage ("atyab-offer-deadlines")
          مدته countdown.hours، حتى لا تظهر صفحة بلا وقت في أي يوم من السنة.
     الموعد يُحسب مرة واحدة ويُخزَّن في الذاكرة (deadlineCache)، فترى العربة
     نفس السعر الذي تراه الصفحة.

   ★ سعر العرض في العربة: يُعرّف الملف الدالة window.ATYAB_offerPrice(id)
     التي تقرأها src/site.js (Atyab.cart.unitPrice) و src/cart.js، فيُحاسب
     العميل بسعر العرض لا بسعر المتجر — ما دام العرض سارياً.

   ★ هذه الصفحة بلا شريط تصنيفات وبلا قسم تقييمات (المسار "offers" مصنّف
     صفحة في src/router.js)، وتُبنى مرة واحدة ثم تُحدَّث واجهتها.

   window.AtyabOffers = { build, refresh, sync, scrollTo, deadlineOf,
                          offerPrice, priceOf, state, offers }
   ============================================================ */
(function () {
  "use strict";

  var view = document.getElementById("offersView");
  if (!view) return;

  var OFFERS = (window.ATYAB_OFFERS || []).slice();
  var STORE_KEY = "atyab-offer-deadlines";
  var MAX_AHEAD_MS = 45 * 86400e3;   /* أبعد مناسبة تُقبل موعداً حقيقياً */
  var MIN_AHEAD_MS = 2 * 3600e3;     /* أقل من ساعتين = منتهية */
  var TICK_MS = 1000;

  var built = false;
  var slides = [];                  /* [{ offer, el, refs… }] */
  var deadlineCache = {};           /* key → { key, start, end, mode } */
  var activeIndex = -1;
  var ticker = null;
  var syncTimer = null;
  var rafPending = false;
  var renderSignature = "";         /* لغة + عملة: إعادة البناء عند تغيّرهما */

  var reduceMotion = false;
  try {
    reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  } catch (e) { reduceMotion = false; }

  /* ------------------------------------------------------------ */
  /* أدوات                                                         */
  /* ------------------------------------------------------------ */
  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function isEn() {
    return !!(window.AtyabI18n && window.AtyabI18n.isEn && window.AtyabI18n.isEn());
  }

  /* نص ثنائي اللغة: {ar, en} أو نص جاهز */
  function T(value) {
    if (value == null) return "";
    if (typeof value === "string") return value;
    if (isEn() && value.en) return value.en;
    return value.ar != null ? value.ar : (value.en || "");
  }

  function money(sar) { return window.Atyab.money.format(sar); }
  function moneyHtml(sar) { return window.Atyab.money.html(sar); }

  function groupNum(str) {
    return String(str).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  /* قيمة السعر بالعملة الحالية، بلا رمز (نحتاجها للعدّ التصاعدي) */
  function valueOf(sar) {
    var meta = window.Atyab.money.meta ? window.Atyab.money.meta() : { rate: 1, decimals: 0 };
    var dec = meta.decimals ? meta.decimals : 0;
    return { num: (Number(sar) || 0) * (meta.rate || 1), dec: dec, text: groupNum(((Number(sar) || 0) * (meta.rate || 1)).toFixed(dec)) };
  }

  function productOf(offer) {
    return window.ATYAB_byId ? window.ATYAB_byId(offer.productId) : null;
  }

  /* نوع المنتج كما يسمّيه الكتالوج (عطر / بخور) */
  function kindNoun(p) {
    try {
      if (window.ATYAB_catalogOf) {
        var cat = window.ATYAB_catalogOf(p.id);
        if (cat && cat.noun) return cat.noun;
      }
    } catch (e) { /* نكمل بالبديل */ }
    return p.kind === "perfume" ? "عطر" : "بخور";
  }

  function currencyKey() {
    return (window.Atyab && window.Atyab.money ? window.Atyab.money.code() : "SAR") + "|" +
      (window.Atyab && window.Atyab.money ? window.Atyab.money.symbol() : "");
  }

  function langKey() { return isEn() ? "en" : "ar"; }

  /* ------------------------------------------------------------ */
  /* العدّاد التنازلي: موعد نهاية العرض                            */
  /* ------------------------------------------------------------ */
  function loadStore() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      var obj = raw ? JSON.parse(raw) : null;
      return obj && typeof obj === "object" ? obj : {};
    } catch (e) { return {}; }
  }

  function saveStore(obj) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(obj)); } catch (e) { /* متصفح بلا تخزين */ }
  }

  function endOfDay(ms) {
    var d = new Date(ms);
    d.setHours(23, 59, 59, 0);
    return d.getTime();
  }

  /* موعد نهاية العرض: مناسبة حقيقية إن كانت قريبة، وإلا عدّاد متجدّد */
  function deadlineOf(offer) {
    if (deadlineCache[offer.key]) return deadlineCache[offer.key];

    var now = Date.now();
    var c = offer.countdown || {};
    var rec = null;

    if (c.month && c.day) {
      var year = new Date(now).getFullYear();
      for (var k = 0; k < 2 && !rec; k++) {
        var base = new Date(year + k, c.month - 1, c.day, 0, 0, 0, 0).getTime();
        var end = endOfDay(base + (Number(c.windowDays) || 0) * 86400e3);
        var ahead = end - now;
        if (ahead > MAX_AHEAD_MS) break;                 /* أبعد من الحد: لا داعي للسنة القادمة */
        if (ahead > MIN_AHEAD_MS) {
          rec = {
            key: offer.key,
            start: base - (Number(c.leadDays) || 0) * 86400e3,
            end: end,
            mode: "occasion",
            year: year + k
          };
        }
      }
    }

    if (!rec) {
      var store = loadStore();
      var hours = Number(c.hours) > 0 ? Number(c.hours) : 72;
      var saved = Number(store[offer.key]) || 0;
      var endMs = saved > now + MIN_AHEAD_MS ? saved : now + hours * 3600e3;
      if (endMs !== saved) { store[offer.key] = endMs; saveStore(store); }
      rec = { key: offer.key, start: endMs - hours * 3600e3, end: endMs, mode: "rolling" };
    }

    deadlineCache[offer.key] = rec;
    return rec;
  }

  function isLive(offer) { return deadlineOf(offer).end > Date.now(); }

  /* سعر العرض الساري — تقرأه العربة (Atyab.cart.unitPrice) */
  function offerPrice(id) {
    var offer = window.ATYAB_offerById ? window.ATYAB_offerById(id) : null;
    if (!offer) return null;
    if (!isLive(offer)) return null;
    var price = Number(offer.price);
    return price > 0 ? price : null;
  }
  window.ATYAB_offerPrice = offerPrice;

  /* ------------------------------------------------------------ */
  /* نصوص العدّاد (جمع عربي صحيح)                                  */
  /* ------------------------------------------------------------ */
  var UNIT_NAMES = {
    d: {
      ar: { one: "يوم", two: "يوم", few: "أيام", many: "يوماً" },
      en: { one: "day", two: "days", few: "days", many: "days" }
    },
    h: {
      ar: { one: "ساعة", two: "ساعة", few: "ساعات", many: "ساعة" },
      en: { one: "hour", two: "hours", few: "hours", many: "hours" }
    },
    m: {
      ar: { one: "دقيقة", two: "دقيقة", few: "دقائق", many: "دقيقة" },
      en: { one: "minute", two: "minutes", few: "minutes", many: "minutes" }
    },
    s: {
      ar: { one: "ثانية", two: "ثانية", few: "ثوانٍ", many: "ثانية" },
      en: { one: "second", two: "seconds", few: "seconds", many: "seconds" }
    }
  };

  function unitName(kind, n) {
    var forms = UNIT_NAMES[kind][isEn() ? "en" : "ar"];
    if (n === 1) return forms.one;
    if (n === 2) return forms.two;
    if (n >= 3 && n <= 10) return forms.few;
    return forms.many;
  }

  function pad2(n) { return (n < 10 ? "0" : "") + n; }

  function partsOf(rem) {
    rem = Math.max(0, rem);
    var total = Math.floor(rem / 1000);
    return {
      d: Math.floor(total / 86400),
      h: Math.floor(total / 3600) % 24,
      m: Math.floor(total / 60) % 60,
      s: total % 60
    };
  }

  /* ------------------------------------------------------------ */
  /* ‎#157347 → "21,115,71" — نُمرّر لون كل عرض بصيغتين حتى نستطيع استخدامه
     في rgba() ونحصل على تعتيم/إضاءة متناسقة (color-mix غير مدعوم في كل مكان) */
  function rgbOf(hex) {
    var h = String(hex || "").replace("#", "");
    if (h.length === 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
    if (h.length !== 6 || /[^0-9a-fA-F]/.test(h)) return "21,115,71";
    return parseInt(h.slice(0, 2), 16) + "," + parseInt(h.slice(2, 4), 16) + "," + parseInt(h.slice(4, 6), 16);
  }

  /* ------------------------------------------------------------ */
  /* أيقونات                                                       */
  /* ------------------------------------------------------------ */
  var SVG = {
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.6"/><path d="M12 7.4V12l3 2"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.4 4.4 4.2L19 6.6"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2.2l2 11.2a2 2 0 0 0 2 1.6h8.1a2 2 0 0 0 2-1.6L21 8H6"/><circle cx="10" cy="20" r="1.4"/><circle cx="17.6" cy="20" r="1.4"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14"/><path d="m5 12 7 7 7-7"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.4"/><path d="M15 5.4A2.4 2.4 0 0 0 12.6 3H5.4A2.4 2.4 0 0 0 3 5.4v7.2A2.4 2.4 0 0 0 5.4 15"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.6l1.7 5.1 5.1 1.7-5.1 1.7L12 16.2l-1.7-5.1L5.2 9.4l5.1-1.7z"/></svg>'
  };

  /* ------------------------------------------------------------ */
  /* بناء شاشة عرض واحدة                                           */
  /* ------------------------------------------------------------ */
  function slideHtml(offer, index) {
    var p = productOf(offer);
    if (!p) return "";
    var old = Number(p.oldPrice) || Number(p.price);
    var price = Number(offer.price);
    var pct = old > price ? Math.round((old - price) / old * 100) : 0;
    var save = Math.max(0, old - price);
    var value = valueOf(price);
    var en = isEn();

    var perks = (offer.perks || []).map(function (perk) {
      return '<li>' + SVG.check + '<span>' + esc(T(perk)) + '</span></li>';
    }).join("");

    return '' +
      '<article class="of-slide" data-key="' + esc(offer.key) + '" data-index="' + index + '"' +
      ' style="--of-a:' + esc(offer.accent || "#157347") + ';--of-a-rgb:' + rgbOf(offer.accent) +
      ';--of-b:' + esc(offer.accent2 || "#e6c470") + ';--of-b-rgb:' + rgbOf(offer.accent2) + '">' +

        '<span class="of-glow" aria-hidden="true"></span>' +

        '<div class="of-inner">' +

          /* ---------- يمين الصفحة: الاسم والمناسبة والتفاصيل ---------- */
          '<div class="of-copy">' +

            '<div class="of-head">' +
              '<div class="of-headings">' +
                '<p class="of-kicker">' + esc(p.name) + (en ? "" : ' · ' + esc(kindNoun(p))) + '</p>' +
                '<h2 class="of-title">' + esc(T(offer.name)) + '</h2>' +
                '<p class="of-occasion">' +
                  '<span class="of-occasion-name">' + esc(T(offer.occasion)) + '</span>' +
                  '<span class="of-sep">·</span>' +
                  '<span class="of-occasion-date">' + esc(T(offer.dateLabel)) + '</span>' +
                '</p>' +
              '</div>' +
            '</div>' +

            '<p class="of-tagline">' + esc(T(offer.tagline)) + '</p>' +
            '<p class="of-story">' + esc(T(offer.story)) + '</p>' +

            '<ul class="of-perks">' + perks + '</ul>' +

            '<div class="of-price">' +
              '<span class="of-price-main">' +
                '<b class="of-num" data-value="' + price + '">' + value.text + '</b>' +
                '<small class="of-cur">' + esc(window.Atyab.money.symbol()) + '</small>' +
                '<s class="of-was">' + money(old) + '</s>' +
              '</span>' +
              '<span class="of-price-meta">' +
                (pct > 0 ? '<span class="of-off">' + (en ? pct + "% off" : "خصم " + pct + "%") + '</span>' : '') +
                (save > 0 ? '<span class="of-save">' + (en ? "Save " : "توفير ") + money(save) + '</span>' : '') +
              '</span>' +
            '</div>' +

            '<div class="of-actions">' +
              '<button class="of-add" type="button" data-cart="' + p.id + '">' +
                SVG.cart + '<span>' + (en ? "Add to cart" : "أضف للسلة") + '</span>' +
                '<span class="of-shine" aria-hidden="true"></span>' +
              '</button>' +
              '<a class="of-more" href="#product/' + p.id + '">' +
                '<span>' + (en ? "Product details" : "تفاصيل المنتج") + '</span>' + SVG.arrow +
              '</a>' +
            '</div>' +

            '<p class="of-foot">' +
              '<span class="of-stock"><b>' + Number(offer.stockLeft || 0) + '</b> ' +
                (en ? "left at this price" : "قطعة فقط بهذا السعر") + '</span>' +
              '<span class="of-sep">·</span>' +
              '<span class="of-code">' + (en ? "Code" : "الكود") + ' <b>' + esc(offer.code) + '</b></span>' +
              '<button class="of-copybtn" type="button" data-copy="' + esc(offer.code) + '">' + SVG.copy +
                '<span>' + (en ? "Copy" : "نسخ") + '</span></button>' +
            '</p>' +

          '</div>' +

          /* ---------- يسار الصفحة: العدّاد فوق صورة المنتج ---------- */
          '<div class="of-media">' +
            '<div class="of-stage">' +

              '<div class="of-cd" data-cd>' +
                '<span class="of-cd-head">' + SVG.clock +
                  '<span>' + (en ? "Offer ends in" : "ينتهي العرض خلال") + '</span>' +
                '</span>' +
                '<div class="of-cd-units" data-units></div>' +
                '<span class="of-cd-bar" aria-hidden="true"><i data-cd-bar></i></span>' +
              '</div>' +

              '<figure class="of-frame">' +
                '<img src="' + esc(p.image) + '" alt="' + esc(p.name) + '"' +
                  (p.placeholder ? ' data-fallback="' + esc(p.placeholder) + '"' : '') + ' decoding="async">' +
              '</figure>' +

            '</div>' +
          '</div>' +

        '</div>' +
      '</article>';
  }

  /* ------------------------------------------------------------ */
  /* بناء الصفحة                                                   */
  /* ------------------------------------------------------------ */
  function ensureRail() {
    var rail = view.querySelector(".of-rail");
    if (rail) return rail;
    rail = document.createElement("nav");
    rail.className = "of-rail";
    rail.setAttribute("aria-label", isEn() ? "Offers navigation" : "التنقّل بين العروض");
    view.appendChild(rail);
    rail.addEventListener("click", function (e) {
      var dot = e.target && e.target.closest ? e.target.closest("[data-goto]") : null;
      if (!dot) return;
      scrollTo(Number(dot.getAttribute("data-goto")));
    });
    return rail;
  }

  function build() {
    var list = view.querySelector(".of-list");
    if (!list) {
      list = document.createElement("div");
      list.className = "of-list";
      view.insertBefore(list, view.firstChild);
    }

    list.innerHTML = OFFERS.map(slideHtml).join("");
    slides = Array.prototype.slice.call(list.querySelectorAll(".of-slide")).map(function (el) {
      return {
        el: el,
        offer: OFFERS[Number(el.getAttribute("data-index"))],
        revealed: false,
        counted: false
      };
    });

    /* شريط التنقّل الجانبي: مسار تقدّم + نقطة لكل عرض (يقود إليها بالضغط) */
    var rail = ensureRail();
    rail.innerHTML = '<span class="of-rail-track" aria-hidden="true"><i data-progress></i></span>' +
      OFFERS.map(function (offer, i) {
        return '<button class="of-dot" type="button" data-goto="' + i + '" aria-label="' +
          esc(T(offer.name)) + '"><i></i><span>' + esc(T(offer.name)) + '</span></button>';
      }).join("") +
      '<span class="of-rail-count" data-rail-count aria-hidden="true"></span>';

    built = true;
    renderSignature = langKey() + "@" + currencyKey();
    bindOnce();
    applyImages();
    sync();
    updateCountdowns();
  }

  /* صورة بديلة إن لم توجد صورة المنتج */
  function applyImages() {
    Array.prototype.slice.call(view.querySelectorAll(".of-frame img")).forEach(function (img) {
      if (img.dataset.fallbackWired) return;
      img.dataset.fallbackWired = "1";
      img.addEventListener("error", function () {
        var fb = img.getAttribute("data-fallback");
        if (fb && img.src.indexOf(fb) === -1) img.src = fb;
      });
    });
  }

  /* ------------------------------------------------------------ */
  /* التحديث عند التمرير: الإظهار + الشاشة النشطة + التقدّم        */
  /* ------------------------------------------------------------ */
  function headerHeight() {
    var v = 0;
    try {
      v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h"));
    } catch (e) { v = 0; }
    return isFinite(v) && v > 0 ? v : 70;
  }

  function sync() {
    if (!built || view.hidden) return;
    var vh = window.innerHeight || 800;
    var head = headerHeight();
    var current = -1;
    var best = -Infinity;

    for (var i = 0; i < slides.length; i++) {
      var s = slides[i];
      var r = s.el.getBoundingClientRect();
      var visible = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, head));
      var ratio = r.height > 0 ? visible / Math.min(r.height, vh - head) : 0;
      /* نُظهر الشاشة عندما يظهر ثلثها الأول — فتبدأ الحركة قبل أن تكتمل */
      if (ratio > 0.28 && !s.revealed) revealSlide(s);
      /* الأنشط: أكبر مساحة ظاهرة */
      if (visible > best) { best = visible; current = i; }
    }

    if (current !== activeIndex) {
      activeIndex = current;
      if (current >= 0 && slides[current] && !slides[current].counted) countUp(slides[current]);
      updateRail();
    }

    updateProgress();
  }

  function revealSlide(slide) {
    slide.revealed = true;
    slide.el.classList.add("is-live");
  }

  function updateRail() {
    var rail = view.querySelector(".of-rail");
    if (!rail) return;
    Array.prototype.slice.call(rail.querySelectorAll(".of-dot")).forEach(function (dot, i) {
      dot.classList.toggle("is-active", i === activeIndex);
      dot.setAttribute("aria-current", i === activeIndex ? "true" : "false");
    });
    var count = rail.querySelector("[data-rail-count]");
    if (count) count.textContent = (activeIndex < 0 ? 0 : activeIndex + 1) + " / " + slides.length;
  }

  function updateProgress() {
    var bar = view.querySelector("[data-progress]");
    if (!bar) return;
    var r = view.getBoundingClientRect();
    var vh = window.innerHeight || 800;
    var head = headerHeight();
    var total = r.height - (vh - head);
    var done = Math.max(0, Math.min(1, (-r.top + 0) / (total > 1 ? total : 1)));
    bar.style.width = (done * 100).toFixed(2) + "%";
  }

  function scheduleSync() {
    if (rafPending) return;
    rafPending = true;
    var run = function () { rafPending = false; sync(); };
    if (window.requestAnimationFrame) window.requestAnimationFrame(run);
    else setTimeout(run, 30);
  }

  /* العدّ التصاعدي لسعر العرض (حركة تسويقية عند وصول الشاشة) */
  function countUp(slide) {
    slide.counted = true;
    var el = slide.el.querySelector(".of-num");
    if (!el) return;
    var sar = Number(el.getAttribute("data-value")) || 0;
    var target = valueOf(sar);
    if (reduceMotion || !window.requestAnimationFrame) { el.textContent = target.text; return; }
    var t0 = 0;
    var dur = 900;
    function frame(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      var cur = target.num * eased;
      el.textContent = groupNum(cur.toFixed(target.dec));
      if (p < 1) window.requestAnimationFrame(frame);
      else el.textContent = target.text;
    }
    window.requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------ */
  /* العدّاد: نبضة كل ثانية (تتوقّف عند مغادرة الصفحة)              */
  /* ------------------------------------------------------------ */
  function updateCountdowns() {
    var now = Date.now();
    for (var i = 0; i < slides.length; i++) {
      var s = slides[i];
      var box = s.el.querySelector("[data-cd]");
      if (!box) continue;
      var rec = deadlineOf(s.offer);
      var units = box.querySelector("[data-units]");
      var rem = rec.end - now;

      if (rem <= 0) {
        /* انتهت المدة (عدّاد متجدّد انتهى مثلاً): نُجدد الموعد ونكمل */
        delete deadlineCache[s.offer.key];
        rec = deadlineOf(s.offer);
        rem = rec.end - now;
      }

      var t = partsOf(rem);
      /* نخفي وحدة الأيام عندما تنتهي (شريط أنظف) */
      var showDays = t.d > 0;
      var want = showDays ? "dhms" : "hms";
      if (units.getAttribute("data-shape") !== want) {
        units.setAttribute("data-shape", want);
        var order = showDays ? ["d", "h", "m", "s"] : ["h", "m", "s"];
        units.innerHTML = order.map(function (kind) {
          return '<span class="of-cd-unit" data-kind="' + kind + '">' +
            '<b data-digit="' + kind + '">' + pad2(t[kind]) + '</b>' +
            '<i data-label="' + kind + '">' + esc(unitName(kind, t[kind])) + '</i>' +
            '</span>';
        }).join("");
      } else {
        var order2 = showDays ? ["d", "h", "m", "s"] : ["h", "m", "s"];
        for (var k = 0; k < order2.length; k++) {
          var kind = order2[k];
          var b = units.querySelector('[data-digit="' + kind + '"]');
          var lab = units.querySelector('[data-label="' + kind + '"]');
          var nextVal = pad2(t[kind]);
          if (b && b.textContent !== nextVal) {
            b.textContent = nextVal;
            pulse(b);
          }
          var name = unitName(kind, t[kind]);
          if (lab && lab.textContent !== name) lab.textContent = name;
        }
      }

      /* خطّ رفيع على حافة الشريط: كم مضى من نافذة العرض */
      var span = rec.end - rec.start;
      var elapsed = span > 0 ? Math.max(0, Math.min(1, (now - rec.start) / span)) : 0;
      var barEl = box.querySelector("[data-cd-bar]");
      if (barEl) barEl.style.width = (elapsed * 100).toFixed(1) + "%";
    }
  }

  function pulse(el) {
    el.classList.remove("is-tick");
    /* إجبار المتصفح على إعادة تشغيل الحركة */
    void el.offsetWidth;
    el.classList.add("is-tick");
  }

  function startTicker() {
    if (ticker) return;
    ticker = setInterval(function () {
      if (view.hidden) { stopTicker(); return; }
      updateCountdowns();
      sync();
    }, TICK_MS);
  }

  function stopTicker() {
    if (!ticker) return;
    clearInterval(ticker);
    ticker = null;
  }

  /* ------------------------------------------------------------ */
  /* التنقّل                                                       */
  /* ------------------------------------------------------------ */
  function scrollTo(index) {
    if (!slides.length) return;
    index = Math.max(0, Math.min(slides.length - 1, Number(index) || 0));
    var top = slides[index].el.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0) - headerHeight();
    var target = Math.max(0, Math.round(top));
    try { window.scrollTo({ top: target, behavior: reduceMotion ? "auto" : "smooth" }); }
    catch (e) { window.scrollTo(0, target); }
    /* ضمان الوصول: في بعض البيئات (معاينة بمحرّك رسوم متوقف) لا يعمل
       التمرير الناعم، فنُكمل القفزة بشكل مباشر بعد لحظة. */
    setTimeout(function () {
      var y = window.scrollY || window.pageYOffset || 0;
      if (Math.abs(y - target) > 6) {
        try { window.scrollTo({ top: target, behavior: "auto" }); }
        catch (e2) { window.scrollTo(0, target); }
      }
      sync();
    }, 700);
  }

  function step(delta) {
    var from = activeIndex < 0 ? 0 : activeIndex;
    scrollTo(from + delta);
  }

  /* ------------------------------------------------------------ */
  /* الأحداث                                                       */
  /* ------------------------------------------------------------ */
  var bound = false;
  function bindOnce() {
    if (bound) return;
    bound = true;

    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", function () { scheduleSync(); }, { passive: true });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopTicker();
      else if (!view.hidden) { startTicker(); sync(); }
    });

    view.addEventListener("click", function (e) {
      var t = e.target;
      if (!t || !t.closest) return;

      var next = t.closest("[data-next]");
      if (next) { step(1); return; }

      var copy = t.closest("[data-copy]");
      if (copy) {
        var code = copy.getAttribute("data-copy") || "";
        copyCode(code, copy);
        return;
      }

      /* التنقّل بلوحة المفاتيح داخل الصفحة */
      if (t.closest("[data-goto]")) return;
    });

    /* أزرار أسهم لوحة المفاتيح: ← → للتنقل بين العروض (الصفحة صفحة عرض) */
    document.addEventListener("keydown", function (e) {
      if (view.hidden) return;
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key === "ArrowDown" || e.key === "PageDown") { step(1); e.preventDefault(); }
      else if (e.key === "ArrowUp" || e.key === "PageUp") { step(-1); e.preventDefault(); }
    });

    if (window.AtyabI18n && window.AtyabI18n.onChange) {
      window.AtyabI18n.onChange(function () { refresh(); });
    }
    if (window.Atyab && window.Atyab.profile && window.Atyab.profile.onChange) {
      window.Atyab.profile.onChange(function (profile, prev) {
        if (!prev || profile.currency !== prev.currency || profile.language !== prev.language) refresh();
      });
    }
  }

  function onRoute(route) {
    if (route.name === "offers") {
      if (!built) build();
      startTicker();
      setTimeout(function () { sync(); updateCountdowns(); }, 30);
    } else {
      stopTicker();
    }
  }

  /* إعادة الرسم عند تغيّر اللغة أو العملة (النصوص والأرقام تُبنى في JS) */
  function refresh() {
    if (!built) return;
    var sig = langKey() + "@" + currencyKey();
    if (sig === renderSignature) return;
    var keepIndex = activeIndex;
    build();
    if (keepIndex >= 0 && keepIndex < slides.length) {
      for (var i = 0; i <= keepIndex; i++) revealSlide(slides[i]);
      countUp(slides[keepIndex]);
    }
  }

  function copyCode(code, btn) {
    var done = function () {
      var span = btn.querySelector("span");
      if (!span) return;
      var old = span.textContent;
      span.textContent = isEn() ? "Copied" : "تم النسخ";
      btn.classList.add("is-done");
      setTimeout(function () { span.textContent = old; btn.classList.remove("is-done"); }, 1600);
      if (window.Atyab && window.Atyab.toast) window.Atyab.toast((isEn() ? "Offer code copied: " : "تم نسخ كود العرض: ") + code);
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(done, function () { fallbackCopy(code, done); });
        return;
      }
    } catch (e) { /* نكمل بالطريقة البديلة */ }
    fallbackCopy(code, done);
  }

  function fallbackCopy(code, done) {
    var ok = false;
    try {
      var ta = document.createElement("textarea");
      ta.value = code;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      document.body.appendChild(ta);
      ta.select();
      ok = document.execCommand("copy");
      document.body.removeChild(ta);
    } catch (e) { ok = false; }
    /* حتى إن فشل النسخ التلقائي (بيئة بلا صلاحية حافظة) نُظهر تأكيداً
       للمستخدم بدل زرٍّ لا يستجيب */
    done(ok);
  }

  /* ------------------------------------------------------------ */
  /* التشغيل                                                       */
  /* ------------------------------------------------------------ */
  window.AtyabOffers = {
    offers: OFFERS,
    build: build,
    refresh: refresh,
    sync: sync,
    updateCountdowns: updateCountdowns,
    scrollTo: scrollTo,
    step: step,
    deadlineOf: deadlineOf,
    isLive: isLive,
    priceOf: offerPrice,
    render: function () { if (view.hidden) return; if (!built) build(); else { sync(); updateCountdowns(); } },
    state: function () {
      return {
        built: built,
        active: activeIndex,
        slides: slides.length,
        route: window.AtyabRouter ? window.AtyabRouter.current().name : null,
        lang: langKey(),
        currency: window.Atyab.money.code(),
        deadlines: OFFERS.map(function (o) {
          var r = deadlineOf(o);
          return { key: o.key, mode: r.mode, end: new Date(r.end).toISOString(), live: r.end > Date.now() };
        }),
        prices: OFFERS.map(function (o) { return { id: o.productId, offer: o.price, cart: offerPrice(o.productId) }; })
      };
    }
  };

  /* المسار الحالي قد يكون #offers عند الوصول المباشر من رابط */
  if (window.AtyabRouter) {
    onRoute(window.AtyabRouter.current());
    window.AtyabRouter.onChange(onRoute);
  } else if (!view.hidden) {
    build();
    startTicker();
  }
})();
