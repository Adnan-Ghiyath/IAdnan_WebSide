/* ============================================================
   أطياب الجاسم — صفحة القائمة (العطور + البخور)

   نفس الشريط ونفس الشبكة ونفس البطاقات تُستخدم لصفحتين:
     #perfumes  → كتالوج «العطور»   (window.ATYAB_CATALOGS.perfumes)
     #incense   → كتالوج «البخور»   (window.ATYAB_CATALOGS.incense)
   الفرق بينهما بيانات فقط: الأصناف + التصنيفات + عنوان القسم.
   لإضافة صفحة قائمة ثالثة: أضف الكتالوج في src/data.js فقط، ولا حاجة
   لأي تعديل هنا (التبديل يأتي من route.catalog في src/router.js).

   البيانات من src/data.js — لا تُكتب البطاقات يدوياً في HTML.
   ============================================================ */
(function () {
  "use strict";

  var HEART_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.4 4.7 13.3a4.6 4.6 0 0 1 0-6.5 4.6 4.6 0 0 1 6.5 0l.8.8.8-.8a4.6 4.6 0 0 1 6.5 0 4.6 4.6 0 0 1 0 6.5Z"/></svg>';
  var CART_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2.2l2 11.2a2 2 0 0 0 2 1.6h8.1a2 2 0 0 0 2-1.6L21 8H6"/><circle cx="10" cy="20" r="1.4"/><circle cx="17.6" cy="20" r="1.4"/></svg>';

  /* 1×1 شفاف — يُوضع كـ src مبدئي بينما تنتظر الصورة دورها (تحميل كسول) */
  var BLANK_PX = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

  var grid = document.getElementById("catalogGrid");
  if (!grid) return;

  var emptyEl = document.getElementById("gridEmpty");
  var countEl = document.getElementById("resultCount");
  var nounEl = document.getElementById("resultNoun");
  var sortSelect = document.getElementById("sortSelect");
  var statusEl = document.getElementById("resultStatus");
  var barWrap = document.getElementById("collectionsBar");

  /* state.catalog = مفتاح الكتالوج النشط | collection = تصنيف مُفعّل أو null */
  var state = { catalog: "perfumes", collection: null, sort: "bestseller" };

  function catalog() { return window.ATYAB_catalog ? window.ATYAB_catalog(state.catalog) : window.ATYAB_CATALOGS.perfumes; }
  function items() { return catalog().items || []; }

  /* صيغة الاسم بحسب العدد (قواعد العدد في العربية):
       ١ → مفرد   •   ٢ → مثنى   •   ٣-١٠ → جمع   •   ١١+ → تمييز مفرد */
  function nounFor(n, cat) {
    var f = cat && cat.nounForms;
    if (!f) return (cat && cat.countNoun) || "";
    if (n === 1) return f.one;
    if (n === 2) return f.two;
    if (n >= 3 && n <= 10) return f.few;
    return f.many;
  }

  /* سطر العدد: «٣ عطور» — ونتجاوز الرقم في المفرد والمثنى («عطر»، «عطران») */
  function countLabel(n, cat) {
    var noun = nounFor(n, cat);
    var skipNum = (n === 1 || n === 2);
    return { num: skipNum ? "" : String(n), noun: noun };
  }

  /* صيغة كاملة للقارئ الشفهي: «يُعرض عطر واحد من ٥ عطور.» */
  function statusLabel(shown, total, cat) {
    var head;
    if (shown === 1) head = (cat.nounForms ? cat.nounForms.one : "عنصر") + " واحد";
    else if (shown === 2) head = nounFor(2, cat);
    else head = shown + " " + nounFor(shown, cat);
    return "يُعرض " + head + " من " + total + " " + nounFor(total, cat) + ".";
  }

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* الأسعار مخزَّنة بالريال، والعرض بالعملة المختارة في الملف الشخصي */
  function priceNow(p) { return window.Atyab.money.html(p.price); }
  function priceOld(p) { return window.Atyab.money.format(p.oldPrice); }

  function sorted(list) {
    var out = list.slice();
    switch (state.sort) {
      case "rating":
        out.sort(function (a, b) { return b.rating - a.rating || b.sales - a.sales; });
        break;
      case "price-asc":
        out.sort(function (a, b) { return a.price - b.price; });
        break;
      case "price-desc":
        out.sort(function (a, b) { return b.price - a.price; });
        break;
      default:
        out.sort(function (a, b) { return b.sales - a.sales; });
    }
    return out;
  }

  /* extras (اختياري — تستخدمه صفحة البحث src/search.js):
       tag : HTML شارة صغيرة على الصورة (نوع المنتج: عطر / عود / بخور)
       meta: HTML سطر صغير تحت الاسم (الجنس المناسب أو نوع البخور)
       name: HTML الاسم بعد تظليل أحرف البحث (بدل الاسم كما هو)
       desc: HTML الوصف بعد التظليل
     بلا extras تبقى البطاقة كما هي تماماً في صفحتي القائمة. */
  function cardHtml(p, extras) {
    var liked = window.Atyab && window.Atyab.wishlist.has(p.id);
    /* كل بطاقة تقرأ كتالوج منتجها — فتعمل نتائج البحث المختلطة (عطور + بخور) معاً */
    var cat = window.ATYAB_catalogOf ? window.ATYAB_catalogOf(p.id) : catalog();
    var ex = extras || {};
    return '' +
      '<article class="card" data-id="' + p.id + '">' +
        '<a class="card-hit" href="#product/' + p.id + '" data-product="' + p.id + '" aria-label="عرض تفاصيل ' + esc(cat.noun) + ' ' + esc(p.name) + '"></a>' +
        '<div class="card-media is-loading">' +
          '<img src="' + BLANK_PX + '" data-src="' + esc(p.image) + '" alt="' + esc(cat.noun) + ' ' + esc(p.name) + '" decoding="async" width="600" height="800"' + (p.placeholder ? ' data-placeholder="' + esc(p.placeholder) + '"' : '') + '>' +
          (p.offer ? '<span class="card-offer">' + esc(p.offer) + '</span>' : '') +
          (ex.tag || '') +
          '<button class="wish-btn" type="button" data-wish="' + p.id + '" aria-pressed="' + (liked ? "true" : "false") + '" aria-label="إضافة ' + esc(p.name) + ' إلى المفضلة" title="أضف إلى المفضلة">' + HEART_SVG + '</button>' +
        '</div>' +
        '<div class="card-body">' +
          '<h3 class="card-name">' + (ex.name != null ? ex.name : esc(p.name)) + '</h3>' +
          (ex.meta ? '<p class="card-meta">' + ex.meta + '</p>' : '') +
          '<p class="card-desc">' + (ex.desc != null ? ex.desc : esc(p.desc)) + '</p>' +
          '<div class="card-price">' +
            '<span class="price-now">' + priceNow(p) + '</span>' +
            '<span class="price-old">' + priceOld(p) + '</span>' +
          '</div>' +
          '<button class="btn-cart" type="button" data-cart="' + p.id + '">' + CART_SVG + '<span>أضف للعربة</span></button>' +
        '</div>' +
      '</article>';
  }

  function visibleItems() {
    var col = state.collection;
    return items().filter(function (p) { return !col || p.collection === col; });
  }

  /* ---------- أزرار التصنيف: تُبنى من الكتالوج النشط ---------- */
  function buildChips() {
    if (!barWrap) return;
    var cat = catalog();
    var cols = cat.collections || [];
    /* لا تصنيفات (الوضع الحالي) → نُخفي صفّ الأزرار تماماً ونُبقي القائمة المنسدلة */
    barWrap.hidden = cols.length === 0;
    if (!cols.length) { barWrap.innerHTML = ""; return; }
    barWrap.setAttribute("aria-label", cat.collectionsLabel || "تصنيف المنتجات");
    barWrap.innerHTML = cols.map(function (c) {
      return '<button class="col-btn" type="button" data-filter="' + esc(c.key) + '" aria-pressed="' +
        (state.collection === c.key ? "true" : "false") + '">' +
        '<span class="col-label">' + esc(c.label) + '</span></button>';
    }).join("");
  }

  function render() {
    var cat = catalog();
    var all = items();
    var list = sorted(visibleItems());
    grid.innerHTML = list.map(cardHtml).join("");
    if (emptyEl) {
      emptyEl.hidden = list.length > 0;
      emptyEl.textContent = cat.key === "incense"
        ? "لا توجد منتجات بخور في هذا التصنيف."
        : "لا توجد عطور في هذا التصنيف.";
    }
    var label = countLabel(list.length, cat);
    if (countEl) {
      countEl.textContent = label.num;
      countEl.hidden = !label.num;
    }
    if (nounEl) nounEl.textContent = label.noun;
    if (statusEl) statusEl.textContent = statusLabel(list.length, all.length, cat);

    /* الصور تُحمَّل عند اقترابها من الشاشة (تحميل كسول يدوي)،
       وعند فشل صورة المنتج الأصلية نجرّب الصورة التجريبية المؤقتة،
       وإن فشلت هي أيضاً نُظهر بديلاً أنيقاً بدل رمز الصورة المكسورة */
    wireImages(grid);

    loadPending();
    ensureLoadRest();
  }

  /* ربط أحداث الصور (نجاح/فشل) لأي حاوية بطاقات — يُستخدم في القائمة وفي البحث */
  function wireImages(container) {
    Array.prototype.slice.call(container.querySelectorAll(".card-media img")).forEach(function (img) {
      img.addEventListener("load", function () { if (img.naturalWidth > 1) settle(img); });
      img.addEventListener("error", function () {
        var fallback = img.getAttribute("data-placeholder");
        if (fallback && !img.dataset.swapped) {
          img.dataset.swapped = "1";
          img.src = fallback;
          return;
        }
        var media = img.closest(".card-media");
        if (media) media.classList.add("is-empty");
        settle(img);
      });
    });
  }

  /* تستخدمها صفحة البحث: تربط الصور ثم تُحمّلها كلها فوراً (نتائج البحث قليلة) */
  function hydrate(container) {
    if (!container) return;
    wireImages(container);
    Array.prototype.slice.call(container.querySelectorAll("img[data-src]")).forEach(function (img) {
      img.src = img.getAttribute("data-src");
      img.removeAttribute("data-src");
    });
  }

  function settle(img) {
    var media = img.closest(".card-media");
    if (media) media.classList.remove("is-loading");
  }

  /* ------------------------------------------------------------
     تحميل كسول يدوي: نُطلق الصورة عند دخولها نطاق الشاشة.
     (لا نعتمد على loading="lazy" لأن بعض البيئات — كمعاينة المحرّر
     عندما تكون الصفحة غير مرئية — تُؤجّل التحميل فلا يظهر شيء.)
     ------------------------------------------------------------ */
  var LAZY_RATIO = 0.8;
  function loadPending() {
    var pending = grid.querySelectorAll("img[data-src]");
    if (!pending.length) return;
    var vh = window.innerHeight || document.documentElement.clientHeight || 0;
    if (vh < 120) vh = 900;
    var margin = Math.max(320, vh * LAZY_RATIO);
    Array.prototype.slice.call(pending).forEach(function (img) {
      var r = img.getBoundingClientRect();
      if (r.top <= vh + margin && r.bottom >= -margin) {
        img.src = img.getAttribute("data-src");
        img.removeAttribute("data-src");
      }
    });
  }

  (function bindLazy() {
    var queued = false;
    function request() {
      if (queued) return;
      queued = true;
      var done = false;
      var fire = function () {
        if (done) return;
        done = true;
        queued = false;
        loadPending();
      };
      if (window.requestAnimationFrame) window.requestAnimationFrame(fire);
      /* احتياط: في بيئة المعاينة (صفحة غير مرئية) لا يعمل rAF أبداً،
         فيبقى التحميل معلقاً. المؤقّت يضمن التنفيذ دائماً. */
      window.setTimeout(fire, 60);
    }
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request, { passive: true });
    window.addEventListener("orientationchange", request, { passive: true });
    window.addEventListener("load", loadPending);
    [0, 250, 800].forEach(function (ms) { window.setTimeout(loadPending, ms); });
  })();

  /* ------------------------------------------------------------
     شبكة أمان: في بيئة المعاينة (صفحة غير مرئية) لا يمكن التمرير
     إطلاقاً، فتبقى الصور أسفل الشاشة معلّقة. نُحمّلها تِباعاً وبهدوء
     بعد كل رسم (وكذلك بعد تبديل الكتالوج أو التصنيف)، مع إبقاء
     التحميل الفوري لما هو داخل الشاشة (loadPending) كما هو.
     ------------------------------------------------------------ */
  var restTimer = null;
  function loadRest() {
    var pending = grid.querySelector("img[data-src]");
    if (!pending) { restTimer = null; return; }
    pending.src = pending.getAttribute("data-src");
    pending.removeAttribute("data-src");
    restTimer = window.setTimeout(loadRest, 220);
  }
  function ensureLoadRest() {
    if (restTimer) return;
    restTimer = window.setTimeout(loadRest, 1400);
  }

  function setCollection(key) {
    state.collection = key;
    if (barWrap) {
      Array.prototype.slice.call(barWrap.querySelectorAll(".col-btn")).forEach(function (chip) {
        chip.setAttribute("aria-pressed", chip.getAttribute("data-filter") === key ? "true" : "false");
      });
    }
    render();
  }

  /* ------------------------------------------------------------
     التبديل بين الكتالوجات حسب المسار
     ------------------------------------------------------------ */
  function applyCatalog(key, force) {
    var catalogs = window.ATYAB_CATALOGS || {};
    if (!catalogs[key]) key = "perfumes";
    if (!force && key === state.catalog && grid.children.length) return;
    state.catalog = key;
    state.collection = null;
    state.sort = "bestseller";
    if (sortSelect) sortSelect.value = state.sort;
    buildChips();
    render();
    if (window.AtyabRouter && window.AtyabRouter.current().name === "listing") {
      document.title = "أطياب الجاسم — " + catalog().label;
    }
  }

  function syncFromRoute() {
    var route = window.AtyabRouter ? window.AtyabRouter.current() : null;
    if (!route || route.name !== "listing") return;
    applyCatalog(route.catalog || "perfumes");
  }

  if (barWrap) {
    barWrap.addEventListener("click", function (e) {
      var chip = e.target.closest ? e.target.closest(".col-btn") : null;
      if (!chip) return;
      var key = chip.getAttribute("data-filter");
      /* الضغط على التصنيف المفعّل مرة أخرى يرجعه إلى «كل المنتجات» */
      setCollection(state.collection === key ? null : key);
      /* داخل صفحة المنتج: أي زر تصنيف يعيدك فوراً إلى قائمة المنتجات (بنفس التصنيف) */
      if (window.AtyabRouter && window.AtyabRouter.isProduct()) window.AtyabRouter.showListing(state.catalog);
    });
  }

  if (sortSelect) {
    sortSelect.value = state.sort;
    sortSelect.addEventListener("change", function () {
      state.sort = sortSelect.value;
      render();
    });
  }

  grid.addEventListener("click", function (e) {
    var wishBtn = e.target.closest(".wish-btn");
    if (wishBtn) {
      e.preventDefault();
      var id = Number(wishBtn.getAttribute("data-wish"));
      var on = window.Atyab.wishlist.toggle(id);
      wishBtn.setAttribute("aria-pressed", on ? "true" : "false");
      wishBtn.classList.remove("is-pop");
      void wishBtn.offsetWidth;
      wishBtn.classList.add("is-pop");
      window.Atyab.toast(on ? "أُضيف إلى المفضلة" : "أُزيل من المفضلة");
      return;
    }

    /* البطاقة رابط إلى #product/<id> — الموجّه يتولّى عرض صفحة المنتج */
  });

  document.addEventListener("atyab:wishlist", function () {
    Array.prototype.slice.call(grid.querySelectorAll(".wish-btn")).forEach(function (btn) {
      btn.setAttribute("aria-pressed", window.Atyab.wishlist.has(btn.getAttribute("data-wish")) ? "true" : "false");
    });
  });

  /* تغيير العملة (أو اللغة، فيتغيّر رمزها: ر.س ↔ SAR) → تُحدَّث الأسعار فوراً */
  var lastMoney = window.Atyab.money.code() + "|" + window.Atyab.money.symbol();
  function syncPrices() {
    var now = window.Atyab.money.code() + "|" + window.Atyab.money.symbol();
    if (now === lastMoney) return;
    lastMoney = now;
    render();
  }
  document.addEventListener("atyab:profile", syncPrices);
  document.addEventListener("atyab:lang", syncPrices);

  if (window.AtyabRouter) {
    window.AtyabRouter.onChange(function () { syncFromRoute(); });
    /* ملفات src/ تُحمَّل خارجياً، فقد يُطبَّق المسار قبل وصول هذا السكربت.
       لذا نُزامن مرة عند التحميل مباشرة (يفتح رابط المشاركة #incense بشكل صحيح). */
    syncFromRoute();
    if (!grid.children.length) applyCatalog("perfumes", true);
  } else {
    applyCatalog("perfumes", true);
  }

  window.AtyabCatalog = {
    apply: applyCatalog,
    current: function () { return state.catalog; },
    render: render,
    /* للاستخدام من صفحات أخرى (صفحة البحث) */
    card: cardHtml,
    hydrate: hydrate
  };
})();
