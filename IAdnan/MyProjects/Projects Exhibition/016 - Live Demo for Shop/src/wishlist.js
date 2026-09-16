/* ============================================================
   أطياب الجاسم — صفحة قائمة الأمنيات (#wishlist)

   كل منتج يُوضع عليه قلب (في القائمة أو البحث أو صفحة المنتج) يُحفظ
   معرّفه في localStorage تحت «atyab-wishlist» عبر window.Atyab.wishlist
   (في src/site.js)، وهذه الصفحة تعرضه مع خيار الإزالة.

   التصميم: نفس تصميم صفحة عربة التسوق (#cart) — نفس الهيكل ونفس
   الأصناف (ct-*) — لكن بلا فاتورة: العمود الجانبي ملخّص + اقتراحات.
   أُضيفت أصناف wl-* للخصوصيات فقط (شارة «في العربة»، المخزون، الاقتراحات).

   صفحة الأمنيات للقراءة والعرض فقط — لا تُخزّن شيئاً بنفسها.
   ============================================================ */
(function () {
  "use strict";

  var view = document.getElementById("wishlistView");
  if (!view) return;

  /* عدد الاقتراحات في العمود الجانبي */
  var SUGGEST_COUNT = 3;

  /* ---------- أيقونات ---------- */
  var SVG = {
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13"/><path d="m12 5 7 7-7 7"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16"/><path d="M9.5 7V4.8h5V7"/><path d="M6.4 7l.9 12.2a1.8 1.8 0 0 0 1.8 1.6h5.8a1.8 1.8 0 0 0 1.8-1.6L17.6 7"/><path d="M10.4 11v6M13.6 11v6"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2.2l2 11.2a2 2 0 0 0 2 1.6h8.1a2 2 0 0 0 2-1.6L21 8H6"/><circle cx="10" cy="20" r="1.4"/><circle cx="17.6" cy="20" r="1.4"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.4 4.7 13.3a4.6 4.6 0 0 1 0-6.5 4.6 4.6 0 0 1 6.5 0l.8.8.8-.8a4.6 4.6 0 0 1 6.5 0 4.6 4.6 0 0 1 0 6.5Z"/></svg>',
    heartFill: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.4 4.7 13.3a4.6 4.6 0 0 1 0-6.5 4.6 4.6 0 0 1 6.5 0l.8.8.8-.8a4.6 4.6 0 0 1 6.5 0 4.6 4.6 0 0 1 0 6.5Z"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.6 4.6 4.4L19 6.6"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.4"/><path d="M12 7.6h.01"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5 13.8 9 19 10.8 13.8 12.6 12 18l-1.8-5.4L5 10.8 10.2 9z"/><path d="M18.5 17.2l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/></svg>'
  };

  /* ---------- أدوات ---------- */
  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function money(sar) { return window.Atyab.money.format(sar); }
  function moneyHtml(sar) { return window.Atyab.money.html(sar); }

  function catalogOf(p) {
    return window.ATYAB_catalogOf ? window.ATYAB_catalogOf(p.id) : null;
  }

  function nounOf(p) {
    var cat = catalogOf(p);
    return (cat && cat.noun) || "عطر";
  }

  function collectionLabel(p) {
    var cat = catalogOf(p);
    var list = (cat && cat.collections) || window.ATYAB_COLLECTIONS || [];
    for (var i = 0; i < list.length; i++) if (list[i].key === p.collection) return list[i].label;
    return (cat && cat.collectionFallback) || "عطورنا";
  }

  /* منتجات القائمة (نتجاهل أي معرّف لم يعد له منتج) */
  function rows() {
    var out = [];
    window.Atyab.wishlist.get().forEach(function (id) {
      var p = window.ATYAB_byId ? window.ATYAB_byId(id) : null;
      if (p) out.push(p);
    });
    return out;
  }

  function sum(list) {
    var total = 0, before = 0;
    list.forEach(function (p) {
      total += p.price;
      before += (p.oldPrice || p.price);
    });
    return { total: total, before: before, saved: Math.max(0, before - total) };
  }

  /* حالة المخزون (نفس دلالات صفحة المنتج) */
  function stockHtml(p) {
    var stock = typeof p.stock === "number" ? p.stock : 10;
    if (stock <= 0) return '<span class="ct-badge wl-stock is-out">نفد المخزون</span>';
    if (stock <= 5) return '<span class="ct-badge wl-stock is-low">آخر ' + stock + ' قطع</span>';
    return '<span class="ct-badge wl-stock is-ok">متوفر الآن</span>';
  }

  /* ---------- الهيكل العام (نفس صفحة العربة) ---------- */
  function topHtml() {
    return '' +
      '<div class="ct-top">' +
        '<a class="ct-back" href="#perfumes" data-page="perfumes">' + SVG.back + '<span>متابعة التسوق</span></a>' +
        '<span class="ct-crumb">حسابي / <b>قائمة الأمنيات</b></span>' +
      '</div>' +
      '<header class="ct-head">' +
        '<span class="eyebrow">حسابي</span>' +
        '<h1>قائمة <span class="gold-text">الأمنيات</span></h1>' +
        '<p class="ct-sub">كل منتج وضعت عليه قلباً محفوظ هنا على جهازك — تصفّحه وقتما تشاء، أضف ما تريد إلى العربة، وأزل ما لم يعد يعجبك.</p>' +
      '</header>';
  }

  function emptyHtml() {
    return '' +
      '<div class="ct-empty wl-empty">' +
        '<span class="ct-empty-ic">' + SVG.heartFill + '</span>' +
        '<h3>قائمة الأمنيات فارغة</h3>' +
        '<p>لم تضع قلباً على أي منتج بعد. اضغط على القلب أعلى صورة العطر أو البخور ليُحفظ هنا، فيكون جاهزاً بين يديك في زيارتك القادمة.</p>' +
        '<div class="wl-empty-actions">' +
          '<a class="btn-primary" href="#perfumes" data-page="perfumes">تصفّح العطور</a>' +
          '<a class="btn-ghost" href="#incense" data-page="incense">تصفّح البخور</a>' +
        '</div>' +
      '</div>';
  }

  /* ---------- قطعة داخل القائمة (نفس بطاقة العربة بلا عدّاد كمية) ---------- */
  function itemHtml(p) {
    var pct = p.oldPrice && p.oldPrice > p.price ? Math.round((p.oldPrice - p.price) / p.oldPrice * 100) : 0;
    var savings = p.oldPrice && p.oldPrice > p.price ? p.oldPrice - p.price : 0;
    var meta = [p.size, p.kindLabel || p.genderLabel, collectionLabel(p)].filter(Boolean).join(" · ");
    var inCart = window.Atyab.cart.has(p.id);

    return '' +
      '<article class="ct-item" data-id="' + p.id + '">' +
        '<a class="ct-thumb" href="#product/' + p.id + '" aria-label="عرض تفاصيل ' + esc(p.name) + '">' +
          '<img src="' + esc(p.image) + '" alt="' + esc(nounOf(p)) + ' ' + esc(p.name) + '"' + (p.placeholder ? ' data-fallback="' + esc(p.placeholder) + '"' : '') + '>' +
          (p.offer ? '<span class="ct-thumb-off">' + esc(p.offer) + '</span>' : '') +
        '</a>' +
        '<div class="ct-body">' +
          '<div class="ct-line1">' +
            '<h3 class="ct-name"><a href="#product/' + p.id + '">' + esc(p.name) + '</a></h3>' +
            (inCart ? '<span class="wl-incart">' + SVG.check + 'في العربة</span>' : '') +
          '</div>' +
          '<p class="ct-meta">' + esc(meta) + '</p>' +
          '<div class="ct-badges">' +
            (pct > 0 ? '<span class="ct-badge ct-badge-pct">نسبة الخصم ' + pct + '%</span>' : '') +
            (savings > 0 ? '<span class="ct-badge ct-badge-save">توفير ' + money(savings) + '</span>' : '') +
            stockHtml(p) +
          '</div>' +
          '<div class="ct-actions">' +
            '<button class="wl-add" type="button" data-wl-add="' + p.id + '">' + SVG.cart + '<span>' + (inCart ? 'أضف المزيد' : 'أضف للعربة') + '</span></button>' +
            '<div class="ct-money">' +
              '<span class="ct-line-total">' + moneyHtml(p.price) + '</span>' +
              (savings > 0 ? '<span class="ct-line-old">' + money(p.oldPrice) + '</span>' : '') +
            '</div>' +
            '<button class="ct-remove" type="button" data-wl-remove="' + p.id + '" aria-label="إزالة ' + esc(p.name) + ' من قائمة الأمنيات" title="إزالة من القائمة">' +
              SVG.trash + '<span>إزالة</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function panelHtml(list) {
    return '' +
      '<div class="ct-panel">' +
        '<div class="ct-panel-head">' +
          '<h2>قطعك في القائمة <span class="ct-count">' + list.length + ' منتج</span></h2>' +
          '<button class="ct-clear" type="button" data-wl-clear>' + SVG.trash + '<span>تفريغ القائمة</span></button>' +
        '</div>' +
        '<div class="ct-items">' + list.map(itemHtml).join("") + '</div>' +
        '<p class="ct-foot-note">' + SVG.info + '<span>القائمة محفوظة على جهازك أنت فقط (لا نحتاج حساباً ولا نُرسلها لأي سيرفر). الأسعار بالريال السعودي وتُحوَّل تلقائياً حسب عملتك المختارة في <a href="#profile" data-page="profile">الملف الشخصي</a>.</span></p>' +
      '</div>';
  }

  /* ---------- العمود الجانبي: ملخّص + اقتراحات (بلا فاتورة) ---------- */
  function summaryHtml(list, t) {
    return '' +
      '<div class="ct-card wl-sum">' +
        '<div class="ct-inv-head">' +
          '<div>' +
            '<span class="ct-inv-kicker">ملخّص</span>' +
            '<h3>قائمة الأمنيات</h3>' +
          '</div>' +
          '<span class="ct-inv-no" title="عدد المنتجات المحفوظة"><b>♥</b>' + list.length + '</span>' +
        '</div>' +
        '<ul class="ct-lines">' +
          '<li><span>عدد المنتجات</span><b>' + list.length + '</b></li>' +
          '<li class="is-vat"><span>القيمة الإجمالية</span><b>' + money(t.before) + '</b></li>' +
          (t.saved > 0 ? '<li class="is-cut"><span>مجموع التوفير</span><b>− ' + money(t.saved) + '</b></li>' : '') +
        '</ul>' +
        '<div class="ct-total" role="status" aria-live="polite">' +
          '<span>' + (t.saved > 0 ? 'التكلفة بعد العروض' : 'التكلفة') + '</span>' +
          '<b>' + moneyHtml(t.total) + '</b>' +
        '</div>' +
        (t.saved > 0 ? '<p class="ct-saved">' + SVG.spark + '<span>وفّرت من هذه القائمة <b>' + money(t.saved) + '</b></span></p>' : '') +
        '<button class="wl-add-all" type="button" data-wl-add-all>' + SVG.cart + '<span>أضف كل القطع للعربة</span></button>' +
        '<div class="wl-links">' +
          '<a class="wl-link" href="#perfumes" data-page="perfumes">العطور</a>' +
          '<a class="wl-link" href="#incense" data-page="incense">البخور</a>' +
          '<a class="wl-link" href="#profile" data-page="profile">حسابي</a>' +
        '</div>' +
        '<p class="wl-hint">' + SVG.info + '<span>الأسعار قبل الشحن والضريبة — تظهر كاملة في <a href="#cart" data-page="cart">عربة التسوق</a>.</span></p>' +
      '</div>';
  }

  /* اقتراحات: الأكثر مبيعاً مما ليس في القائمة */
  function suggestions(list) {
    var owned = {};
    list.forEach(function (p) { owned[p.id] = true; });
    var pool = [];
    (window.ATYAB_CATALOG_LIST || []).forEach(function (cat) {
      (cat.items || []).forEach(function (p) { if (!owned[p.id]) pool.push(p); });
    });
    pool.sort(function (a, b) { return b.sales - a.sales; });
    return pool.slice(0, SUGGEST_COUNT);
  }

  function suggestHtml(list) {
    var picks = suggestions(list);
    if (!picks.length) return "";
    return '' +
      '<div class="ct-card wl-sug">' +
        '<h3>' + SVG.heart + '<span>قد يعجبك أيضاً</span></h3>' +
        '<p class="wl-sug-sub">الأكثر مبيعاً في المتجر — ضع قلباً ليُضاف إلى قائمتك.</p>' +
        '<ul class="wl-sug-list">' +
          picks.map(function (p) {
            return '<li class="wl-sug-item" data-id="' + p.id + '">' +
              '<a class="wl-sug-thumb" href="#product/' + p.id + '" aria-label="عرض ' + esc(p.name) + '">' +
                '<img src="' + esc(p.image) + '" alt="' + esc(nounOf(p)) + ' ' + esc(p.name) + '"' + (p.placeholder ? ' data-fallback="' + esc(p.placeholder) + '"' : '') + '>' +
              '</a>' +
              '<div class="wl-sug-body">' +
                '<a class="wl-sug-name" href="#product/' + p.id + '">' + esc(p.name) + '</a>' +
                '<span class="wl-sug-price">' + moneyHtml(p.price) + '</span>' +
              '</div>' +
              '<button class="wl-like" type="button" data-wl-like="' + p.id + '" aria-label="أضف ' + esc(p.name) + ' إلى قائمة الأمنيات" title="أضف إلى قائمة الأمنيات">' + SVG.heart + '</button>' +
            '</li>';
          }).join("") +
        '</ul>' +
      '</div>';
  }

  /* ---------- الرسم ---------- */
  function render() {
    var list = rows();
    if (!list.length) {
      view.innerHTML = topHtml() + emptyHtml();
      return;
    }
    var t = sum(list);
    view.innerHTML = topHtml() +
      '<div class="ct-grid">' +
        '<div class="ct-main">' + panelHtml(list) + '</div>' +
        '<aside class="ct-aside">' + summaryHtml(list, t) + suggestHtml(list) + '</aside>' +
      '</div>';
    bindImages();
  }

  /* عند فشل صورة المنتج نجرب البديل، ثم نُخفي الصورة بأمان */
  function bindImages() {
    Array.prototype.slice.call(view.querySelectorAll("img")).forEach(function (img) {
      img.addEventListener("error", function () {
        var fb = img.getAttribute("data-fallback");
        if (fb && !img.dataset.swapped) { img.dataset.swapped = "1"; img.src = fb; return; }
        img.style.visibility = "hidden";
      });
    });
  }

  /* ---------- الأحداث ---------- */
  function addToCart(id, quiet) {
    var p = window.ATYAB_byId ? window.ATYAB_byId(id) : null;
    var res = window.Atyab.cart.add(id, 1);
    if (!res || !res.ok) return;
    if (res.limited) window.Atyab.toast("أقصى كمية متاحة لـ«" + (p ? p.name : "المنتج") + "»");
    else if (!quiet) window.Atyab.toast("أُضيف «" + (p ? p.name : "المنتج") + "» إلى العربة");
  }

  view.addEventListener("click", function (e) {
    var target = e.target;
    if (!target || !target.closest) return;
    var wish = window.Atyab.wishlist;

    var add = target.closest("[data-wl-add]");
    if (add) {
      addToCart(Number(add.getAttribute("data-wl-add")));
      return;
    }

    var remove = target.closest("[data-wl-remove]");
    if (remove) {
      var rid = Number(remove.getAttribute("data-wl-remove"));
      var rp = window.ATYAB_byId ? window.ATYAB_byId(rid) : null;
      wish.remove(rid);
      window.Atyab.toast(rp ? "أُزيل «" + rp.name + "» من قائمة الأمنيات" : "أُزيل من قائمة الأمنيات");
      return;
    }

    if (target.closest("[data-wl-clear]")) {
      var n = rows().length;
      wish.clear();
      window.Atyab.toast(n > 0 ? "تم تفريغ قائمة الأمنيات" : "القائمة فارغة أصلاً");
      render();
      return;
    }

    if (target.closest("[data-wl-add-all]")) {
      var list = rows();
      if (!list.length) { window.Atyab.toast("القائمة فارغة"); return; }
      var added = 0, blocked = 0;
      list.forEach(function (p) {
        var res = window.Atyab.cart.add(p.id, 1);
        if (res && res.ok) { added++; if (res.limited) blocked++; }
      });
      window.Atyab.toast(blocked
        ? "أُضيفت " + added + " قطعة — وبعضها وصل لأقصى كمية متاحة"
        : "أُضيفت كل القطع (" + added + ") إلى العربة");
      render();
      return;
    }

    var like = target.closest("[data-wl-like]");
    if (like) {
      var lid = Number(like.getAttribute("data-wl-like"));
      var lp = window.ATYAB_byId ? window.ATYAB_byId(lid) : null;
      wish.add(lid);
      window.Atyab.toast(lp ? "أُضيف «" + lp.name + "» إلى قائمة الأمنيات" : "أُضيف إلى قائمة الأمنيات");
      return;
    }
  });

  /* ---------- مزامنة ---------- */
  document.addEventListener("atyab:wishlist", function () {
    if (window.AtyabRouter && window.AtyabRouter.current().name !== "wishlist") return;
    render();
  });

  document.addEventListener("atyab:cart", function () {
    if (window.AtyabRouter && window.AtyabRouter.current().name !== "wishlist") return;
    render();
  });

  /* تغيير العملة (أو اللغة فيتغيّر رمزها) → تُحدَّث الأسعار فوراً */
  var lastMoney = window.Atyab.money.code() + "|" + window.Atyab.money.symbol();
  function syncPrices() {
    var now = window.Atyab.money.code() + "|" + window.Atyab.money.symbol();
    if (now === lastMoney) return;
    lastMoney = now;
    if (window.AtyabRouter && window.AtyabRouter.current().name !== "wishlist") return;
    render();
  }
  document.addEventListener("atyab:profile", syncPrices);
  document.addEventListener("atyab:lang", syncPrices);

  window.addEventListener("storage", function (e) {
    if (e.key === "atyab-wishlist" && window.AtyabRouter && window.AtyabRouter.current().name === "wishlist") render();
  });

  /* ---------- عنوان التبويب + إبراز زر «حسابي» ----------
     لا نعتمد على ترتيب تحميل ملفات src/: نُعيد العنوان الطبيعي للمسار
     الحالي فقط إذا كان عنواننا هو المعروض فعلاً (منطق لا يعتمد على الترتيب). */
  var WISH_TITLE = "قائمة الأمنيات — أطياب الجاسم";
  var DEFAULT_TITLE = document.title;

  function naturalTitle(route) {
    if (route.name === "listing") {
      var cat = window.ATYAB_catalog ? window.ATYAB_catalog(route.catalog) : null;
      return "أطياب الجاسم — " + (cat ? cat.label : "العطور");
    }
    if (route.name === "product") {
      var p = window.ATYAB_byId ? window.ATYAB_byId(route.id) : null;
      if (p) return p.name + " — أطياب الجاسم";
    }
    if (route.name === "wishlist") return WISH_TITLE;
    if (route.name === "contact") return "تواصل معنا — أطياب الجاسم";
    if (route.name === "profile") return "ملفي الشخصي — أطياب الجاسم";
    if (route.name === "cart") return "عربة التسوق — أطياب الجاسم";
    if (route.name === "search") return "أطياب الجاسم — البحث";
    return DEFAULT_TITLE;
  }

  function syncChrome(route) {
    if (route.name === "wishlist") document.title = WISH_TITLE;
    else if (document.title === WISH_TITLE) document.title = naturalTitle(route);

    var btn = document.getElementById("profileBtn");
    if (btn) {
      if (route.name === "wishlist") btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    }
  }

  function sync() {
    var route = window.AtyabRouter ? window.AtyabRouter.current() : null;
    if (!route) return;
    if (route.name === "wishlist") render();
    syncChrome(route);
  }

  if (window.AtyabRouter) {
    window.AtyabRouter.onChange(function (route) {
      if (route.name === "wishlist") render();
      syncChrome(route);
    });
    sync();
  } else {
    render();
  }
})();
