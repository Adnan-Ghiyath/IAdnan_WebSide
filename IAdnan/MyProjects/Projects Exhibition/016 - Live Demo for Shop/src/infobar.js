/* ============================================================
   أطياب الجاسم — الخط المعلوماتي (الشريط الصغير فوق الهيدر)

   يبني هنا:
     · الأعلام (SVG مرسومة يدوياً — بلا صور خارجية) للعلم المرفرف
     · الأيقونات الصغيرة للأزرار
     · القائمتين المنسدلتين: اللغة والعملة (تُبنيان في الهيدر والفوتر معاً،
       لأن الفوتر يستنسخ نفس الشريط — انظر mountFooterBar)

   الأزرار النصية (من نحن · شركات الشحن · طرق الدفع · الامتثال) روابط
   عادية في index.html تحمل data-page + data-i18n، وsrc/site.js يوجّهها.

   ★ لتغيير اللغات أو العملات: عدّل LANGUAGES / CURRENCIES في src/data.js.
   ★ window.AtyabFlags = { svg } — تستخدمه src/info.js لأعلام الدول.
   ============================================================ */
(function () {
  "use strict";

  var I18n = window.AtyabI18n;
  var Atyab = window.Atyab;

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function t(key, fallback) { return I18n ? I18n.t(key, fallback) : fallback; }
  function isEn() { return !!I18n && I18n.isEn(); }

  /* ------------------------------------------------------------
     الأعلام (24×16 — مبسّطة لكن واضحة)
     ------------------------------------------------------------ */
  var FLAGS = {
    sa: '<rect width="24" height="16" fill="#16663a"/>' +
        '<path d="M4 5.4c2.3-1.3 3.9.7 6.2-.5s4 .8 6.3-.4" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round"/>' +
        '<path d="M3.4 10.4h12.9c1 0 1.7.5 1.8 1.2H5.2c-1 0-1.7-.5-1.8-1.2Z" fill="#fff"/>' +
        '<path d="M3 12.9h15.6" stroke="#fff" stroke-width="0.9" stroke-linecap="round"/>',
    "gb-eng": '<rect width="24" height="16" fill="#fff"/>' +
        '<rect x="10.4" width="3.2" height="16" fill="#ce2029"/>' +
        '<rect y="6.4" width="24" height="3.2" fill="#ce2029"/>',
    ae: '<rect width="24" height="16" fill="#fff"/>' +
        '<rect width="24" height="5.34" fill="#0a8a41"/>' +
        '<rect y="10.66" width="24" height="5.34" fill="#141414"/>' +
        '<rect width="6" height="16" fill="#c8282d"/>',
    kw: '<rect width="24" height="5.34" fill="#0a8a41"/>' +
        '<rect y="5.33" width="24" height="5.34" fill="#fff"/>' +
        '<rect y="10.66" width="24" height="5.34" fill="#c8282d"/>' +
        '<path d="M0 0h6.6L3.4 8l3.2 8H0Z" fill="#141414"/>',
    bh: '<rect width="24" height="16" fill="#c8282d"/>' +
        '<path d="M0 0h6l2.6 1.6L6 3.2l2.6 1.6L6 6.4l2.6 1.6L6 9.6l2.6 1.6L6 12.8l2.6 1.6L6 16H0Z" fill="#fff"/>',
    om: '<rect width="24" height="5.34" fill="#fff"/>' +
        '<rect y="5.33" width="24" height="5.34" fill="#c8282d"/>' +
        '<rect y="10.66" width="24" height="5.34" fill="#0a8a41"/>' +
        '<rect width="5.4" height="16" fill="#c8282d"/>',
    qa: '<rect width="24" height="16" fill="#8a1538"/>' +
        '<path d="M0 0h5.4l1.3 1L5.4 2l1.3 1L5.4 4l1.3 1L5.4 6l1.3 1L5.4 8l1.3 1L5.4 10l1.3 1L5.4 12l1.3 1L5.4 14l1.3 1L5.4 16H0Z" fill="#fff"/>',
    us: '<rect width="24" height="16" fill="#fff"/>' +
        '<g fill="#c8282d"><rect width="24" height="1.24"/><rect y="2.46" width="24" height="1.24"/>' +
        '<rect y="4.92" width="24" height="1.24"/><rect y="7.38" width="24" height="1.24"/>' +
        '<rect y="9.84" width="24" height="1.24"/><rect y="12.3" width="24" height="1.24"/>' +
        '<rect y="14.76" width="24" height="1.24"/></g>' +
        '<rect width="10.4" height="8.6" fill="#1a3a7a"/>' +
        '<g fill="#fff"><circle cx="2.2" cy="2" r="0.7"/><circle cx="5.2" cy="2" r="0.7"/><circle cx="8.2" cy="2" r="0.7"/>' +
        '<circle cx="3.7" cy="4.3" r="0.7"/><circle cx="6.7" cy="4.3" r="0.7"/>' +
        '<circle cx="2.2" cy="6.6" r="0.7"/><circle cx="5.2" cy="6.6" r="0.7"/><circle cx="8.2" cy="6.6" r="0.7"/></g>'
  };

  /* علم دولة → SVG (يستخدمه الشريط وصفحات src/info.js) */
  function flagSvg(code) {
    var body = FLAGS[code] || FLAGS.sa;
    return '<svg viewBox="0 0 24 16" preserveAspectRatio="none" aria-hidden="true" focusable="false">' + body + "</svg>";
  }

  /* أي علم لكل عملة (القائمة المنسدلة للعملة) */
  var CURRENCY_FLAG = { SAR: "sa", AED: "ae", KWD: "kw", BHD: "bh", OMR: "om", QAR: "qa", USD: "us" };

  /* ------------------------------------------------------------
     أيقونات الأزرار (13px — ترسم بـcurrentColor)
     ------------------------------------------------------------ */
  var ICONS = {
    card: '<rect x="2.6" y="5" width="18.8" height="14" rx="3"/><path d="M2.6 10h18.8M6.4 14.8h3.4"/>',
    truck: '<path d="M2.6 6.4h10.6v9.2H2.6z"/><path d="M13.2 9.4h3.6l3.6 3v3.2h-7.2z"/><circle cx="7" cy="17.6" r="1.8"/><circle cx="16.6" cy="17.6" r="1.8"/>',
    store: '<path d="M3.6 9.4 5 4h14l1.4 5.4"/><path d="M4.6 9.4V20h14.8V9.4"/><path d="M9.6 20v-6h4.8v6"/>',
    shield: '<path d="M12 2.8 20 6v6.2c0 4.4-3.2 7.4-8 9-4.8-1.6-8-4.6-8-9V6z"/><path d="m8.8 12 2.2 2.2 4.2-4.4"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3.4 9.6h17.2M3.4 14.4h17.2"/><path d="M12 3c2.6 3 2.6 15 0 18-2.6-3-2.6-15 0-18Z"/>',
    coins: '<ellipse cx="12" cy="6.6" rx="7" ry="3"/><path d="M5 6.6v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/><path d="M5 11.6v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/>',
    caret: '<path d="m6 9 6 6 6-6"/>'
  };

  function icon(name, cls) {
    return '<svg class="' + (cls || "ib-ico") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || "") + "</svg>";
  }

  window.AtyabFlags = { svg: flagSvg, currencyFlag: function (code) { return CURRENCY_FLAG[code] || "sa"; } };

  /* ------------------------------------------------------------
     البيانات
     ------------------------------------------------------------ */
  function languages() {
    return window.ATYAB_LANGUAGES || [
      { key: "ar", label: "العربية", labelEn: "Arabic", flag: "sa", widget: "اللغة العربية" },
      { key: "en", label: "English", labelEn: "English", flag: "gb-eng", widget: "English" }
    ];
  }

  function currencies() {
    return window.ATYAB_CURRENCIES || [
      { key: "SAR", label: "ريال سعودي (ر.س)", labelEn: "Saudi Riyal (SAR)", short: "ريال سعودي", symbol: "ر.س", symbolEn: "SAR" }
    ];
  }

  function byKey(list, key) {
    for (var i = 0; i < list.length; i++) if (String(list[i].key) === String(key)) return list[i];
    return null;
  }

  function shortEn(label) { return String(label == null ? "" : label).replace(/\s*\([^)]*\)\s*$/, "").trim(); }

  /* ------------------------------------------------------------
     بناء الودجات (اللغة والعملة) — تُبنى بالكامل في JS
     ------------------------------------------------------------ */
  var widgets = [];
  var openWidget = null;

  /* ------------------------------------------------------------
     طبقة القوائم: ننقل القائمة المنسدلة إلى <body> عند الفتح
     ------------------------------------------------------------
     السبب: الشريط في الجوال حاوية تمرير أفقي (overflow-x:auto) وهي
     تقتطع أي عنصر يتجاوزها رأسياً (overflow-y يتحوّل إلى auto/hidden)
     — وكذلك تُقتطع القائمة بـ mask-image وتُحبس داخل الهيدر لأن
     backdrop-filter يجعل الهيدر حاوية للعناصر الثابتة. فبعد النقل
     تصبح القائمة position:fixed ملتصقة بالـviewport بلا أي اقتطاع.
     ------------------------------------------------------------ */
  var layer = null;
  function ensureLayer() {
    if (!layer || !layer.isConnected) {
      layer = document.createElement("div");
      layer.className = "ib-layer";
      document.body.appendChild(layer);
    }
    return layer;
  }

  function place(w) {
    if (!w || !w.menu || w.menu.hidden) return;
    var l = ensureLayer();
    if (w.menu.parentNode !== l) l.appendChild(w.menu);
    var r = w.trigger.getBoundingClientRect();
    /* صندوق الطبقة (fixed; inset:0) هو بالضبط صندوق العرض الذي "تراه" العناصر
       الثابتة: أصله (0,0) في LTR و(15,0) في RTL حيث ينتقل شريط التمرير لليسار.
       ★ لا تستخدم documentElement.getBoundingClientRect() هنا: فهو يتحرّك
       مع تمرير الصفحة (top = -scrollY) فيفسد الحساب. */
    var box = l.getBoundingClientRect();
    var mw = w.menu.offsetWidth || 232;
    var mh = w.menu.offsetHeight || 220;
    var pad = 8;
    /* في RTL نُحاذي حدّ القائمة الأيسر مع حدّ الزر الأيسر (فتنفتح نحو اليمين)،
       وفي LTR نُحاذي الحدّ الأيمن. ثم نُدخلها داخل الشاشة إن تجاوزت. */
    var rtl = (getComputedStyle(w.root).direction || "rtl") === "rtl";
    var left = rtl ? r.left : (r.right - mw);
    if (left + mw > box.right - pad) left = box.right - pad - mw;
    if (left < box.left + pad) left = box.left + pad;
    var top = r.bottom + 7;
    if (top + mh > box.bottom - pad) {
      var above = r.top - 7 - mh;                 /* تنفتح للأعلى إن ضاق الأسفل */
      top = above >= box.top + pad ? above : Math.max(box.top + pad, box.bottom - pad - mh);
      w.menu.style.transformOrigin = rtl ? "100% 100%" : "0% 100%";
    } else {
      w.menu.style.transformOrigin = rtl ? "100% 0%" : "0% 0%";
    }
    w.menu.style.left = Math.round(left - box.left) + "px";
    w.menu.style.top = Math.round(top - box.top) + "px";
  }

  function reposition() {
    if (openWidget) place(openWidget);
  }

  function buildTrigger(widget) {
    var langWidget = widget.classList.contains("ib-lang");
    widget.innerHTML =
      '<button class="ib-item ib-trigger" type="button" aria-haspopup="true" aria-expanded="false" ' +
        'aria-label="' + esc(t(langWidget ? "a11y.langMenu" : "a11y.currencyMenu", "اختر")) + '">' +
        (langWidget ? '<span class="ib-flag"></span>' : '<span class="ib-cur-sym"></span>') +
        '<span class="ib-item-label"></span>' +
        icon("caret", "ib-caret") +
      "</button>" +
      '<ul class="ib-menu" role="menu" hidden></ul>';
  }

  function renderLangWidget(w) {
    var list = languages();
    var cur = I18n ? I18n.get() : "ar";
    var meta = byKey(list, cur) || list[0];
    $(".ib-flag", w.root).innerHTML = flagSvg(meta.flag);
    $(".ib-item-label", w.root).textContent = (cur === "ar" && isEn()) ? (meta.labelEn || "Arabic") : (meta.widget || meta.label);
    $(".ib-trigger", w.root).setAttribute("aria-label", t("a11y.langMenu", "اختر اللغة"));

    w.menu.innerHTML = list.map(function (l) {
      var name = isEn() ? (l.labelEn || l.label) : l.label;
      return '<li role="none"><button class="ib-menu-item" type="button" role="menuitemradio" data-lang="' + esc(l.key) + '" ' +
        'aria-checked="' + (l.key === cur ? "true" : "false") + '" aria-selected="' + (l.key === cur ? "true" : "false") + '">' +
        '<span class="ib-menu-flag">' + flagSvg(l.flag) + "</span>" +
        '<span class="ib-menu-name">' + esc(name) + '</span>' +
        '<svg class="ib-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7"/></svg>' +
        "</button></li>";
    }).join("");
  }

  function renderCurrWidget(w) {
    var list = currencies();
    var cur = Atyab ? Atyab.money.code() : "SAR";
    var meta = byKey(list, cur) || list[0];
    $(".ib-cur-sym", w.root).textContent = isEn() ? (meta.symbolEn || meta.symbol) : meta.symbol;
    $(".ib-item-label", w.root).textContent = isEn() ? shortEn(meta.labelEn || meta.label) : (meta.short || meta.label);
    $(".ib-trigger", w.root).setAttribute("aria-label", t("a11y.currencyMenu", "اختر العملة"));

    w.menu.innerHTML = list.map(function (c) {
      var name = isEn() ? shortEn(c.labelEn || c.label) : (c.short || c.label);
      var hint = c.symbol + ((c.symbolEn && c.symbolEn !== c.symbol) ? " · " + c.symbolEn : "");
      return '<li role="none"><button class="ib-menu-item" type="button" role="menuitemradio" data-currency="' + esc(c.key) + '" ' +
        'aria-checked="' + (c.key === cur ? "true" : "false") + '" aria-selected="' + (c.key === cur ? "true" : "false") + '">' +
        '<span class="ib-menu-flag">' + flagSvg(CURRENCY_FLAG[c.key] || "sa") + "</span>" +
        '<span class="ib-menu-name">' + esc(name) + '<span class="ib-menu-hint">' + esc(hint) + "</span></span>" +
        '<svg class="ib-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7"/></svg>' +
        "</button></li>";
    }).join("");
  }

  function setOpen(w, on) {
    if (!w) return;
    w.menu.hidden = !on;
    w.trigger.setAttribute("aria-expanded", on ? "true" : "false");
    if (on) {
      widgets.forEach(function (o) { if (o !== w) setOpen(o, false); });
      openWidget = w;
      place(w);
    } else if (openWidget === w) {
      openWidget = null;
    }
  }

  function closeAll() {
    widgets.forEach(function (w) { setOpen(w, false); });
    openWidget = null;
  }

  function pickLang(key) {
    if (!I18n) return;
    var meta = byKey(languages(), key);
    I18n.set(key);
    var name = key === "ar" ? (meta && (meta.label || "العربية")) : "English";
    if (Atyab && Atyab.toast) Atyab.toast(t("toast.lang", "تم تغيير لغة الواجهة إلى") + " " + name);
    closeAll();
  }

  function pickCurrency(key) {
    if (!Atyab) return;
    var meta = byKey(currencies(), key);
    Atyab.profile.set({ currency: key });
    var sel = document.getElementById("pfCurrency");
    if (sel && sel.value !== key) sel.value = key;
    var name = meta ? (isEn() ? shortEn(meta.labelEn || meta.label) : (meta.short || meta.label)) : key;
    if (Atyab.toast) Atyab.toast(t("toast.currency", "تم تغيير العملة إلى") + " " + name);
    closeAll();
  }

  function wireWidget(root) {
    if (!root || root.dataset.ibWired) return;
    var langWidget = root.classList.contains("ib-lang");
    root.dataset.ibWired = "1";
    buildTrigger(root);
    var w = {
      root: root,
      lang: langWidget,
      trigger: $(".ib-trigger", root),
      menu: $(".ib-menu", root)
    };
    widgets.push(w);

    w.trigger.addEventListener("click", function (e) {
      e.preventDefault();
      setOpen(w, w.menu.hidden);
    });
    w.trigger.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
        e.preventDefault();
        setOpen(w, true);
        var first = $(".ib-menu-item", w.menu);
        if (first) first.focus();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setOpen(w, true);
        var items = $$(".ib-menu-item", w.menu);
        if (items.length) items[items.length - 1].focus();
      } else if (e.key === "Escape") {
        setOpen(w, false);
      }
    });
    w.menu.addEventListener("click", function (e) {
      var btn = e.target && e.target.closest ? e.target.closest(".ib-menu-item") : null;
      if (!btn) return;
      e.preventDefault();
      var lang = btn.getAttribute("data-lang");
      var cur = btn.getAttribute("data-currency");
      if (lang) pickLang(lang);
      else if (cur) pickCurrency(cur);
    });
    w.menu.addEventListener("keydown", function (e) {
      var items = $$(".ib-menu-item", w.menu);
      var at = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown") { e.preventDefault(); items[(at + 1) % items.length].focus(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); items[(at - 1 + items.length) % items.length].focus(); }
      else if (e.key === "Home") { e.preventDefault(); items[0].focus(); }
      else if (e.key === "End") { e.preventDefault(); items[items.length - 1].focus(); }
      else if (e.key === "Escape" || e.key === "Tab") { setOpen(w, false); w.trigger.focus(); }
    });
  }

  function renderAll() {
    widgets.forEach(function (w) {
      if (w.lang) renderLangWidget(w);
      else renderCurrWidget(w);
    });
    reposition();
  }

  /* ------------------------------------------------------------
     الفوتر: نسخة مسطّحة من نفس الشريط (نفس الأزرار، بلا خلفية)
     ------------------------------------------------------------ */
  function mountFooterBar() {
    var slot = document.getElementById("infoBarFooter");
    var bar = document.getElementById("infoBar");
    if (!slot || !bar || slot.childElementCount) return;
    var clone = bar.cloneNode(true);
    clone.removeAttribute("id");
    clone.classList.add("infobar--flat");
    slot.appendChild(clone);
  }

  /* ------------------------------------------------------------ */
  function boot() {
    mountFooterBar();
    $$(".infobar .ib-widget").forEach(wireWidget);
    renderAll();

    document.addEventListener("click", function (e) {
      if (!e.target || !e.target.closest) return;
      /* القائمة نفسها صارت خارج الويدجت (في .ib-layer) فلا تُغلق من نقرة داخلها */
      if (e.target.closest(".ib-widget") || e.target.closest(".ib-menu")) return;
      closeAll();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && openWidget) { var w = openWidget; closeAll(); w.trigger.focus(); }
    });

    /* تثبيت موضع القائمة المفتوحة عند التمرير (نافذة أو شريط الجوال) أو تغيير المقاس */
    window.addEventListener("resize", reposition, { passive: true });
    document.addEventListener("scroll", reposition, true);

    if (I18n) I18n.onChange(function () { closeAll(); renderAll(); });
    if (Atyab) Atyab.profile.onChange(function () { renderAll(); });
    /* إن أضافت إحدى الصفحات ويدجت لاحقاً (نادراً) — لا شيء هنا،
       فالشريط يُبنى مرة واحدة عند التحميل. */
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
