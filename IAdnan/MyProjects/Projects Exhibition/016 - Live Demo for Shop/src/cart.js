/* ============================================================
   أطياب الجاسم — صفحة عربة التسوق + الفاتورة (#cart)
   تُبنى كاملة من هنا، وتُعرض داخل #cartView
   (الهيدر والفوتر مشتركان من index.html).

   اليمين  : مستطيل كبير (حتى ~70%) يحتوي القطع: صورة + معلومات + سعر
             + نسبة الخصم + اسم العرض + زرّا (− / +) للحذف والإضافة.
   اليسار  : معلومات الفاتورة + زر «إرسال الفاتورة» ← ثم **كوبون الخصم**
             ← ثم اختيار طريقة الدفع + «إتمام الدفع» (رسالة: لا يمكن الدفع
             الآن — تجريبي). ★ ترتيب مقصود: الكوبون قبل زر الدفع حتى يرى
             العميل خصمه في الإجمالي قبل أن يضغط «إتمام الدفع».

   المصدر: window.Atyab.cart (في src/site.js) — الأسعار بالريال دائماً.
   ============================================================ */
(function () {
  "use strict";

  var view = document.getElementById("cartView");
  if (!view) return;

  /* ---------- إعدادات ---------- */
  var FREE_SHIP_OVER = 300;   /* الشحن مجاني فوق هذا المبلغ (بالريال) */
  var SHIP_FEE = 25;          /* قيمة الشحن (بالريال) */
  var VAT_RATE = 0.15;        /* ضريبة القيمة المضافة (مضمّنة في الأسعار) */

  /* أكواد الكوبونات — تجريبية (تُطبَّق على المبلغ بعد خصم العروض) */
  var COUPONS = {
    ATYAB10:   { type: "percent",  value: 10, label: "خصم 10% على الفاتورة" },
    WELCOME15: { type: "percent",  value: 15, label: "خصم العميل الجديد 15%" },
    SHIPFREE:  { type: "shipping", value: 0,  label: "توصيل مجاني" },
    RAMADAN20: { type: "percent",  value: 20, label: "عرض رمضان — خصم 20%" }
  };

  var PAY_METHODS = [
    { key: "",         label: "— اختر طريقة الدفع —" },
    { key: "mada",     label: "بطاقة مدى" },
    { key: "visa",     label: "فيزا / ماستركارد" },
    { key: "applepay", label: "Apple Pay" },
    { key: "stcpay",   label: "STC Pay" },
    { key: "transfer", label: "تحويل بنكي" },
    { key: "cod",      label: "الدفع عند الاستلام" }
  ];

  var state = {
    pay: "",
    couponInput: "",
    couponMsg: null,   /* { tone: "ok" | "bad", text } */
    notice: null,      /* { tone, where: "invoice" | "pay", title, text } */
    invoice: ""
  };

  /* ---------- أيقونات ---------- */
  var SVG = {
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13"/><path d="m12 5 7 7-7 7"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16"/><path d="M9.5 7V4.8h5V7"/><path d="M6.4 7l.9 12.2a1.8 1.8 0 0 0 1.8 1.6h5.8a1.8 1.8 0 0 0 1.8-1.6L17.6 7"/><path d="M10.4 11v6M13.6 11v6"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2.2l2 11.2a2 2 0 0 0 2 1.6h8.1a2 2 0 0 0 2-1.6L21 8H6"/><circle cx="10" cy="20" r="1.4"/><circle cx="17.6" cy="20" r="1.4"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 3 10.5 13.6"/><path d="M21 3l-6.6 18-3.9-7.4L3 9.7z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="9.5" rx="3"/><path d="M8.4 10.5V8a3.6 3.6 0 0 1 7.2 0v2.5"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8 5 5.6v5.7c0 4.3 2.9 8.2 7 9.4 4.1-1.2 7-5.1 7-9.4V5.6Z"/><path d="m9.2 11.8 2 2 3.6-3.8"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.4 13.2 13 20.6a2 2 0 0 1-2.8 0L3.7 14a2 2 0 0 1-.6-1.4V5.6a2 2 0 0 1 2-2h7a2 2 0 0 1 1.4.6l7 7a2 2 0 0 1 0 2Z"/><circle cx="8" cy="8" r="1.4"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.6 4.6 4.4L19 6.6"/></svg>',
    alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.6v5.2"/><path d="M12 16.4h.01"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.4"/><path d="M12 7.6h.01"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5 13.8 9 19 10.8 13.8 12.6 12 18l-1.8-5.4L5 10.8 10.2 9z"/><path d="M18.5 17.2l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/></svg>',
    card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.6" y="5" width="18.8" height="14" rx="3"/><path d="M2.6 10h18.8M6.4 14.8h3.4"/></svg>'
  };

  /* ---------- أدوات ---------- */
  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function money(sar) { return window.Atyab.money.format(sar); }
  function moneyHtml(sar) { return window.Atyab.money.html(sar); }

  /* سعر القطعة الواحدة: سعر العرض الساري إن وُجد (صفحة #offers)، وإلا سعر
     المتجر — فيرى العميل في الفاتورة نفس السعر الذي أضاف به القطعة. */
  function unit(p) {
    return window.Atyab.cart.unitPrice ? window.Atyab.cart.unitPrice(p) : p.price;
  }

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

  function makeInvoiceNo() {
    var d = new Date();
    var two = function (n) { return (n < 10 ? "0" : "") + n; };
    return "AY-" + d.getFullYear() + two(d.getMonth() + 1) + two(d.getDate()) + "-" + Math.floor(1000 + Math.random() * 9000);
  }
  state.invoice = makeInvoiceNo();

  /* ---------- الحسابات ---------- */
  function computeTotals() {
    var rows = window.Atyab.cart.rows();
    var count = 0, before = 0, net = 0;
    rows.forEach(function (row) {
      count += row.qty;
      before += (row.product.oldPrice || row.product.price) * row.qty;
      net += unit(row.product) * row.qty;
    });

    var offerSave = Math.max(0, before - net);
    var code = window.Atyab.cart.coupon.get();
    var coupon = COUPONS[code] || null;
    var percent = coupon && coupon.type === "percent" ? coupon.value : 0;
    var discount = percent ? Math.round(net * percent / 100) : 0;
    var afterDiscount = Math.max(0, net - discount);
    var shipFree = count === 0 || afterDiscount >= FREE_SHIP_OVER || !!(coupon && coupon.type === "shipping");
    var shipping = shipFree ? 0 : SHIP_FEE;
    var total = afterDiscount + shipping;

    return {
      rows: rows, count: count,
      before: before, net: net, offerSave: offerSave,
      code: coupon ? code : "", coupon: coupon, percent: percent, discount: discount,
      shipping: shipping, shipFree: shipFree,
      total: total,
      vat: Math.round(total * VAT_RATE / (1 + VAT_RATE)),
      saved: offerSave + discount,
      toFreeShip: Math.max(0, FREE_SHIP_OVER - afterDiscount)
    };
  }

  /* ---------- الهيكل العام ---------- */
  function topHtml() {
    return '' +
      '<div class="ct-top">' +
        '<a class="ct-back" href="#perfumes">' + SVG.back + '<span>متابعة التسوق</span></a>' +
        '<span class="ct-crumb">الرئيسية / <b>عربة التسوق</b></span>' +
      '</div>' +
      '<header class="ct-head">' +
        '<span class="eyebrow">سلة المشتريات</span>' +
        '<h1>عربة التسوق <span class="gold-text">والفاتورة</span></h1>' +
        '<p class="ct-sub">راجع قطعك وعدّل الكميات، ثم أكمل الفاتورة واختر طريقة الدفع. لا يوجد أي دفع فعلي — هذه الصفحة تجريبية.</p>' +
      '</header>';
  }

  function emptyHtml() {
    return '' +
      '<div class="ct-empty">' +
        '<span class="ct-empty-ic">' + SVG.cart + '</span>' +
        '<h3>عربة التسوق فارغة</h3>' +
        '<p>لم تُضف أي منتج بعد. تصفّح مجموعاتنا وأضف ما يعجبك — سنحفظه لك حتى تعود.</p>' +
        '<a class="btn-primary" href="#perfumes">تصفّح العطور الآن</a>' +
      '</div>';
  }

  /* ---------- قطعة داخل العربة ---------- */
  function itemHtml(row) {
    var p = row.product;
    var unitPrice = unit(p);
    var pct = p.oldPrice && p.oldPrice > unitPrice ? Math.round((p.oldPrice - unitPrice) / p.oldPrice * 100) : 0;
    var lineTotal = unitPrice * row.qty;
    var lineOld = (p.oldPrice || unitPrice) * row.qty;
    var meta = [p.size, p.kindLabel || p.genderLabel, collectionLabel(p)].filter(Boolean).join(" · ");

    return '' +
      '<article class="ct-item" data-id="' + p.id + '">' +
        '<a class="ct-thumb" href="#product/' + p.id + '" aria-label="عرض تفاصيل ' + esc(p.name) + '">' +
          '<img src="' + esc(p.image) + '" alt="' + esc(nounOf(p)) + ' ' + esc(p.name) + '"' + (p.placeholder ? ' data-fallback="' + esc(p.placeholder) + '"' : '') + '>' +
          (p.offer ? '<span class="ct-thumb-off">' + esc(p.offer) + '</span>' : '') +
        '</a>' +
        '<div class="ct-body">' +
          '<div class="ct-line1">' +
            '<h3 class="ct-name"><a href="#product/' + p.id + '">' + esc(p.name) + '</a></h3>' +
            (p.offer ? '<span class="ct-offer">' + esc(p.offer) + '</span>' : '') +
          '</div>' +
          '<p class="ct-meta">' + esc(meta) + '</p>' +
          '<div class="ct-badges">' +
            (pct > 0 ? '<span class="ct-badge ct-badge-pct">نسبة الخصم ' + pct + '%</span>' : '') +
            (lineOld > lineTotal ? '<span class="ct-badge ct-badge-save">توفير ' + money(lineOld - lineTotal) + '</span>' : '') +
            '<span class="ct-badge ct-badge-plain">سعر القطعة ' + money(unitPrice) + '</span>' +
          '</div>' +
          '<div class="ct-actions">' +
            '<div class="ct-qty" role="group" aria-label="كمية ' + esc(p.name) + '">' +
              '<button type="button" data-ct-step="-1" aria-label="تقليل الكمية (أو الحذف عند الوصول لواحد)">−</button>' +
              '<input type="text" inputmode="numeric" value="' + row.qty + '" readonly aria-label="الكمية">' +
              '<button type="button" data-ct-step="1" aria-label="زيادة الكمية">+</button>' +
            '</div>' +
            '<div class="ct-money">' +
              '<span class="ct-line-total">' + moneyHtml(lineTotal) + '</span>' +
              (lineOld > lineTotal ? '<span class="ct-line-old">' + money(lineOld) + '</span>' : '') +
            '</div>' +
            '<button class="ct-remove" type="button" data-ct-remove="' + p.id + '" aria-label="حذف ' + esc(p.name) + ' من العربة">' +
              SVG.trash + '<span>حذف</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function itemsPanelHtml(t) {
    return '' +
      '<div class="ct-panel">' +
        '<div class="ct-panel-head">' +
          '<h2>قطعك في العربة <span class="ct-count">' + t.count + ' قطعة</span></h2>' +
          '<button class="ct-clear" type="button" data-ct-clear>' + SVG.trash + '<span>تفريغ العربة</span></button>' +
        '</div>' +
        '<div class="ct-items">' + t.rows.map(itemHtml).join("") + '</div>' +
        '<p class="ct-foot-note">' + SVG.info + '<span>الأسعار بالريال السعودي وتُحوَّل تلقائياً حسب عملتك المختارة في <a href="#profile">الملف الشخصي</a>. الشحن مجاني للطلبات فوق ' + money(FREE_SHIP_OVER) + '.</span></p>' +
      '</div>';
  }

  /* ---------- الفاتورة ---------- */
  function noticeHtml(where) {
    var n = state.notice;
    if (!n || n.where !== where) return "";
    return '' +
      '<div class="ct-notice is-' + n.tone + '" role="status">' + SVG.alert +
        '<div><b>' + esc(n.title) + '</b><span>' + esc(n.text) + '</span></div>' +
      '</div>';
  }

  function invoiceHtml(t) {
    return '' +
      '<div class="ct-card ct-invoice">' +
        '<div class="ct-inv-head">' +
          '<div>' +
            '<span class="ct-inv-kicker">الفاتورة</span>' +
            '<h3>معلومات الفاتورة</h3>' +
          '</div>' +
          '<span class="ct-inv-no" title="رقم الفاتورة التجريبي"><b>#</b>' + esc(state.invoice) + '</span>' +
        '</div>' +

        '<ul class="ct-lines">' +
          '<li><span>المجموع الفرعي (' + t.count + ' قطعة)</span><b>' + money(t.before) + '</b></li>' +
          (t.offerSave > 0 ? '<li class="is-cut"><span>خصم العروض</span><b>− ' + money(t.offerSave) + '</b></li>' : '') +
          (t.discount > 0 ? '<li class="is-cut"><span>كوبون ' + esc(t.code) + ' (' + t.percent + '%)</span><b>− ' + money(t.discount) + '</b></li>' : '') +
          '<li><span>الشحن' + (t.shipFree ? ' <em class="ct-free">مجاني</em>' : '') + '</span><b>' + money(t.shipping) + '</b></li>' +
          '<li class="is-vat"><span>ضريبة القيمة المضافة 15% <em>مضمّنة</em></span><b>' + money(t.vat) + '</b></li>' +
        '</ul>' +

        '<div class="ct-total" role="status" aria-live="polite">' +
          '<span>الإجمالي</span>' +
          '<b>' + moneyHtml(t.total) + '</b>' +
        '</div>' +
        (t.saved > 0 ? '<p class="ct-saved">' + SVG.spark + '<span>وفّرت في هذه الفاتورة <b>' + money(t.saved) + '</b></span></p>' : '') +
        (!t.shipFree && t.toFreeShip > 0 ? '<p class="ct-ship-note">' + SVG.info + '<span>أضف بقيمة <b>' + money(t.toFreeShip) + '</b> للحصول على شحن مجاني.</span></p>' : '') +

        '<button class="ct-send" type="button" data-ct-send>' + SVG.send + '<span>إرسال الفاتورة</span></button>' +
        noticeHtml("invoice") +
      '</div>';
  }

  /* ---------- الدفع ---------- */
  /* ★ بطاقة مستقلة تأتي بعد كوبون الخصم (الترتيب في render) */
  function payHtml(t) {
    return '' +
      '<div class="ct-card ct-pay-card">' +
        '<h3>' + SVG.card + '<span>اختر طريقة الدفع وأكمل</span></h3>' +
        '<div class="ct-pay">' +
          '<label class="ct-label" for="ctPay">طريقة الدفع</label>' +
          '<select class="ct-select" id="ctPay">' +
            PAY_METHODS.map(function (m) {
              return '<option value="' + m.key + '"' + (state.pay === m.key ? " selected" : "") + '>' + esc(m.label) + '</option>';
            }).join("") +
          '</select>' +
          '<p class="ct-pay-total"><span>الإجمالي المستحق</span><b>' + moneyHtml(t.total) + '</b></p>' +
          '<button class="btn-primary ct-pay-btn" type="button" data-ct-pay>' + SVG.lock + '<span>إتمام الدفع</span></button>' +
          noticeHtml("pay") +
          '<p class="ct-secure">' + SVG.shield + '<span>دفع آمن ومشفَّر · إمكانية الاسترجاع خلال 14 يوماً</span></p>' +
        '</div>' +
      '</div>';
  }

  /* ---------- الكوبونات ---------- */
  function couponHtml(t) {
    var msg = state.couponMsg;
    var codes = Object.keys(COUPONS);
    return '' +
      '<div class="ct-card ct-coupon">' +
        '<h3>' + SVG.tag + '<span>كوبون الخصم</span></h3>' +
        '<p class="ct-coupon-sub">أدخل كود الخصم ثم اضغط «طبّق».</p>' +
        '<div class="ct-coupon-form">' +
          '<input class="ct-input" id="ctCouponInput" type="text" autocomplete="off" spellcheck="false" placeholder="اكتب الكود هنا" value="' + esc(state.couponInput) + '" aria-label="كود الخصم">' +
          '<button class="ct-apply" type="button" data-ct-apply>طبّق</button>' +
        '</div>' +
        (t.coupon ? '<div class="ct-applied">' + SVG.check + '<span><b>' + esc(t.code) + '</b>' + esc(t.coupon.label) + '</span><button type="button" data-ct-unapply aria-label="إزالة الكوبون" title="إزالة الكوبون">×</button></div>' : '') +
        (msg ? '<p class="ct-coupon-msg is-' + msg.tone + '">' + esc(msg.text) + '</p>' : '') +
        '<p class="ct-coupon-hint">أكواد تجريبية للتجربة: ' +
          codes.map(function (code) {
            return '<button type="button" class="ct-code" data-ct-code="' + code + '">' + code + '</button>';
          }).join("") +
        '</p>' +
      '</div>';
  }

  /* ---------- الرسم ---------- */
  function render() {
    var t = computeTotals();
    if (!t.count) {
      view.innerHTML = topHtml() + emptyHtml();
      return;
    }
    view.innerHTML = topHtml() +
      '<div class="ct-grid">' +
        '<div class="ct-main">' + itemsPanelHtml(t) + '</div>' +
        '<aside class="ct-aside">' + invoiceHtml(t) + couponHtml(t) + payHtml(t) + '</aside>' +
      '</div>';
    bindThumbs();
  }

  /* صورة العطر: عند فشل الصورة الأصلية نجرّب الصورة التجريبية المؤقتة */
  function bindThumbs() {
    Array.prototype.slice.call(view.querySelectorAll(".ct-thumb img")).forEach(function (img) {
      img.addEventListener("error", function () {
        var fb = img.getAttribute("data-fallback");
        if (fb && !img.dataset.swapped) { img.dataset.swapped = "1"; img.src = fb; }
      });
    });
  }

  /* ---------- الأحداث ---------- */
  function setNotice(notice, toastText) {
    state.notice = notice;
    render();
    if (toastText) window.Atyab.toast(toastText);
  }

  function applyCoupon(code) {
    code = String(code || "").trim().toUpperCase();
    state.couponInput = code;
    if (!code) {
      state.couponMsg = { tone: "bad", text: "اكتب كود الخصم أولاً." };
    } else if (!COUPONS[code]) {
      state.couponMsg = { tone: "bad", text: "الكود «" + code + "» غير صحيح أو منتهي الصلاحية." };
    } else {
      window.Atyab.cart.coupon.set(code);
      state.couponMsg = { tone: "ok", text: "تم تطبيق الكوبون: " + COUPONS[code].label + "." };
      window.Atyab.toast("تم تطبيق الكوبون " + code);
    }
    render();
  }

  view.addEventListener("click", function (e) {
    var target = e.target;
    if (!target || !target.closest) return;
    var cart = window.Atyab.cart;

    var step = target.closest("[data-ct-step]");
    if (step) {
      var itemEl = step.closest(".ct-item");
      if (!itemEl) return;
      var id = Number(itemEl.getAttribute("data-id"));
      var row = cart.rows().filter(function (r) { return r.id === id; })[0];
      if (!row) return;
      var delta = Number(step.getAttribute("data-ct-step"));
      if (delta < 0 && row.qty <= 1) {
        cart.remove(id);
        window.Atyab.toast("حُذف «" + row.product.name + "» من العربة");
        return;
      }
      var next = cart.change(id, delta);
      if (delta > 0 && next === row.qty) window.Atyab.toast("أقصى كمية متاحة لهذا المنتج");
      return;
    }

    var remove = target.closest("[data-ct-remove]");
    if (remove) {
      var rid = Number(remove.getAttribute("data-ct-remove"));
      var rr = cart.rows().filter(function (r) { return r.id === rid; })[0];
      cart.remove(rid);
      window.Atyab.toast(rr ? "حُذف «" + rr.product.name + "» من العربة" : "تم الحذف من العربة");
      return;
    }

    if (target.closest("[data-ct-clear]")) {
      var n = cart.count();
      cart.blank();
      state.couponInput = "";
      state.couponMsg = null;
      state.notice = null;
      window.Atyab.toast(n > 0 ? "تم تفريغ العربة" : "العربة فارغة أصلاً");
      render();
      return;
    }

    if (target.closest("[data-ct-apply]")) { applyCoupon(state.couponInput); return; }

    if (target.closest("[data-ct-unapply]")) {
      cart.coupon.clear();
      state.couponMsg = { tone: "bad", text: "تمت إزالة الكوبون." };
      render();
      return;
    }

    var codeChip = target.closest("[data-ct-code]");
    if (codeChip) { applyCoupon(codeChip.getAttribute("data-ct-code")); return; }

    if (target.closest("[data-ct-send]")) {
      setNotice({
        tone: "info", where: "invoice",
        title: "تم تجهيز الفاتورة",
        text: "نسخة الفاتورة جاهزة برقم " + state.invoice + ". إرسال الفواتير بالبريد غير مُفعَّل بعد — هذه صفحة تجريبية وسنربطه لاحقاً."
      }, "الفاتورة جاهزة (تجريبي)");
      return;
    }

    if (target.closest("[data-ct-pay]")) {
      if (!state.pay) {
        setNotice({
          tone: "warn", where: "pay",
          title: "اختر طريقة الدفع أولاً",
          text: "الرجاء اختيار طريقة الدفع من القائمة ثم الضغط على «إتمام الدفع»."
        }, "اختر طريقة الدفع من القائمة");
      } else {
        var method = PAY_METHODS.filter(function (m) { return m.key === state.pay; })[0];
        setNotice({
          tone: "info", where: "pay",
          title: "لا يمكن الدفع الآن",
          text: "هذه الصفحة تخييلية (تجريبية) — لا يوجد أي دفع حقيقي. طريقة الدفع المختارة: «" + (method ? method.label : state.pay) + "» والمبلغ " + money(computeTotals().total) + "."
        }, "لا يمكن الدفع الآن — إنها مجرد صفحة تخييلية");
      }
      return;
    }
  });

  view.addEventListener("input", function (e) {
    if (e.target && e.target.id === "ctCouponInput") state.couponInput = e.target.value;
  });

  view.addEventListener("keydown", function (e) {
    if (!e.target || e.target.id !== "ctCouponInput") return;
    if (e.key === "Enter") { e.preventDefault(); applyCoupon(state.couponInput); }
    if (e.key === "Escape") state.couponInput = "";
  });

  view.addEventListener("change", function (e) {
    if (e.target && e.target.id === "ctPay") {
      state.pay = e.target.value;
      if (state.notice && state.notice.where === "pay") { state.notice = null; render(); }
    }
  });

  /* ---------- مزامنة ---------- */
  document.addEventListener("atyab:cart", function () { render(); });

  /* عنوان التبويب: صفحة العربة لها عنوانها، وعند الخروج نُعيد عنوان الصفحة
     التي عدنا إليها (يتغيّر بين العطور والبخور وصفحة المنتج). */
  var DEFAULT_TITLE = document.title;
  var wasCart = false;
  function syncTitle(route) {
    if (route.name === "cart") {
      document.title = "عربة التسوق — أطياب الجاسم";
      wasCart = true;
      return;
    }
    if (!wasCart) return;
    wasCart = false;
    if (route.name === "listing") {
      var cat = window.ATYAB_catalog ? window.ATYAB_catalog(route.catalog) : null;
      document.title = "أطياب الجاسم — " + (cat ? cat.label : "");
    } else if (route.name === "product") {
      var p = window.ATYAB_byId ? window.ATYAB_byId(route.id) : null;
      if (p) document.title = p.name + " — أطياب الجاسم";
    } else if (route.name === "profile") {
      document.title = "ملفي الشخصي — أطياب الجاسم";
    } else if (route.name === "wishlist") {
      document.title = "قائمة الأمنيات — أطياب الجاسم";
    } else if (route.name === "contact") {
      document.title = "تواصل معنا — أطياب الجاسم";
    } else if (route.name === "search") {
      document.title = "أطياب الجاسم — البحث";
    } else {
      document.title = DEFAULT_TITLE;
    }
  }

  var lastMoney = window.Atyab.money.code() + "|" + window.Atyab.money.symbol();
  function syncPrices() {
    var now = window.Atyab.money.code() + "|" + window.Atyab.money.symbol();
    if (now === lastMoney) return;
    lastMoney = now;
    render();
  }
  document.addEventListener("atyab:profile", syncPrices);
  document.addEventListener("atyab:lang", syncPrices);

  window.addEventListener("storage", function (e) {
    if (e.key === window.Atyab.cart.key) render();
  });

  if (window.AtyabRouter) {
    window.AtyabRouter.onChange(function (route) {
      if (route.name === "cart") render();
      syncTitle(route);
    });
    syncTitle(window.AtyabRouter.current());
  }

  render();
})();
