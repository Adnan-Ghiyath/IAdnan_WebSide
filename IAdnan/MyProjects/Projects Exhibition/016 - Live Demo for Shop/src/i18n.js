/* ============================================================
   أطياب الجاسم — تبديل لغة الواجهة (الخط المعلوماتي + الهيدر + الفوتر
   + صفحات الخط المعلوماتي).

   ★ العربية هي الأصل وتُكتب في index.html مباشرة، ويحفظ هذا الملف نسخة
     منها في data-i18n-orig عند أول تطبيق — فلا نكرّر النص العربي في
     القاموس، والقاموس هنا يحتوي الإنجليزية فقط.
   ★ لإضافة نص مترجم: ضع على العنصر في index.html سمة المفتاح، ثم أضف
     ترجمته الإنجليزية إلى DICT أدناه:
        data-i18n="المفتاح"            → نص العنصر
        data-i18n-ph="المفتاح"         → placeholder
        data-i18n-aria="المفتاح"       → aria-label
        data-i18n-title="المفتاح"      → title
   ★ في السكربتات: AtyabI18n.t("bar.about", "من نحن") — يرجع الإنجليزي في
     الوضع الإنجليزي، والعربي (الاحتياط) خارجه.
   ★ الترجمة تشمل «واجهة» الموقع فقط. أسماء العطور والبخور ونصوصها تبقى
     عربية لأنها بيانات منتجات لا واجهة.

   الأحداث: عند التبديل يُطلق document حدث "atyab:lang" بـ{lang}،
   وتُزامَن لغة الملف الشخصي (Atyab.profile.language).
   ============================================================ */
