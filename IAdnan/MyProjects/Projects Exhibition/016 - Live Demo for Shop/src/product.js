/* ============================================================
   أطياب الجاسم — صفحة المنتج الواحد (#product/<id>) — عطور وبخور
   تُبنى كاملة من هنا اعتماداً على src/data.js، وتُعرض داخل #productView
   (الهيدر والفوتر وأزرار التصنيف تبقى مشتركة في index.html).

   المحتوى: صورة كبيرة + «هنا عرض» + معرض صور (مواضع توضيحية الآن)
            + القلب (المفضلة) + المشاركة + التقييم بالنجوم + عدد المقيّمين
            + السعر الجديد بالأخضر والقديم بالأحمر + قيمة التوفير
            + العدد المتبقي + (+/-) للكمية + «اعرف قصته» (نافذة منبثقة)
   ============================================================ */
(function () {
  "use strict";

  var view = document.getElementById("productView");
  if (!view) return;

  bindView();

  var PERFUMES = window.ATYAB_PERFUMES || [];
  var state = { id: null, slot: 0, qty: 1 };

  /* الأسعار مخزَّنة بالريال، والعرض بالعملة المختارة في الملف الشخصي */
  function money(sar) { return window.Atyab.money.format(sar); }
  function moneyHtml(sar) { return window.Atyab.money.html(sar); }

  /* ------------------------------------------------------------ */
  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  /* كتالوج المنتج (عطور أو بخور) واسم النوع */
  function catalogOf(p) {
    return window.ATYAB_catalogOf ? window.ATYAB_catalogOf(p.id) : null;
  }

  function nounOf(p) {
    var cat = catalogOf(p);
    return (cat && cat.noun) || "عطر";
  }

  /* وجهة زر «عد…»: نتائج البحث إن جاء العميل منها، وإلا قائمة الكتالوج */
  function cameFromSearch() {
    var prev = window.AtyabRouter && window.AtyabRouter.prev ? window.AtyabRouter.prev() : null;
    return !!(prev && prev.name === "search");
  }

  function backInfo(p) {
    if (cameFromSearch()) return { href: "#search", label: "عد لنتائج البحث" };
    return { href: listingHref(p), label: "عد لتصفح المنتجات" };
  }

  function listingHref(p) {
    var cat = catalogOf(p);
    return (cat && cat.route) || "#perfumes";
  }

  function collectionLabel(p) {
    var cat = catalogOf(p);
    var list = (cat && cat.collections) || window.ATYAB_COLLECTIONS || [];
    for (var i = 0; i < list.length; i++) if (list[i].key === p.collection) return list[i].label;
    return (cat && cat.collectionFallback) || "عطورنا";
  }

  /* ---------- أيقونات ---------- */
  var SVG = {
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13"/><path d="m12 5 7 7-7 7"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.4 4.7 13.3a4.6 4.6 0 0 1 0-6.5 4.6 4.6 0 0 1 6.5 0l.8.8.8-.8a4.6 4.6 0 0 1 6.5 0 4.6 4.6 0 0 1 0 6.5Z"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5.4" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="18.6" r="2.6"/><path d="M8.3 10.7 15.7 6.7M8.3 13.3l7.4 4"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2.2l2 11.2a2 2 0 0 0 2 1.6h8.1a2 2 0 0 0 2-1.6L21 8H6"/><circle cx="10" cy="20" r="1.4"/><circle cx="17.6" cy="20" r="1.4"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2.6 2.9 6 6.6 1-4.8 4.6 1.2 6.5-5.9-3.1-5.9 3.1 1.2-6.5L2.5 9.6l6.6-1z"/></svg>',
    men: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="13.5" r="5.5"/><path d="M14.6 9.4 20 4M15.4 4H20v4.6"/></svg>',
    women: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="9" r="5.5"/><path d="M12 14.5V21M9 18.4h6"/></svg>',
    unisex: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="8.6" cy="9" r="4.6"/><path d="M8.6 13.6V20M6.2 17.6h4.8"/><path d="M13.4 12.6a4.4 4.4 0 1 0 4.4-6.1"/><path d="M17.8 5.4 20 6.5l-.5-2.4"/></svg>',
    chevRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>',
    chevLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5 13.8 9 19 10.8 13.8 12.6 12 18l-1.8-5.4L5 10.8 10.2 9z"/><path d="M18.5 17.2l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/></svg>',
    /* أيقونات البخور (تظهر بدل شارة «مناسب للرجال/للنساء» في صفحة البخور) */
    flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c2.2 3.6 5 5.1 5 9a5 5 0 0 1-10 0c0-2 .9-3.5 2-4.6.3 1.4 1.1 2.1 1.9 2.3-.9-2.6-.4-5.1 1.1-6.7Z"/></svg>',
    burner: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13h14a7 7 0 0 1-14 0Z"/><path d="M12 20v2M8.5 22h7"/><path d="M9.4 9.4c1-1.3-.8-2.1.5-3.4M13.6 9.4c1-1.3-.8-2.1.5-3.4"/></svg>',
    oud: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9.4 9.4 7 13.8 9.4 9.4 11.8z"/><path d="M10.2 14.6 14.6 12.2 19 14.6l-4.4 2.4z"/></svg>',
    tablet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="7.2"/><circle cx="12" cy="12" r="2.4"/></svg>',
    gift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="9" width="16" height="11" rx="2"/><path d="M4 13h16M12 9v11"/><path d="M12 9c-3 0-4.6-1-4.6-2.6S9 4.5 10.5 6C11.4 6.9 12 9 12 9Zm0 0c3 0 4.6-1 4.6-2.6S15 4.5 13.5 6C12.6 6.9 12 9 12 9Z"/></svg>'
  };

  /* ---------- «مجسمات» بديلة للصور غير المتوفرة (SVG) ---------- */
  var MOCKS = {
    bottle: '<svg viewBox="0 0 120 150" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M50 52V40h20v12"/><rect x="34" y="52" width="52" height="78" rx="14"/><path d="M56 34h8v7h-8z"/><path d="M34 86h52"/><path d="M44 100h32"/></svg>',
    box: '<svg viewBox="0 0 120 150" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 52 60 34l38 18v56L60 126 22 108z"/><path d="M22 52l38 18 38-18"/><path d="M60 70v56"/><path d="M42 43l38 18"/></svg>',
    cap: '<svg viewBox="0 0 120 150" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="42" y="34" width="36" height="26" rx="6"/><path d="M48 60v14M72 60v14"/><rect x="38" y="74" width="44" height="46" rx="10"/><path d="M38 96h44"/></svg>',
    swatch: '<svg viewBox="0 0 120 150" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M34 46h52v20c0 26-10 34-26 44-16-10-26-18-26-44z"/><path d="M34 46h52"/><path d="M60 30v16"/><path d="M46 116h28"/></svg>',
    /* مجسمات البخور (بديل الصور غير المتوفرة) */
    burner: '<svg viewBox="0 0 120 150" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M28 78h64a32 32 0 0 1-64 0z"/><path d="M28 78h64"/><path d="M56 110h8v12h-8z"/><path d="M44 122h32"/><path d="M60 68c0-6 6-7 6-13"/><path d="M47 64c0-5 5-6 5-11"/><path d="M73 64c0-5-5-6-5-11"/></svg>',
    bakhoor: '<svg viewBox="0 0 120 150" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M32 72l18-8 18 8-18 8z"/><path d="M52 88l18-8 18 8-18 8z"/><path d="M38 102l18-8 18 8-18 8z"/></svg>'
  };

  var SLOT_TITLES = ["العبوة", "العلبة الفاخرة", "تفاصيل الغطاء", "الحجم والملمس"];
  var SLOT_MOCKS = ["bottle", "box", "cap", "swatch"];
  /* مواضع صور البخور: البخور / العلبة / المبخرة / الوزن */
  var BAKHOOR_SLOT_TITLES = ["البخور", "العلبة الفاخرة", "المبخرة", "الوزن والملمس"];
  var BAKHOOR_SLOT_MOCKS = ["bakhoor", "box", "burner", "swatch"];

  function slotsFor(p) {
    var isBakhoor = !!p.kindLabel;
    var titles = isBakhoor ? BAKHOOR_SLOT_TITLES : SLOT_TITLES;
    var mocks = isBakhoor ? BAKHOOR_SLOT_MOCKS : SLOT_MOCKS;
    return titles.map(function (title, i) {
      return {
        title: title,
        mock: mocks[i],
        src: i === 0 ? p.image : window.ATYAB_extraImage ? window.ATYAB_extraImage(p.id, i + 1) : null,
        fallback: i === 0 ? p.placeholder : null,
        isPhoto: i === 0
      };
    });
  }

  /* ---------- نجوم التقييم ---------- */
  function starsHtml(rating) {
    var stars = "";
    for (var i = 0; i < 5; i++) stars += SVG.star;
    var pct = Math.max(0, Math.min(5, Number(rating) || 0)) / 5 * 100;
    return '' +
      '<span class="pd-stars" role="img" aria-label="التقييم ' + rating + ' من 5">' +
        '<span class="pd-stars-row pd-stars-base">' + stars + '</span>' +
        '<span class="pd-stars-row pd-stars-fill" style="width:' + pct.toFixed(1) + '%">' + stars + '</span>' +
      '</span>';
  }

  function genderIcon(gender) {
    if (gender === "men") return SVG.men;
    if (gender === "women") return SVG.women;
    return SVG.unisex;
  }

  /* أيقونة نوع البخور (بدل شارة الجنس) */
  function kindIcon(kind) {
    if (kind === "mabkhara") return SVG.burner;
    if (kind === "oud") return SVG.oud;
    if (kind === "tablets") return SVG.tablet;
    if (kind === "gift") return SVG.gift;
    return SVG.flame;
  }

  /* شارة المنتج: نوع البخور إن وُجد، وإلا الجنس */
  function badgeHtml(p) {
    if (p.kindLabel) {
      return '<span class="pd-gender pd-kind"><i aria-hidden="true">' + kindIcon(p.kind) + '</i>' + esc(p.kindLabel) + '</span>';
    }
    return '<span class="pd-gender"><i aria-hidden="true">' + genderIcon(p.gender) + '</i>' + esc(p.genderLabel) + '</span>';
  }

  function stockInfo(stock, noun) {
    noun = noun || "العطر";
    if (stock <= 0) return { cls: "is-out", text: "نفدت الكمية حالياً", hint: "أضف اسمك لقائمة الانتظار" };
    if (stock <= 5) return { cls: "is-low", text: "باقي " + stock + " قطع فقط", hint: "الكمية محدودة — اطلبه قبل النفاد" };
    if (stock <= 12) return { cls: "is-mid", text: "باقي " + stock + " قطعة", hint: "الطلب مرتفع على هذا " + noun };
    return { cls: "is-ok", text: "متوفر — باقي " + stock + " قطعة", hint: "جاهز للشحن اليوم" };
  }

  /* ------------------------------------------------------------
     بناء الصفحة
     ------------------------------------------------------------ */
  function render(p) {
    state.id = p.id;
    state.slot = 0;
    state.qty = 1;

    var slots = slotsFor(p);
    productCache = p;
    slotsCache = slots;
    var saved = Math.max(0, (p.oldPrice || 0) - p.price);
    var pct = p.oldPrice ? Math.round(saved / p.oldPrice * 100) : 0;
    var sInfo = stockInfo(p.stock, p.kindLabel ? "البخور" : "العطر");
    var liked = window.Atyab && window.Atyab.wishlist.has(p.id);
    var stockPct = Math.max(8, Math.min(100, Math.round(p.stock / 30 * 100)));
    var thisNoun = p.kindLabel ? "هذا البخور" : "هذا العطر";

    view.innerHTML = '' +
    '<div class="pd-top">' +
      '<a class="pd-back" href="' + backInfo(p).href + '" id="pdBack">' + SVG.back + '<span>' + backInfo(p).label + '</span></a>' +
      '<span class="pd-crumb">' + esc(collectionLabel(p)) + ' / <b>' + esc(p.name) + '</b></span>' +
    '</div>' +

    '<div class="pd-main">' +

      /* ===== عمود الصورة (أقصى اليمين) ===== */
      '<div class="pd-gallery">' +
        '<div class="pd-stage" id="pdStage">' +
          '<div class="pd-shot" id="pdShot"></div>' +
          (p.offer ? '<span class="card-offer">' + esc(p.offer) + '</span>' : '') +
          '<span class="pd-count"><b id="pdCount">1</b> / ' + slots.length + '</span>' +
          '<button class="pd-nav pd-nav-prev" type="button" data-slot-nav="-1" aria-label="الصورة السابقة">' + SVG.chevRight + '</button>' +
          '<button class="pd-nav pd-nav-next" type="button" data-slot-nav="1" aria-label="الصورة التالية">' + SVG.chevLeft + '</button>' +
        '</div>' +
        '<div class="pd-thumbs" id="pdThumbs" role="tablist" aria-label="صور ' + esc(nounOf(p)) + '">' +
          slots.map(function (s, i) {
            return '<button class="pd-thumb' + (i === 0 ? " is-on" : "") + '" type="button" role="tab" aria-selected="' + (i === 0) + '" data-slot="' + i + '" title="' + esc(s.title) + '">' +
              '<span class="pd-thumb-art" data-slot-art="' + i + '"></span>' +
              '<span class="pd-thumb-cap">' + esc(s.title) + '</span>' +
              (i === 0 ? '' : '<span class="pd-thumb-tag">توضيحي</span>') +
            '</button>';
          }).join("") +
        '</div>' +
        '<p class="pd-gallery-note">' + SVG.spark + '<span>' + thisNoun + ' له ' + slots.length + ' صور. الصور من الثانية إلى الرابعة <b>توضيحية حالياً</b> وسنستبدلها بصور المنتج الحقيقية فور توفّرها.</span></p>' +
      '</div>' +

      /* ===== عمود المعلومات (النصف الآخر) ===== */
      '<div class="pd-info">' +
        '<div class="pd-tools">' +
          '<button class="pd-tool pd-wish" type="button" data-wish="' + p.id + '" aria-pressed="' + (liked ? "true" : "false") + '">' + SVG.heart + '<span><b>المفضلة</b>أضف إلى قائمة الأمنيات</span></button>' +
          '<button class="pd-tool pd-share" type="button" data-share="' + p.id + '">' + SVG.share + '<span><b>شارك</b>أرسل الرابط لصديق</span></button>' +
        '</div>' +

        '<h1 class="pd-name">' + esc(p.name) + '</h1>' +

        '<div class="pd-tags">' +
          badgeHtml(p) +
          '<span class="pd-size">' + esc(p.size) + '</span>' +
        '</div>' +

        '<p class="pd-desc">' + esc(p.desc) + '</p>' +
        '<button class="pd-more" type="button" data-story-open>' + SVG.spark + '<span>اعرف قصته</span></button>' +

        '<div class="pd-rating">' + starsHtml(p.rating) +
          '<b>' + p.rating + '</b>' +
          '<span class="pd-reviews"><button type="button" class="pd-reviews-link" data-reviews-jump>' + p.reviews + ' تقييماً</button></span>' +
          '<span class="pd-sales">· ' + p.sales + ' عملية شراء</span>' +
        '</div>' +

        '<div class="pd-deal">' +
          '<div class="pd-prices">' +
            '<span class="pd-price-now">' + moneyHtml(p.price) + '</span>' +
            '<span class="pd-price-old">' + money(p.oldPrice) + '</span>' +
          '</div>' +
          (saved > 0 ? '<span class="pd-save">' + SVG.spark + '<b>توفير ' + money(saved) + '</b><em>(' + pct + '%)</em></span>' : '') +
        '</div>' +

        '<div class="pd-stock ' + sInfo.cls + '">' +
          '<div class="pd-stock-top"><span class="pd-stock-text">' + sInfo.text + '</span><span class="pd-stock-hint">' + sInfo.hint + '</span></div>' +
          '<span class="pd-stock-bar"><i style="width:' + stockPct + '%"></i></span>' +
        '</div>' +

        '<div class="pd-buy">' +
          '<div class="pd-qty" role="group" aria-label="الكمية">' +
            '<button type="button" data-qty="-1" aria-label="تقليل الكمية">−</button>' +
            '<input id="pdQty" type="text" inputmode="numeric" value="1" readonly aria-label="الكمية المطلوبة">' +
            '<button type="button" data-qty="1" aria-label="زيادة الكمية">+</button>' +
          '</div>' +
          '<button class="btn-cart pd-add" type="button" data-add="' + p.id + '">' + SVG.cart + '<span>أضف للعربة</span></button>' +
        '</div>' +
        '<p class="pd-total" id="pdTotal"></p>' +

        '<ul class="pd-perks">' +
          '<li>توصيل مجاني للطلبات فوق ' + money(300) + '</li>' +
          '<li>منتج أصلي 100% مع ضمان الاستبدال</li>' +
          '<li>عيّنات مجانية مع كل طلب</li>' +
        '</ul>' +
      '</div>' +
    '</div>';

    renderShot(p, slots);
    paintThumbs(p, slots);
    updateQty(p);
    document.title = p.name + " — أطياب الجاسم";
  }

  /* ---------- الصورة الكبيرة ---------- */
  function renderShot(p, slots) {
    var slot = slots[state.slot] || slots[0];
    var shot = document.getElementById("pdShot");
    if (!shot) return;
    shot.classList.toggle("is-mock", !slot.isPhoto);
    shot.innerHTML = slot.isPhoto
      ? '<img class="pd-photo" id="pdPhoto" alt="' + esc(nounOf(p)) + ' ' + esc(p.name) + '" src="' + esc(slot.src || "") + '"' +
          (slot.fallback ? ' data-fallback="' + esc(slot.fallback) + '"' : '') + '>'
      : '<div class="pd-mock" data-mock="' + slot.mock + '" role="img" aria-label="صورة توضيحية: ' + esc(slot.title) + '">' +
          MOCKS[slot.mock] +
          '<span class="pd-mock-cap">' + esc(slot.title) + '</span>' +
          '<span class="pd-mock-note">صورة توضيحية — تُستبدل بصورة حقيقية قريباً</span>' +
        '</div>';

    var img = document.getElementById("pdPhoto");
    if (img && slot.src) {
      img.addEventListener("error", function () {
        var fb = img.getAttribute("data-fallback");
        if (fb && !img.dataset.swapped) { img.dataset.swapped = "1"; img.src = fb; return; }
        shot.classList.add("is-mock");
        shot.innerHTML = '<div class="pd-mock" data-mock="' + slot.mock + '" role="img" aria-label="صورة توضيحية">' +
          MOCKS[slot.mock] + '<span class="pd-mock-cap">' + esc(slot.title) + '</span>' +
          '<span class="pd-mock-note">صورة توضيحية — تُستبدل بصورة حقيقية قريباً</span></div>';
      });
    }
    var count = document.getElementById("pdCount");
    if (count) count.textContent = String(state.slot + 1);
  }

  /* ---------- المصغّرات ---------- */
  function paintThumbs(p, slots) {
    slots.forEach(function (s, i) {
      var art = document.querySelector('[data-slot-art="' + i + '"]');
      if (!art) return;
      art.innerHTML = '<span class="pd-thumb-mock">' + MOCKS[s.mock] + '</span>';
      art.classList.add("is-mock");
      if (!s.src) return;
      var probe = new Image();
      probe.onload = function () {
        art.classList.remove("is-mock");
        art.innerHTML = '<img src="' + esc(s.src) + '" alt="' + esc(s.title) + '" loading="lazy">';
      };
      probe.src = s.src;
    });
  }

  function setSlot(p, index, slots) {
    var n = slots.length;
    state.slot = ((index % n) + n) % n;
    Array.prototype.slice.call(document.querySelectorAll(".pd-thumb")).forEach(function (btn) {
      var on = Number(btn.getAttribute("data-slot")) === state.slot;
      btn.classList.toggle("is-on", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });
    renderShot(p, slots);
  }

  /* ---------- الكمية ---------- */
  function updateQty(p) {
    var input = document.getElementById("pdQty");
    if (input) input.value = String(state.qty);
    var minus = document.querySelector('.pd-qty [data-qty="-1"]');
    var plus = document.querySelector('.pd-qty [data-qty="1"]');
    var max = Math.max(1, Math.min(p.stock || 1, 10));
    var total = document.getElementById("pdTotal");
    if (total) total.innerHTML = 'الإجمالي: <b>' + money(p.price * state.qty) + '</b>' + (p.oldPrice ? ' <s>' + money(p.oldPrice * state.qty) + '</s>' : '');
    if (minus) minus.disabled = state.qty <= 1;
    if (plus) {
      plus.disabled = state.qty >= max;
      plus.title = plus.disabled ? "أقصى كمية متاحة: " + max : "";
    }
  }

  function changeQty(p, delta) {
    var max = Math.max(1, Math.min(p.stock || 1, 10));
    var next = Math.min(max, Math.max(1, state.qty + delta));
    if (next === state.qty && delta > 0) window.Atyab.toast("أقصى كمية متاحة: " + max);
    state.qty = next;
    updateQty(p);
  }

  /* ---------- المشاركة ---------- */
  function share(p) {
    var url = window.AtyabRouter ? window.AtyabRouter.shareUrl(p.id) : (window.location.href || "");
    var noun = nounOf(p);
    var title = noun + " " + p.name + " — أطياب الجاسم";
    var text = "شاهد " + p.name + " بسعر " + money(p.price);
    if (navigator.share) {
      navigator.share({ title: title, text: text, url: url }).catch(function () {});
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        window.Atyab.toast("تم نسخ رابط " + (p.kindLabel ? "البخور" : "العطر"));
      }, function () { window.Atyab.toast(url); });
      return;
    }
    window.Atyab.toast(url);
  }

  /* ---------- نافذة «اعرف قصته» ---------- */
  function storyHtml(p) {
    var n = p.notes || {};
    var cat = catalogOf(p);
    var notesTitle = (cat && cat.notesTitle) || "الهرم العطري";
    var notes = [["المقدمة", n.top], ["القلب", n.heart], ["القاعدة", n.base]].filter(function (row) { return row[1]; });
    var saved = Math.max(0, (p.oldPrice || 0) - p.price);
    return '' +
      '<div class="story-hero">' +
        '<div class="story-art">' + MOCKS[p.kindLabel ? "burner" : "bottle"] + '</div>' +
        '<div class="story-head">' +
          '<span class="pd-crumb">' + esc(collectionLabel(p)) + '</span>' +
          '<h3>' + esc(p.name) + '</h3>' +
          '<div class="story-tags">' +
            badgeHtml(p) +
            '<span class="pd-size">' + esc(p.size) + '</span>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<p class="story-text">' + esc(p.story || p.desc) + '</p>' +
      (notes.length ? '<div class="story-notes"><h4>' + esc(notesTitle) + '</h4>' + notes.map(function (row) {
        return '<div class="story-note"><span class="story-note-k">' + esc(row[0]) + '</span><span class="story-note-v">' + esc(row[1]) + '</span></div>';
      }).join("") + '</div>' : '') +
      '<div class="story-facts">' +
        '<div class="story-fact"><span>التقييم</span><b>' + p.rating + ' / 5</b></div>' +
        '<div class="story-fact"><span>عدد المقيّمين</span><b>' + p.reviews + '</b></div>' +
        '<div class="story-fact"><span>الكمية المتبقية</span><b>' + p.stock + ' قطعة</b></div>' +
        (saved > 0 ? '<div class="story-fact"><span>توفيرك</span><b class="is-save">' + money(saved) + '</b></div>' : '') +
      '</div>' +
      '<p class="story-foot">«' + esc(p.name) + '» من إنتاج أطياب الجاسم — يُعبَّأ ويُغلَّف يدوياً في الرياض.</p>';
  }

  function openStory(p) {
    var body = document.getElementById("storyBody");
    var title = document.getElementById("storyTitle");
    if (title) title.textContent = "قصة " + nounOf(p) + " «" + p.name + "»";
    if (body) body.innerHTML = storyHtml(p);
    if (window.Atyab && window.Atyab.openScreen) window.Atyab.openScreen("storyScreen");
  }

  /* ---------- التوصيلات (مرة واحدة فقط) ---------- */
  var slotsCache = [];
  var productCache = null;

  function bindView() {
    view.addEventListener("click", function (e) {
      var p = productCache;
      if (!p) return;
      var slots = slotsCache;

      var nav = e.target.closest("[data-slot-nav]");
      if (nav) { setSlot(p, state.slot + Number(nav.getAttribute("data-slot-nav")), slots); return; }

      var thumb = e.target.closest(".pd-thumb");
      if (thumb) { setSlot(p, Number(thumb.getAttribute("data-slot")), slots); return; }

      var qty = e.target.closest("[data-qty]");
      if (qty) { changeQty(p, Number(qty.getAttribute("data-qty"))); return; }

      var story = e.target.closest("[data-story-open]");
      if (story) { openStory(p); return; }

      var jump = e.target.closest("[data-reviews-jump]");
      if (jump) {
        e.preventDefault();
        var box = document.getElementById("reviewsProduct");
        if (box) {
          try { box.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (err) { box.scrollIntoView(); }
        }
        return;
      }

      var wish = e.target.closest("[data-wish]");
      if (wish) {
        var on = window.Atyab.wishlist.toggle(p.id);
        wish.setAttribute("aria-pressed", on ? "true" : "false");
        wish.classList.remove("is-pop");
        void wish.offsetWidth;
        wish.classList.add("is-pop");
        window.Atyab.toast(on ? "أُضيف إلى المفضلة" : "أُزيل من المفضلة");
        return;
      }

      var shareBtn = e.target.closest("[data-share]");
      if (shareBtn) { share(p); return; }

      var add = e.target.closest("[data-add]");
      if (add) {
        document.dispatchEvent(new CustomEvent("atyab:add-to-cart", { detail: { id: p.id, qty: state.qty } }));
        window.Atyab.toast("أُضيفت " + state.qty + " × «" + p.name + "» إلى العربة");
        return;
      }
    });

    /* لوحة المفاتيح: الأسهم تتنقّل بين صور العطر */
    view.addEventListener("keydown", function (e) {
      var p = productCache;
      if (!p) return;
      if (e.key === "ArrowLeft") setSlot(p, state.slot + 1, slotsCache);
      else if (e.key === "ArrowRight") setSlot(p, state.slot - 1, slotsCache);
    });
  }

  /* ---------- المسار ---------- */
  /* زر «عد…» يتغيّر حسب مصدر الزيارة (نتائج البحث أو قائمة الكتالوج)،
     وقد يزور العميل نفس المنتج من مصدرين، لذلك نُحدّثه حتى لو لم نُعِد بناء الصفحة */
  function syncBackLink(p) {
    var el = document.getElementById("pdBack");
    if (!el) return;
    var info = backInfo(p);
    el.setAttribute("href", info.href);
    var label = el.querySelector("span");
    if (label) label.textContent = info.label;
  }

  function showProduct(id) {
    var p = window.ATYAB_byId ? window.ATYAB_byId(id) : null;
    if (!p) {
      productCache = null;
      var back = cameFromSearch() ? "#search" : "#perfumes";
      view.innerHTML = '<div class="pd-top"><a class="pd-back" href="' + back + '">' + SVG.back + '<span>' +
        (cameFromSearch() ? "عد لنتائج البحث" : "عد لتصفح المنتجات") + '</span></a></div>' +
        '<p class="grid-empty">لم نجد هذا المنتج. <a href="#perfumes" class="gold-text">تصفّح كل المنتجات</a></p>';
      document.title = "المنتج غير موجود — أطياب الجاسم";
      return;
    }
    if (state.id === p.id && view.querySelector(".pd-main")) { syncBackLink(p); return; } /* لا نُعيد البناء بلا داعٍ */
    render(p);
  }

  if (window.AtyabRouter) {
    window.AtyabRouter.onChange(function (route) {
      if (route.name === "product") showProduct(route.id);
    });
    /* ملفات src/ تُحمَّل خارجياً، فقد يُطبَّق المسار قبل وصول هذا السكربت.
       لذا نُزامن مرة عند التحميل مباشرة (يفتح رابط المشاركة #product/<id> بشكل صحيح). */
    var initial = window.AtyabRouter.current();
    if (initial.name === "product") showProduct(initial.id);
  }

  /* تغيير العملة (أو اللغة فيتغيّر رمزها) → إعادة رسم الأسعار مع الحفاظ على الصورة والكمية */
  var lastMoney = window.Atyab.money.code() + "|" + window.Atyab.money.symbol();
  function syncPrices() {
    var now = window.Atyab.money.code() + "|" + window.Atyab.money.symbol();
    if (now === lastMoney) return;
    lastMoney = now;
    if (!productCache) return;
    var slot = state.slot;
    var qty = state.qty;
    render(productCache);
    state.qty = qty;
    setSlot(productCache, slot, slotsCache);
    updateQty(productCache);
  }
  document.addEventListener("atyab:profile", syncPrices);
  document.addEventListener("atyab:lang", syncPrices);

  /* مزامنة القلب مع أي تغيير في المفضلة */
  document.addEventListener("atyab:wishlist", function () {
    Array.prototype.slice.call(view.querySelectorAll("[data-wish]")).forEach(function (btn) {
      btn.setAttribute("aria-pressed", window.Atyab.wishlist.has(btn.getAttribute("data-wish")) ? "true" : "false");
    });
  });
})();

