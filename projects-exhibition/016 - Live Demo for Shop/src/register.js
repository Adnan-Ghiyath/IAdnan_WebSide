/* ============================================================
   أطياب الجاسم — نافذة إنشاء حساب / تسجيل الدخول (#register · #login)

   • تُفتح من أي زر يحمل data-page="register" (زر «سجل الآن» في الهيدر
     وفي الواجهة الرئيسية) أو من أي رابط #register / #login.
   • src/router.js يعاملها كمسار «منبثق»: الصفحة التي تحتها لا تتغيّر
     إطلاقاً، وعند الإغلاق نُعيد الـhash إلى الصفحة السابقة (baseHash).
   • الحساب يُحفظ على جهاز العميل فقط (localStorage) وكلمة المرور
     تُخزَّن كـ SHA-256 مع ملح عشوائي — لا سيرفر ولا إرسال لأي بيانات.

   واجهة برمجية: window.AtyabAuth = { current() · isSignedIn() ·
                                     signOut() · open(mode) }
   ============================================================ */
(function () {
  "use strict";

  /* مفاتيح التخزين: كلها محلية (localStorage) ولا تُرسل لأي جهة */
  var ACCOUNTS_KEY = "atyab-accounts";
  var SESSION_KEY = "atyab-session";
  var BASE_HASH = "#home";

  var screenEl = null;
  var bodyEl = null;
  var titleEl = null;
  var mode = "signup";
  var isOpen = false;
  var baseHash = BASE_HASH;
  var busy = false;

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------------- أيقونات ---------------- */
  var ICON_USER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="8.4" r="3.7"/><path d="M4.2 20c.7-3.7 3.6-5.6 6.8-5.6s6.1 1.9 6.8 5.6"/><path d="M18.6 3.2v3.4M20.3 4.9h-3.4"/></svg>';
  var ICON_LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="16" height="10" rx="2.6"/><path d="M8 10V7.6a4 4 0 0 1 8 0V10"/></svg>';
  var ICON_EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2.6 12S6.4 5.9 12 5.9 21.4 12 21.4 12 17.6 18.1 12 18.1 2.6 12 2.6 12Z"/><circle cx="12" cy="12" r="2.9"/></svg>';
  var ICON_EYE_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2.6 12S6.4 5.9 12 5.9c1.5 0 2.8.4 4 1M21.4 12s-1 1.7-2.9 3.4M4.6 4.4l14.8 15.2"/><path d="M9.4 9.6A2.9 2.9 0 0 0 12 14.9c.8 0 1.5-.3 2.1-.8"/></svg>';
  var ICON_ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>';
  var ICON_GOOGLE = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';

  /* ---------------- تخزين محلي ---------------- */
  function readAccounts() {
    try { return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || "{}") || {}; } catch (e) { return {}; }
  }
  function writeAccounts(map) {
    try { localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(map)); } catch (e) {}
  }
  function readSession() {
    try { return localStorage.getItem(SESSION_KEY) || ""; } catch (e) { return ""; }
  }
  function writeSession(email) {
    try {
      if (email) localStorage.setItem(SESSION_KEY, email);
      else localStorage.removeItem(SESSION_KEY);
    } catch (e) {}
  }

  /* ---------------- تجزئة كلمة المرور + الملح ---------------- */
  function makeSalt() {
    try {
      var a = new Uint8Array(12);
      window.crypto.getRandomValues(a);
      return Array.prototype.map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
    } catch (e) {
      return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    }
  }

  /* SHA-256 عبر WebCrypto، ومع غيابه تجزئة FNV بسيطة (الحساب محلي فقط) */
  function sha256(text) {
    var subtle = window.crypto && window.crypto.subtle;
    if (subtle && subtle.digest && window.TextEncoder) {
      try {
        return subtle.digest("SHA-256", new TextEncoder().encode(text)).then(function (buf) {
          return Array.prototype.map.call(new Uint8Array(buf), function (b) {
            return ("0" + b.toString(16)).slice(-2);
          }).join("");
        });
      } catch (e) { /* نتابع إلى الاحتياط */ }
    }
    var h1 = 0x811c9dc5;
    var h2 = 0x1000193;
    for (var i = 0; i < text.length; i++) {
      var c = text.charCodeAt(i);
      h1 = ((h1 ^ c) * 0x01000193) >>> 0;
      h2 = ((h2 << 5) + h2 + c) >>> 0;
    }
    return Promise.resolve("fallback-" + h1.toString(16) + h2.toString(16));
  }

  /* ---------------- مساعدات صغيرة ---------------- */
  function toast(msg) {
    if (window.Atyab && window.Atyab.toast) window.Atyab.toast(msg);
  }

  function go(hash) {
    if (window.location.hash === hash) {
      if (window.AtyabRouter) window.AtyabRouter.apply();
    } else {
      window.location.hash = hash;
    }
  }

  function emailOk(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }

  function hashOf(route) {
    if (!route) return BASE_HASH;
    if (route.name === "listing") return route.catalog === "incense" ? "#incense" : "#perfumes";
    if (route.name === "product") return "#product/" + route.id;
    if (route.name === "maintenance") return route.key ? "#maintenance/" + route.key : "#maintenance";
    if (route.name === "home" || !route.name) return BASE_HASH;
    /* ★ صفحات الخط المعلوماتي: الـhash هو مفتاح الصفحة (about/shipping/payments/legal)
       لا كلمة "info" — بدون هذا السطر يعود العميل بعد إغلاق النافذة إلى "#info"
       وهو مسار غير معروف فيسقط في صفحة «قيد الصيانة». */
    if (route.name === "info") return "#" + (route.page || route.key || "about");
    return "#" + route.name;
  }

  /* ---------------- بناء الواجهة ---------------- */
  function fieldHtml(o) {
    var pass = o.type === "password";
    return '' +
      '<div class="rg-field">' +
        '<label class="rg-label" for="' + o.id + '">' + esc(o.label) + '</label>' +
        (pass
          ? '<div class="rg-pass">' +
              '<input class="rg-input" id="' + o.id + '" type="password" dir="ltr" autocomplete="' + o.ac + '" placeholder="••••••••"' + (o.focus ? " data-autofocus" : "") + '>' +
              '<button class="rg-eye" type="button" data-rg-eye="' + o.id + '" aria-label="إظهار كلمة المرور" aria-pressed="false">' + ICON_EYE + '</button>' +
            '</div>'
          : '<input class="rg-input" id="' + o.id + '" type="' + o.type + '" dir="ltr" inputmode="email" autocomplete="' + o.ac + '" placeholder="' + esc(o.ph || "") + '"' + (o.focus ? " data-autofocus" : "") + '>') +
        '<span class="rg-err" hidden></span>' +
      '</div>';
  }

  function renderForm() {
    var signup = mode === "signup";
    var html = '' +
      '<div class="rg-head">' +
        '<span class="rg-badge" aria-hidden="true">' + ICON_USER + '</span>' +
        '<h3 class="rg-title">' + (signup ? "إنشاء حساب جديد" : "تسجيل الدخول") + '</h3>' +
        '<p class="rg-sub">' + (signup
          ? "سجّل ببريدك الإلكتروني لتتابع طلباتك وتطلب بخوراً مخصّصاً باسمك."
          : "أدخل بريدك وكلمة المرور للمتابعة إلى حسابك.") + '</p>' +
      '</div>' +
      '<form class="rg-form" id="rgForm" novalidate>' +
        fieldHtml({ id: "rgEmail", label: "البريد الإلكتروني", type: "email", ac: "email", ph: "name@example.com", focus: true }) +
        fieldHtml({ id: "rgPass", label: "كلمة المرور", type: "password", ac: signup ? "new-password" : "current-password", focus: false }) +
        (signup ? fieldHtml({ id: "rgPass2", label: "تأكيد كلمة المرور", type: "password", ac: "new-password", focus: false }) : "") +
      '</form>' +
      '<div class="rg-or"><span>أو</span></div>' +
      '<button class="rg-google" id="rgGoogle" type="button" title="تسجيل الدخول باستخدام جوجل">' +
        '<span class="rg-google-circle">' + ICON_GOOGLE + '</span>' +
        '<span class="rg-google-text">الدخول باستخدام جوجل</span>' +
        '<span class="rg-google-chip">قريباً</span>' +
      '</button>' +
      '<div class="rg-actions">' +
        '<button class="rg-submit" id="rgSubmit" type="submit" form="rgForm">' +
          (signup ? "إنشاء الحساب" : "تسجيل الدخول") + ICON_ARROW +
        '</button>' +
        '<button class="rg-switch" type="button" data-rg-mode="' + (signup ? "login" : "signup") + '">' +
          (signup
            ? 'لديّ حساب بالفعل — <b>تسجيل الدخول</b>'
            : 'ما عندك حساب؟ — <b>إنشاء حساب جديد</b>') +
        '</button>' +
      '</div>' +
      '<p class="rg-note">' + ICON_LOCK +
        '<span>حسابك محفوظ على جهازك فقط (لا يوجد سيرفر ولا نُرسل بياناتك لأي جهة)، وكلمة المرور تُخزَّن مُجزَّأة.</span>' +
      '</p>';
    return html;
  }

  function renderSignedIn(email) {
    var initial = (email.trim()[0] || "؟").toUpperCase();
    return '' +
      '<div class="rg-logged">' +
        '<span class="rg-avatar" aria-hidden="true">' + esc(initial) + '</span>' +
        '<p class="rg-logged-mail">' + esc(email) + '</p>' +
        '<p class="rg-logged-sub">أنت مسجّل الدخول في هذا الجهاز. كل ما تضيفه للعربة أو للمفضلة محفوظ لك هنا.</p>' +
        '<button class="rg-submit" type="button" data-rg-goto="#profile">الذهاب إلى حسابي' + ICON_ARROW + '</button>' +
        '<button class="rg-switch" type="button" data-rg-logout>تسجيل الخروج من هذا الجهاز</button>' +
      '</div>';
  }

  function render() {
    if (!bodyEl) return;
    var email = readSession();
    var signedIn = !!email && !!readAccounts()[email];
    if (signedIn) {
      if (titleEl) titleEl.textContent = "حسابي";
      bodyEl.innerHTML = renderSignedIn(email);
      return;
    }
    if (titleEl) titleEl.textContent = mode === "signup" ? "إنشاء حساب" : "تسجيل الدخول";
    bodyEl.innerHTML = renderForm();
    var form = $("#rgForm", bodyEl);
    if (form) form.addEventListener("submit", onSubmit);
    var first = bodyEl.querySelector("[data-autofocus]");
    if (first) setTimeout(function () { try { first.focus(); } catch (e) {} }, 80);
  }

  /* ---------------- التحقّق ---------------- */
  function setFieldError(id, msg) {
    var input = document.getElementById(id);
    if (!input) return;
    var wrap = input.closest(".rg-field");
    if (!wrap) return;
    var err = wrap.querySelector(".rg-err");
    if (msg) {
      wrap.classList.add("is-bad");
      if (err) { err.textContent = msg; err.hidden = false; }
    } else {
      wrap.classList.remove("is-bad");
      if (err) { err.textContent = ""; err.hidden = true; }
    }
  }

  function clearFieldErrors() {
    Array.prototype.forEach.call(bodyEl.querySelectorAll(".rg-field"), function (wrap) {
      wrap.classList.remove("is-bad");
      var err = wrap.querySelector(".rg-err");
      if (err) { err.textContent = ""; err.hidden = true; }
    });
  }

  function setBusy(on) {
    busy = !!on;
    var btn = document.getElementById("rgSubmit");
    if (!btn) return;
    btn.disabled = busy;
    btn.innerHTML = busy ? "لحظة…" : (mode === "signup" ? "إنشاء الحساب" : "تسجيل الدخول") + ICON_ARROW;
  }

  /* ---------------- الإرسال ---------------- */
  function onSubmit(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (busy) return;
    var emailEl = document.getElementById("rgEmail");
    var passEl = document.getElementById("rgPass");
    var pass2El = document.getElementById("rgPass2");
    var email = (emailEl.value || "").trim().toLowerCase();
    var pass = passEl.value || "";
    var pass2 = pass2El ? (pass2El.value || "") : pass;
    var signup = mode === "signup";
    var firstBad = null;

    clearFieldErrors();
    if (!email) { setFieldError("rgEmail", "أدخل بريدك الإلكتروني"); firstBad = firstBad || emailEl; }
    else if (!emailOk(email)) { setFieldError("rgEmail", "صيغة البريد غير صحيحة — مثال: name@example.com"); firstBad = firstBad || emailEl; }
    if (!pass) { setFieldError("rgPass", "أدخل كلمة المرور"); firstBad = firstBad || passEl; }
    else if (pass.length < 6) { setFieldError("rgPass", "كلمة المرور 6 أحرف على الأقل"); firstBad = firstBad || passEl; }
    if (signup) {
      if (!pass2) { setFieldError("rgPass2", "أعِد كتابة كلمة المرور"); firstBad = firstBad || pass2El; }
      else if (pass2 !== pass) { setFieldError("rgPass2", "كلمتا المرور غير متطابقتين"); firstBad = firstBad || pass2El; }
    }
    if (firstBad) {
      try { firstBad.focus(); } catch (err) {}
      return;
    }

    setBusy(true);
    if (signup) doSignup(email, pass);
    else doLogin(email, pass);
  }

  function doSignup(email, pass) {
    var accounts = readAccounts();
    if (accounts[email]) {
      setBusy(false);
      setFieldError("rgEmail", "هذا البريد مسجّل مسبقاً — استخدم «تسجيل الدخول»");
      return;
    }
    var salt = makeSalt();
    sha256(salt + "|" + pass).then(function (hash) {
      accounts = readAccounts();
      accounts[email] = { salt: salt, hash: hash, createdAt: Date.now() };
      writeAccounts(accounts);
      writeSession(email);
      afterAuth("تم إنشاء حسابك — أهلاً بك في أطياب الجاسم");
    }).catch(function () {
      setBusy(false);
      setFieldError("rgPass", "تعذّر إنشاء الحساب — أعد المحاولة");
    });
  }

  function doLogin(email, pass) {
    var account = readAccounts()[email];
    if (!account) {
      setBusy(false);
      setFieldError("rgEmail", "لا يوجد حساب بهذا البريد على هذا الجهاز — أنشئ حساباً جديداً");
      return;
    }
    sha256(account.salt + "|" + pass).then(function (hash) {
      if (hash !== account.hash) {
        setBusy(false);
        setFieldError("rgPass", "كلمة المرور غير صحيحة");
        return;
      }
      writeSession(email);
      afterAuth("تم تسجيل الدخول — أهلاً بعودتك");
    }).catch(function () {
      setBusy(false);
      setFieldError("rgPass", "تعذّر تسجيل الدخول — أعد المحاولة");
    });
  }

  function afterAuth(message) {
    setBusy(false);
    var email = readSession();
    /* نملأ بريد الملف الشخصي إن كان فارغاً — فالحساب والملف وجهان لعضوية واحدة */
    try {
      if (window.Atyab && window.Atyab.profile && email && !window.Atyab.profile.get().email) {
        window.Atyab.profile.set({ email: email });
      }
    } catch (e) {}
    render();
    toast(message);
    setTimeout(function () { if (isOpen) closeModal(); }, 1150);
  }

  /* ---------------- الفتح والإغلاق ---------------- */
  function openModal() {
    if (!screenEl || isOpen) return;
    isOpen = true;
    if (window.Atyab && window.Atyab.openScreen) window.Atyab.openScreen(screenEl);
    else screenEl.classList.add("is-open");
    var first = bodyEl && bodyEl.querySelector("[data-autofocus]");
    if (first) setTimeout(function () { try { first.focus(); } catch (e) {} }, 90);
  }

  function closeModal() {
    if (!isOpen) return;
    isOpen = false;
    if (window.Atyab && window.Atyab.closeScreen) window.Atyab.closeScreen();
    else screenEl.classList.remove("is-open");
    /* نُعيد الـhash إلى الصفحة التي كان العميل عليها قبل فتح النافذة */
    var h = window.location.hash || "";
    if (/^#\/?(register|login)$/.test(h)) go(baseHash || BASE_HASH);
  }

  /* ---------------- الربط ---------------- */
  function wire() {
    screenEl = document.getElementById("registerScreen");
    if (!screenEl) return false;
    bodyEl = document.getElementById("registerBody");
    titleEl = document.getElementById("registerTitle");
    if (!bodyEl) return false;

    /* أزرار النافذة: إظهار كلمة المرور · تبديل الوضع · الخروج · الانتقال */
    bodyEl.addEventListener("click", function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var eye = t.closest("[data-rg-eye]");
      if (eye) {
        var input = document.getElementById(eye.getAttribute("data-rg-eye"));
        if (input) {
          var show = input.type === "password";
          input.type = show ? "text" : "password";
          eye.innerHTML = show ? ICON_EYE_OFF : ICON_EYE;
          eye.setAttribute("aria-pressed", show ? "true" : "false");
          eye.setAttribute("aria-label", show ? "إخفاء كلمة المرور" : "إظهار كلمة المرور");
          try { input.focus(); } catch (err) {}
        }
        return;
      }
      var switchBtn = t.closest("[data-rg-mode]");
      if (switchBtn) { go(switchBtn.getAttribute("data-rg-mode") === "login" ? "#login" : "#register"); return; }
      var gotoBtn = t.closest("[data-rg-goto]");
      if (gotoBtn) { closeModal(); go(gotoBtn.getAttribute("data-rg-goto")); return; }
      if (t.closest("[data-rg-logout]")) {
        writeSession("");
        render();
        toast("تم تسجيل الخروج من هذا الجهاز");
        return;
      }
      if (t.closest("#rgGoogle")) {
        toast("الدخول بجوجل غير مُفعَّل في هذا العرض — استخدم البريد الإلكتروني");
      }
    });

    /* إغلاق النافذة (الخلفية أو زر الإغلاق) → نُعيد الـhash كذلك */
    screenEl.addEventListener("click", function (e) {
      if (e.target && e.target.closest && e.target.closest("[data-screen-close]")) closeModal();
    });

    /* زر Esc: src/site.js يغلق الشاشة، ونحن نُعيد الـhash بعدها */
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || !isOpen) return;
      setTimeout(function () { if (isOpen) closeModal(); }, 0);
    }, true);

    /* الضغط على «سجل الآن» مرّة أخرى (والـhash هو نفسه) يجب أن يفتح النافذة */
    document.addEventListener("click", function (e) {
      var el = e.target && e.target.closest
        ? e.target.closest('[data-page="register"], [data-page="login"], a[href="#register"], a[href="#login"]')
        : null;
      if (!el) return;
      var key = el.getAttribute("data-page") || "";
      var href = el.getAttribute("href") || "";
      var want = key === "login" || href === "#login" ? "login" : "signup";
      var wantHash = want === "login" ? "#login" : "#register";
      if (window.location.hash === wantHash) {
        e.preventDefault();
        isOpen = false;
        mode = want;
        render();
        openModal();
      }
    }, true);

    /* مزامنة النافذة مع المسار (وشبكة أمان عند التحميل المباشر على #register) */
    function sync(route) {
      if (route && route.name === "register") {
        var next = route.mode === "login" ? "login" : "signup";
        /* نُعيد الرسم عند تبديل الوضع (تسجيل ← دخول أو العكس) */
        if (!isOpen || next !== mode) { mode = next; render(); }
        openModal();
      } else if (isOpen) {
        closeModal();
      } else {
        baseHash = window.location.hash || BASE_HASH;
      }
    }

    if (window.AtyabRouter) {
      window.AtyabRouter.onChange(function (route, previous) {
        if (route.name === "register" && previous) baseHash = hashOf(previous);
        sync(route);
      });
      var now = window.AtyabRouter.current();
      if (now && now.name !== "register") baseHash = window.location.hash || BASE_HASH;
      sync(now);
    } else {
      sync({ name: window.location.hash === "#register" ? "register" : "home", mode: "signup" });
    }
    return true;
  }

  /* window.AtyabAuth — للاستخدام من بقية السكربتات */
  window.AtyabAuth = {
    current: function () { return readSession(); },
    isSignedIn: function () { return !!readSession() && !!readAccounts()[readSession()]; },
    accounts: function () { return Object.keys(readAccounts()); },
    signOut: function () { writeSession(""); render(); },
    open: function (m) { mode = m === "login" ? "login" : "signup"; render(); openModal(); }
  };

  if (!wire()) {
    /* src/data.js و src/site.js يُحمَّلان قبل هذا الملف — وهذا مسار أمان فقط */
    var tries = 0;
    var id = window.setInterval(function () {
      tries += 1;
      if (wire() || tries > 100) window.clearInterval(id);
    }, 20);
  }
})();
