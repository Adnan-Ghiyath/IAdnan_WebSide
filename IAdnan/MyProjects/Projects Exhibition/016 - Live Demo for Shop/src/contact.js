/* ============================================================
   أطياب الجاسم — صفحة «تواصل معنا» (#contact)

   صفحة بسيطة أنيقة: ترويسة ترحيبية + ثلاثة أقسام للتواصل
   (واتساب / إيميل / تلغرام) + أوقات العمل والعنوان + كلمة شكر.

   ★ كل الأرقام والروابط والنصوص في window.ATYAB_CONTACT داخل
     src/data.js — عدّل هناك فقط (لا شيء مكتوب هنا يدوياً).
   ============================================================ */
(function () {
  "use strict";

  var view = document.getElementById("contactView");
  if (!view) return;

  var C = window.ATYAB_CONTACT || { channels: [] };

  /* ---------- أيقونات ---------- */
  var ICON = {
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13"/><path d="m12 5 7 7-7 7"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.1-.2.3-.7.9-.9 1.1-.2.2-.3.2-.6.1a8.4 8.4 0 0 1-2.5-1.5 9.2 9.2 0 0 1-1.7-2.1c-.2-.3 0-.5.1-.7l.7-.8c.2-.2.2-.4.3-.6.1-.2 0-.4 0-.5l-.9-2.1c-.2-.5-.4-.5-.6-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1-1.1 2.5s1.1 2.9 1.2 3.1c.1.2 1.9 3 4.6 4.1 2.3.9 2.8.8 3.3.7.5-.1 1.6-.7 1.9-1.3.2-.6.2-1.2.2-1.3-.1-.2-.3-.2-.5-.3Z"/><path d="M12 2.6A9.3 9.3 0 0 0 4 16.7L2.6 21.4l4.8-1.4A9.3 9.3 0 1 0 12 2.6Zm0 16.9a7.5 7.5 0 0 1-3.8-1l-.3-.2-2.8.8.8-2.7-.2-.3A7.6 7.6 0 1 1 12 19.5Z"/></svg>',
    telegram: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 4.3 2.9 11.5c-.9.4-.9 1 .1 1.3l4.6 1.4 1.8 5.5c.2.6.4.7 1 .3l2.6-1.9 4.5 3.3c.8.5 1.3.2 1.5-.7l2.8-13c.2-1-.4-1.5-1.2-1.4ZM9.4 14.5l8.5-5.4c.4-.2.8-.1.5.2l-7.1 6.5-.3 3.1-1.6-4.4Z"/></svg>',
    email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7.5 7.3 5.2a1.2 1.2 0 0 0 1.4 0L20 7.5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.6V12l3.1 1.9"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21.4S5.4 15.9 5.4 11a6.6 6.6 0 1 1 13.2 0c0 4.9-6.6 10.4-6.6 10.4Z"/><circle cx="12" cy="11" r="2.5"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.6"/><path d="M15 6.4A2.4 2.4 0 0 0 12.6 4H6.4A2.4 2.4 0 0 0 4 6.4v6.2A2.4 2.4 0 0 0 6.4 15"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5 13.8 9 19 10.8 13.8 12.6 12 18l-1.8-5.4L5 10.8 10.2 9z"/><path d="M18.5 17.2l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.4 4.7 13.3a4.6 4.6 0 0 1 0-6.5 4.6 4.6 0 0 1 6.5 0l.8.8.8-.8a4.6 4.6 0 0 1 6.5 0 4.6 4.6 0 0 1 0 6.5Z"/></svg>'
  };

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function iconFor(key) {
    if (key === "whatsapp") return ICON.whatsapp;
    if (key === "telegram") return ICON.telegram;
    return ICON.email;
  }

  /* ---------- الأقسام الثلاثة ---------- */
  function channelHtml(ch) {
    var external = /^https?:/i.test(ch.href);
    return '' +
      '<article class="cx-card" data-ch="' + esc(ch.key) + '">' +
        '<span class="cx-ic">' + iconFor(ch.key) + '</span>' +
        '<div class="cx-card-head">' +
          '<h2>' + esc(ch.label) + '</h2>' +
          '<span class="cx-en" dir="ltr">' + esc(ch.en || "") + '</span>' +
        '</div>' +
        '<p class="cx-handle" dir="ltr">' + esc(ch.handle) + '</p>' +
        '<p class="cx-note">' + esc(ch.note) + '</p>' +
        '<ul class="cx-meta">' +
          '<li>' + ICON.clock + '<span>' + esc(ch.reply) + '</span></li>' +
        '</ul>' +
        '<div class="cx-actions">' +
          '<a class="cx-go" href="' + esc(ch.href) + '"' + (external ? ' target="_blank" rel="noopener"' : '') + '>' + iconFor(ch.key) + '<span>' + esc(ch.action) + '</span></a>' +
          '<button class="cx-copy" type="button" data-cx-copy="' + esc(ch.value) + '" aria-label="انسخ ' + esc(ch.label) + '" title="انسخ">' + ICON.copy + '</button>' +
        '</div>' +
      '</article>';
  }

  function hoursHtml() {
    var rows = (C.hours || []).map(function (h) {
      return '<li><span>' + esc(h.label) + '</span><b>' + esc(h.value) + '</b></li>';
    }).join("");
    return '' +
      '<div class="cx-info">' +
        '<div class="cx-info-col">' +
          '<h3>' + ICON.clock + '<span>أوقات التواصل</span></h3>' +
          '<ul class="cx-hours">' + rows + '</ul>' +
        '</div>' +
        '<div class="cx-info-col">' +
          '<h3>' + ICON.pin + '<span>المعرض</span></h3>' +
          '<p class="cx-address">' + esc(C.address || "") + '</p>' +
          '<p class="cx-address-sub">الزيارة بموعد مسبق عبر الواتساب، ويصلك مندوبنا في نفس اليوم داخل الرياض.</p>' +
        '</div>' +
      '</div>';
  }

  function topicsHtml() {
    var list = (C.topics || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("");
    return '' +
      '<div class="cx-topics">' +
        '<span class="cx-topics-label">نحن هنا من أجلك في:</span>' +
        '<ul class="cx-topics-list">' + list + '</ul>' +
      '</div>';
  }

  function thanksHtml() {
    var t = C.thanks || {};
    return '' +
      '<div class="cx-thanks">' +
        '<span class="cx-thanks-ic">' + ICON.heart + '</span>' +
        '<span class="eyebrow">كلمة أخيرة</span>' +
        '<h2>' + esc(t.title || "شكراً لك") + '</h2>' +
        '<p>' + esc(t.text || "") + '</p>' +
        '<p class="cx-sign">' + esc(t.sign || "") + ' ' + ICON.star + '</p>' +
        '<div class="cx-thanks-actions">' +
          '<a class="btn-primary" href="#perfumes" data-page="perfumes">عد إلى العطور</a>' +
          '<a class="btn-ghost" href="#wishlist" data-page="wishlist">قائمة الأمنيات</a>' +
        '</div>' +
      '</div>';
  }

  function render() {
    view.innerHTML = '' +
      '<div class="cx-top">' +
        '<a class="cx-back" href="#perfumes" data-page="perfumes">' + ICON.back + '<span>متابعة التسوق</span></a>' +
        '<span class="cx-crumb">الرئيسية / <b>تواصل معنا</b></span>' +
      '</div>' +

      '<header class="cx-hero">' +
        '<span class="eyebrow">' + esc(C.eyebrow || "خدمة العملاء") + '</span>' +
        '<h1>' + esc(C.title || "تواصل") + ' <span class="gold-text">' + esc(C.titleGold || "معنا") + '</span></h1>' +
        '<p class="cx-lead">' + esc(C.lead || "") + '</p>' +
        '<p class="cx-text">' + esc(C.text || "") + '</p>' +
      '</header>' +

      '<div class="cx-grid">' + (C.channels || []).map(channelHtml).join("") + '</div>' +

      topicsHtml() +
      hoursHtml() +
      thanksHtml();
  }

  /* ---------- نسخ العنوان ---------- */
  function copy(text) {
    function fallback() {
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand("copy");
        document.body.removeChild(ta);
        return ok;
      } catch (e) { return false; }
    }
    function done(ok) {
      window.Atyab.toast(ok ? "تم نسخ «" + text + "»" : "تعذّر النسخ — انسخه يدوياً: " + text);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallback()); });
      return;
    }
    done(fallback());
  }

  view.addEventListener("click", function (e) {
    var target = e.target;
    if (!target || !target.closest) return;
    var btn = target.closest("[data-cx-copy]");
    if (!btn) return;
    copy(btn.getAttribute("data-cx-copy"));
  });

  /* ---------- عنوان التبويب ---------- */
  var CONTACT_TITLE = "تواصل معنا — أطياب الجاسم";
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
    if (route.name === "contact") return CONTACT_TITLE;
    if (route.name === "wishlist") return "قائمة الأمنيات — أطياب الجاسم";
    if (route.name === "profile") return "ملفي الشخصي — أطياب الجاسم";
    if (route.name === "cart") return "عربة التسوق — أطياب الجاسم";
    if (route.name === "search") return "أطياب الجاسم — البحث";
    return DEFAULT_TITLE;
  }

  function syncChrome(route) {
    if (route.name === "contact") document.title = CONTACT_TITLE;
    else if (document.title === CONTACT_TITLE) document.title = naturalTitle(route);
  }

  function sync() {
    var route = window.AtyabRouter ? window.AtyabRouter.current() : null;
    if (!route) return;
    if (route.name === "contact") render();
    syncChrome(route);
  }

  if (window.AtyabRouter) {
    window.AtyabRouter.onChange(function (route) {
      if (route.name === "contact") render();
      syncChrome(route);
    });
    /* ترتيب تحميل ملفات src/ غير مضمون — نُزامن مرة عند التحميل */
    sync();
  } else {
    render();
  }
})();