(function () {
  "use strict";

  var LANG_KEY = "atyab-lang";
  var DEFAULT_LANG = "ar";
  /* تبديل اتجاه الصفحة كاملاً في الوضع الإنجليزي (rtl ↔ ltr).
     الأنماط المرافقة في src/infobar.css (html[dir="ltr"] …) */
  var FLIP_DIR = true;

  /* الإنجليزية فقط — العربية تُقرأ من نص العنصر نفسه (data-i18n-orig).
     المفاتيح التي تحمل ar صريحة تُستخدم في السكربتات التي تبني النصين. */
  var DICT = {
    "a11y.logo": { en: "Atyab Al-Jasem — home page" },
    "nav.offers": { en: "Offers" },
    "nav.perfumes": { en: "Perfumes" },
    "nav.incense": { en: "Bakhoor" },
    "nav.shipping": { en: "Delivery" },
    "nav.contact": { en: "Contact us" },
    "nav.menu": { en: "Menu" },
    "tool.profile": { en: "My account" },
    "tool.search": { en: "Search" },
    "tool.cart": { en: "Shopping cart" },
    "tool.theme": { en: "Dark / light mode" },
    "btn.register": { en: "Sign up" },

    "bar.payments": { en: "Payment methods" },
    "bar.shipping": { en: "Shipping carriers" },
    "bar.legal": { en: "Legal compliance" },
    "bar.about": { en: "About us" },
    "bar.lang": { en: "Language", ar: "اللغة" },
    "bar.currency": { en: "Currency", ar: "العملة" },
    "a11y.langMenu": { en: "Choose language", ar: "اختر اللغة" },
    "a11y.currencyMenu": { en: "Choose currency", ar: "اختر العملة" },

    "shop.sort": { en: "Sort products" },
    "shop.sort.bestseller": { en: "Best selling" },
    "shop.sort.rating": { en: "Highest rated" },
    "shop.sort.priceDesc": { en: "Price: high to low" },
    "shop.sort.priceAsc": { en: "Price: low to high" },

    "footer.newsletter.title": { en: "Join our newsletter" },
    "footer.newsletter.text": { en: "Subscribe to get our newest perfumes, bakhoor and exclusive offers before everyone else." },
    "footer.newsletter.ph": { en: "Your email address" },
    "footer.newsletter.btn": { en: "Subscribe" },
    "footer.newsletter.ok": { en: "Your email is saved — thank you!", ar: "تم تسجيل بريدك، شكراً لك!" },
    "footer.newsletter.err": { en: "Please enter a valid email address.", ar: "الرجاء إدخال بريد إلكتروني صحيح." },
    "footer.about": { en: "A Saudi store specialising in oriental perfumes and luxury bakhoor — we blend the scent ourselves and bring it to your door with care." },
    "footer.quick": { en: "Quick links" },
    "footer.services": { en: "Our services" },
    "footer.follow": { en: "Follow us" },
    "footer.home": { en: "Home page" },
    "footer.perfumes": { en: "Perfumes" },
    "footer.incense": { en: "Bakhoor" },
    "footer.shipping": { en: "Delivery" },
    "footer.contact": { en: "Contact us" },
    "footer.svc.perfumes": { en: "Luxury perfumes" },
    "footer.svc.custom": { en: "Custom bakhoor" },
    "footer.svc.shipping": { en: "Express delivery" },
    "footer.address": { en: "Address:" },
    "footer.phone": { en: "Phone:" },
    "footer.email": { en: "Email:" },
    "footer.addressValue": { en: "Riyadh — King Fahd Road" },
    "footer.rights": { en: "All rights reserved" },
    "footer.madeIn": { en: "Crafted with care in Saudi Arabia" },

    /* صفحات الخط المعلوماتي (src/info.js) */
    "inf.days": { en: "Delivery time", ar: "المدة" },
    "inf.coverage": { en: "Coverage", ar: "التغطية" },
    "inf.otherPages": { en: "More store pages", ar: "صفحات المتجر" },
    "inf.about": { en: "About us", ar: "من نحن" },
    "inf.shipping": { en: "Shipping carriers", ar: "معلومات شركات الشحن" },
    "inf.payments": { en: "Payment methods", ar: "طرق الدفع المتاحة" },
    "inf.legal": { en: "Legal compliance", ar: "الامتثال القانوني" },
    "inf.note": { en: "Good to know", ar: "ملاحظة" },
    "toast.currency": { en: "Currency changed to", ar: "تم تغيير العملة إلى" },
    "toast.lang": { en: "Interface language changed to", ar: "تم تغيير لغة الواجهة إلى" }
  };

  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  function storedLang() {
    try {
      var v = localStorage.getItem(LANG_KEY);
      if (v === "ar" || v === "en") return v;
    } catch (e) {}
    return null;
  }

  var lang = storedLang() || DEFAULT_LANG;

  function pick(entry, fallback) {
    if (!entry) return fallback;
    if (lang === "en") return entry.en != null ? entry.en : fallback;
    return entry.ar != null ? entry.ar : fallback;
  }

  function t(key, fallback) { return pick(DICT[key], fallback == null ? "" : fallback); }

  /* ------------------------------------------------------------
     التطبيق على الواجهة
     ------------------------------------------------------------ */
  function applyText() {
    $$("[data-i18n]").forEach(function (el) {
      if (!el.hasAttribute("data-i18n-orig")) el.setAttribute("data-i18n-orig", el.textContent);
      var text = pick(DICT[el.getAttribute("data-i18n")], el.getAttribute("data-i18n-orig"));
      if (el.textContent !== text) el.textContent = text;
    });
  }

  /* سمة مترجمة (placeholder / aria-label / title) */
  function applyAttr(flag, attr) {
    var keyAttr = "data-i18n" + flag;
    var origAttr = keyAttr + "-orig";
    $$("[" + keyAttr + "]").forEach(function (el) {
      if (!el.hasAttribute(origAttr)) el.setAttribute(origAttr, el.getAttribute(attr) || "");
      var text = pick(DICT[el.getAttribute(keyAttr)], el.getAttribute(origAttr));
      if (el.getAttribute(attr) !== text) el.setAttribute(attr, text);
    });
  }

  function apply() {
    var root = document.documentElement;
    root.setAttribute("lang", lang);
    root.setAttribute("data-lang", lang);
    if (FLIP_DIR) root.setAttribute("dir", lang === "en" ? "ltr" : "rtl");
    applyText();
    applyAttr("-ph", "placeholder");
    applyAttr("-aria", "aria-label");
    applyAttr("-title", "title");
  }

  /* ------------------------------------------------------------
     مزامنة صفحة الملف الشخصي (#pfLanguage) حتى لا تُعيد كتابة
     لغة قديمة عند حفظ النموذج
     ------------------------------------------------------------ */
  function syncProfileForm() {
    var sel = document.getElementById("pfLanguage");
    if (sel && sel.value !== lang) sel.value = lang;
  }

  function setLang(next, opts) {
    opts = opts || {};
    next = next === "en" ? "en" : "ar";
    var changed = next !== lang;
    lang = next;
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
    apply();
    syncProfileForm();
    if (!opts.silent && window.Atyab && window.Atyab.profile &&
        (changed || window.Atyab.profile.language() !== lang)) {
      window.Atyab.profile.set({ language: lang });
    }
    if (changed || opts.force) {
      try { document.dispatchEvent(new CustomEvent("atyab:lang", { detail: { lang: lang } })); } catch (e) {}
    }
  }

  window.AtyabI18n = {
    key: LANG_KEY,
    get: function () { return lang; },
    isEn: function () { return lang === "en"; },
    dir: function () { return FLIP_DIR ? (lang === "en" ? "ltr" : "rtl") : "rtl"; },
    set: setLang,
    toggle: function () { setLang(lang === "en" ? "ar" : "en"); },
    t: t,
    apply: apply,
    onChange: function (fn) {
      document.addEventListener("atyab:lang", function (e) { fn(e.detail ? e.detail.lang : lang); });
    }
  };

  /* ------------------------------------------------------------ */
  function boot() {
    apply();
    /* متابعة تغيير «اللغة» من صفحة الملف الشخصي نفسها */
    var tries = 0;
    var id = window.setInterval(function () {
      tries += 1;
      if (window.Atyab && window.Atyab.profile) {
        window.clearInterval(id);
        window.Atyab.profile.onChange(function (p) {
          if (p && p.language && p.language !== lang) setLang(p.language, { silent: true });
        });
        var saved = window.Atyab.profile.language();
        if (saved && saved !== lang) setLang(saved, { silent: true });
      } else if (tries > 120) {
        window.clearInterval(id);
      }
    }, 20);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  /* إعادة التطبيق بعد اكتمال التحميل (الخطوط/الأقسام المتأخّرة) */
  window.addEventListener("load", apply);
})();
