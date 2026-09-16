/* ============================================================
   أطياب الجاسم — صفحات الخط المعلوماتي (#about · #shipping · #payments · #legal)

   تُبنى كاملة من window.ATYAB_INFO_PAGES في src/data.js (كل النصوص فيها
   عربي/إنجليزي)، وتُعرض داخل #infoView (الهيدر والفوتر مشتركان).

   أنواع الأقسام المدعومة في `sections`:
     note        → { title, text, chips[] }
     prose       → { title, text }
     chips       → { title, items:[{icon,label}] }
     carriers    → شركات الشحن (items أو window.ATYAB_CARRIERS)
     facts       → { title, items:[{icon,label,value}] }
     steps       → { title, items:[{ar,en}] }
     payments    → طرق الدفع (items أو window.ATYAB_PAYMENTS)
     credentials → { title, items:[{label,value,note}] }
     policies    → { title, items:[{title,note}] }  ← أكورديون <details>

   ★ لتعديل أي نص: من src/data.js فقط. أما هنا فالتنسيق فقط.
   ★ الأعلام من window.AtyabFlags (src/infobar.js).
   ============================================================ */
(function () {
  "use strict";

  var view = document.getElementById("infoView");
  if (!view) return;
  var I18n = window.AtyabI18n;

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function isEn() { return !!I18n && I18n.isEn(); }
  function t(key, fallback) { return I18n ? I18n.t(key, fallback) : fallback; }
  /* نص ثنائي اللغة: {ar,en} أو نص جاهز */
  function T(value) {
    if (value == null) return "";
    if (typeof value === "string") return value;
    var lang = isEn() ? "en" : "ar";
    return value[lang] != null ? value[lang] : (value.ar != null ? value.ar : (value.en || ""));
  }
  /* اسم علامة/شركة: العربي كما هو، والإنجليزي من الحقل en إن وُجد */
  function nameOf(ar, en) { return isEn() && en ? en : ar; }

  /* ------------------------------------------------------------
     الأيقونات
     ------------------------------------------------------------ */
  var ICONS = {
    leaf: '<path d="M20 4.2c-9 0-14.2 4-14.2 9a5 5 0 0 0 5 5c5 0 9.2-5.2 9.2-14Z"/><path d="M4.4 20c2-4.2 5.4-7.4 9.6-9.4"/>',
    flask: '<path d="M9.4 3h5.2"/><path d="M10.2 3v6.2L5.9 16.6A2.6 2.6 0 0 0 8.1 20h7.8a2.6 2.6 0 0 0 2.2-3.4l-4.3-7.4V3"/><path d="M7.2 15.2h9.6"/>',
    shield: '<path d="M12 2.8 20 6v6.2c0 4.4-3.2 7.4-8 9-4.8-1.6-8-4.6-8-9V6z"/><path d="m8.8 12 2.2 2.2 4.2-4.4"/>',
    gift: '<rect x="3.2" y="8.4" width="17.6" height="12" rx="2.2"/><path d="M3.2 12.8h17.6M12 8.4v12"/><path d="M12 8.4S10.4 3 8 3a2.6 2.6 0 0 0 0 5.4"/><path d="M12 8.4S13.6 3 16 3a2.6 2.6 0 0 1 0 5.4"/>',
    chat: '<path d="M21 12a8.5 8.5 0 0 1-12.3 7.5L4 21l1.6-4.6A8.5 8.5 0 1 1 21 12Z"/><path d="M8.8 9.2c0 3 2.4 5.4 5.4 5.4"/>',
    truck: '<path d="M2.6 6.4h10.6v9.2H2.6z"/><path d="M13.2 9.4h3.6l3.6 3v3.2h-7.2z"/><circle cx="7" cy="17.6" r="1.8"/><circle cx="16.6" cy="17.6" r="1.8"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.4 2"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3.4 9.6h17.2M3.4 14.4h17.2"/><path d="M12 3c2.6 3 2.6 15 0 18-2.6-3-2.6-15 0-18Z"/>',
    lock: '<rect x="4.6" y="10.4" width="14.8" height="10.6" rx="2.6"/><path d="M8 10.4V8a4 4 0 0 1 8 0v2.4"/><path d="M12 14.8v2.4"/>',
    card: '<rect x="2.6" y="5" width="18.8" height="14" rx="3"/><path d="M2.6 10h18.8M6.4 14.8h3.4"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    store: '<path d="M3.6 9.4 5 4h14l1.4 5.4"/><path d="M4.6 9.4V20h14.8V9.4"/><path d="M9.6 20v-6h4.8v6"/>',
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/>',
    bank: '<path d="m3.6 9.4 8.4-5 8.4 5"/><path d="M5.6 9.4V18M18.4 9.4V18M9.6 9.4V18M14.4 9.4V18"/><path d="M3.2 20.4h17.6"/>',
    cash: '<rect x="2.6" y="6" width="18.8" height="12" rx="2.4"/><circle cx="12" cy="12" r="2.8"/><path d="M6 9.6v4.8M18 9.6v4.8"/>',
    spark: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
    dot: '<circle cx="12" cy="12" r="4"/>'
  };

  function icon(name, cls) {
    return '<svg class="' + (cls || "inf-ico") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (ICONS[name] || ICONS.dot) + "</svg>";
  }

  function flag(code, cls) {
    var svg = window.AtyabFlags && window.AtyabFlags.svg ? window.AtyabFlags.svg(code) : "";
    return '<span class="' + (cls || "inf-flag") + '">' + svg + "</span>";
  }

  /* ------------------------------------------------------------
     علامات طرق الدفع (تقريب نصّي — بلا صور علامات تجارية)
     ------------------------------------------------------------ */
  var MARKS = {
    gpay: '<span class="pm-word pm-word--gpay"><b>G</b>&nbsp;Pay</span>',
    visa: '<span class="pm-word pm-word--visa">VISA</span>',
    tabby: '<span class="pm-word pm-word--tabby">tabby</span>',
    tamara: '<span class="pm-word pm-word--tamara">tamara</span>',
    applepay: '<span class="pm-word pm-word--apple">&#63743;&nbsp;Pay</span>',
    stcpay: '<span class="pm-word pm-word--stc">stc<b>pay</b></span>',
    bank: icon("bank", "pm-icon"),
    cod: icon("cash", "pm-icon")
  };

  /* ------------------------------------------------------------
     الأقسام
     ------------------------------------------------------------ */
  function sectionTitle(sec) {
    if (!sec.title) return "";
    return '<h2 class="inf-h2">' + esc(T(sec.title)) + "</h2>";
  }

  function sectionNote(sec) {
    return '<section class="inf-card inf-card--note inf-tone-' + esc(sec.tone || "info") + '">' +
      '<div class="inf-card-head">' + icon(sec.tone === "draft" ? "spark" : "shield", "inf-ico inf-ico--gold") +
        "<h2>" + esc(T(sec.title)) + "</h2></div>" +
      (sec.text ? '<p class="inf-text">' + esc(T(sec.text)) + "</p>" : "") +
      (sec.chips && sec.chips.length ? '<ul class="inf-chips">' + sec.chips.map(function (c) {
        return "<li>" + esc(T(c)) + "</li>";
      }).join("") + "</ul>" : "") +
    "</section>";
  }

  function sectionProse(sec) {
    var text = T(sec.text);
    var paras = String(text).split(/\n\s*\n/).filter(function (p) { return p.trim(); });
    return '<section class="inf-card">' +
      (sec.title ? '<div class="inf-card-head">' + icon("leaf", "inf-ico inf-ico--gold") + "<h2>" + esc(T(sec.title)) + "</h2></div>" : "") +
      paras.map(function (p) { return '<p class="inf-text">' + esc(p.trim()) + "</p>"; }).join("") +
    "</section>";
  }

  function sectionChips(sec) {
    return '<section class="inf-card">' +
      (sec.title ? '<div class="inf-card-head">' + icon("check", "inf-ico inf-ico--gold") + "<h2>" + esc(T(sec.title)) + "</h2></div>" : "") +
      '<ul class="inf-values">' + (sec.items || []).map(function (it) {
        return '<li><span class="inf-value-ico">' + icon(it.icon) + "</span><span>" + esc(T(it.label)) + "</span></li>";
      }).join("") + "</ul>" +
    "</section>";
  }

  function sectionFacts(sec) {
    return '<section class="inf-block">' + sectionTitle(sec) +
      '<ul class="inf-facts">' + (sec.items || []).map(function (it) {
        return "<li>" + icon(it.icon, "inf-ico inf-ico--gold") +
          '<span class="inf-fact-label">' + esc(T(it.label)) + "</span>" +
          '<b class="inf-fact-value">' + esc(T(it.value)) + "</b></li>";
      }).join("") + "</ul></section>";
  }

  function sectionSteps(sec) {
    return '<section class="inf-block">' + sectionTitle(sec) +
      '<ol class="inf-steps">' + (sec.items || []).map(function (it) {
        return "<li><span>" + esc(T(it)) + "</span></li>";
      }).join("") + "</ol></section>";
  }

  function sectionCarriers(sec) {
    var countries = sec.items || window.ATYAB_CARRIERS || [];
    return '<section class="inf-block">' + sectionTitle(sec) +
      '<div class="inf-countries">' + countries.map(function (c) {
        return '<article class="inf-country">' +
          '<header class="inf-country-head">' + flag(c.flag, "inf-country-flag") +
            "<h3>" + esc(T(c.country)) + "</h3></header>" +
          (c.note ? '<p class="inf-country-note">' + esc(T(c.note)) + "</p>" : "") +
          '<ul class="inf-carriers">' + (c.companies || []).map(function (co) {
            return '<li class="inf-carrier">' +
              '<div class="inf-carrier-top"><h4>' + esc(nameOf(co.name, co.en)) + "</h4>" +
                (co.tag ? '<span class="inf-tag">' + esc(T(co.tag)) + "</span>" : "") + "</div>" +
              '<dl class="inf-carrier-meta">' +
                "<div><dt>" + esc(t("inf.days", "المدة")) + "</dt><dd>" + esc(T(co.days)) + "</dd></div>" +
                "<div><dt>" + esc(t("inf.coverage", "التغطية")) + "</dt><dd>" + esc(T(co.coverage)) + "</dd></div>" +
              "</dl>" +
              (co.desc ? "<p>" + esc(T(co.desc)) + "</p>" : "") +
              (co.site ? '<span class="inf-site" dir="ltr">' + esc(co.site) + "</span>" : "") +
            "</li>";
          }).join("") + "</ul>" +
        "</article>";
      }).join("") + "</div></section>";
  }

  function sectionPayments(sec) {
    var list = sec.items || window.ATYAB_PAYMENTS || [];
    return '<section class="inf-block">' + sectionTitle(sec) +
      '<ul class="inf-payments">' + list.map(function (p) {
        var mark = MARKS[p.mark] || icon("card", "pm-icon");
        return '<li class="inf-pay pm-mark--' + esc(p.tone || "plain") + '">' +
          '<span class="pm-mark">' + mark + "</span>" +
          '<div class="pm-body">' +
            '<div class="pm-head"><h3>' + esc(nameOf(p.name, p.en)) + "</h3>" +
              (p.kind ? '<span class="inf-tag">' + esc(T(p.kind)) + "</span>" : "") + "</div>" +
            (p.desc ? "<p>" + esc(T(p.desc)) + "</p>" : "") +
            (p.where ? '<span class="pm-where">' + icon("globe", "pm-where-ico") + esc(T(p.where)) + "</span>" : "") +
          "</div></li>";
      }).join("") + "</ul></section>";
  }

  function sectionCredentials(sec) {
    return '<section class="inf-block">' + sectionTitle(sec) +
      '<ul class="inf-creds">' + (sec.items || []).map(function (c) {
        return "<li>" +
          '<span class="inf-cred-label">' + esc(T(c.label)) + "</span>" +
          '<b class="inf-cred-value">' + esc(T(c.value)) + "</b>" +
          (c.note ? '<span class="inf-cred-note">' + esc(T(c.note)) + "</span>" : "") +
        "</li>";
      }).join("") + "</ul></section>";
  }

  function sectionPolicies(sec) {
    return '<section class="inf-block">' + sectionTitle(sec) +
      '<div class="inf-policies">' + (sec.items || []).map(function (p, i) {
        return '<details class="inf-policy"' + (i === 0 ? " open" : "") + ">" +
          "<summary>" + icon("doc", "inf-ico") + "<span>" + esc(T(p.title)) + "</span>" +
            '<svg class="inf-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>' +
          "</summary>" +
          "<p>" + esc(T(p.note)) + "</p>" +
        "</details>";
      }).join("") + "</div></section>";
  }

  function section(sec) {
    switch (sec.kind) {
      case "note": return sectionNote(sec);
      case "prose": return sectionProse(sec);
      case "chips": return sectionChips(sec);
      case "carriers": return sectionCarriers(sec);
      case "facts": return sectionFacts(sec);
      case "steps": return sectionSteps(sec);
      case "payments": return sectionPayments(sec);
      case "credentials": return sectionCredentials(sec);
      case "policies": return sectionPolicies(sec);
      default: return "";
    }
  }

  /* ------------------------------------------------------------
     الرأس + روابط بقية الصفحات + الملاحظة المشتركة
     ------------------------------------------------------------ */
  var ORDER = ["about", "shipping", "payments", "legal"];

  function hero(page) {
    return '<header class="inf-hero">' +
      '<span class="inf-eyebrow">' + esc(T(page.eyebrow)) + "</span>" +
      '<h1 class="inf-h1">' + esc(T(page.title)) + ' <span class="gold-text">' + esc(T(page.titleGold)) + "</span></h1>" +
      (page.lead ? '<p class="inf-lead">' + esc(T(page.lead)) + "</p>" : "") +
    "</header>";
  }

  function jumpNav(key) {
    var links = ORDER.filter(function (k) { return k !== key; }).map(function (k) {
      return '<a class="inf-pill" data-page="' + k + '" href="#' + k + '">' +
        esc(t("inf." + k, k)) + "</a>";
    }).join("");
    return '<nav class="inf-jump" aria-label="' + esc(t("inf.otherPages", "صفحات المتجر")) + '">' +
      '<span class="inf-jump-label">' + esc(t("inf.otherPages", "صفحات المتجر")) + "</span>" + links + "</nav>";
  }

  function footNote() {
    var note = window.ATYAB_INFO_NOTE;
    if (!note) return "";
    return '<p class="inf-foot-note">' + icon("spark", "inf-ico") + "<span>" + esc(T(note)) + "</span></p>";
  }

  /* ------------------------------------------------------------
     الرسم
     ------------------------------------------------------------ */
  function route() {
    return window.AtyabRouter ? window.AtyabRouter.current() : null;
  }

  function render() {
    var r = route();
    if (!r || r.name !== "info") return;
    var key = r.page || r.key;
    var page = (window.ATYAB_INFO_PAGES || {})[key];
    if (!page) return;
    view.setAttribute("data-page-key", key);
    view.innerHTML = hero(page) + jumpNav(key) +
      '<div class="inf-body">' + (page.sections || []).map(section).join("") + "</div>" + footNote();
    document.title = T(page.title) + " " + T(page.titleGold) + " — " + (isEn() ? "Atyab Al-Jasem" : "أطياب الجاسم");
  }

  function boot() {
    if (window.AtyabRouter) window.AtyabRouter.onChange(render);
    if (I18n) I18n.onChange(render);
    render();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
