/* ============================================================
   أطياب الجاسم — سلوك الموقع المشترك (يعمل على كل الصفحات)
   - تبديل الوضع الليلي/النهاري (نفس مفتاح التخزين: atyab-theme)
   - حالة الهيدر عند التمرير + شريط التقدم
   - قائمة الجوال + زر الرجوع للأعلى + سنة الفوتر + النشرة البريدية
   - الشاشات المنبثقة (SearchScreen / StoryScreen) وفتحها/إغلاقها
   - تخزين المفضلة (Wishlist) في localStorage — تستخدمه صفحة Wishlist لاحقاً
   - تخزين المفضلة (Wishlist) في localStorage — تقرأ منه صفحة قائمة الأمنيات (#wishlist)
   - عربة التسوق (Atyab.cart) في localStorage + شارة العدد في الهيدر
   - الملف الشخصي (Atyab.profile) + تحويل العملة (Atyab.money)
   - ربط أزرار الهيدر/الفوتر بصفحاتها عبر data-page + window.ATYAB_PAGES
   ============================================================ */
(function () {
  "use strict";

  var THEME_KEY = "atyab-theme";
  var WISH_KEY = "atyab-wishlist";
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ------------------------------------------------------------
     Toast
     ------------------------------------------------------------ */
  var toastEl = null;
  var toastTimer = null;
  function toast(message) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-on"); }, 2600);
  }

  /* ------------------------------------------------------------
     Screens — SearchScreen / StoryScreen
     ------------------------------------------------------------ */
  var openScreenEl = null;
  var lastTrigger = null;
  var FOCUSABLE = "a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex='-1'])";

  function openScreen(screen) {
    if (typeof screen === "string") screen = document.getElementById(screen);
    if (!screen || openScreenEl === screen) return;
    if (openScreenEl) closeScreen();
    lastTrigger = document.activeElement;
    openScreenEl = screen;
    screen.classList.add("is-open");
    document.body.classList.add("screen-open");
    var first = screen.querySelector("[data-autofocus]") || screen.querySelector(FOCUSABLE);
    if (first) setTimeout(function () { first.focus(); }, 60);
  }

  function closeScreen() {
    if (!openScreenEl) return;
    var screen = openScreenEl;
    openScreenEl = null;
    screen.classList.remove("is-open");
    document.body.classList.remove("screen-open");
    var trigger = lastTrigger;
    lastTrigger = null;
    if (trigger && typeof trigger.focus === "function") trigger.focus();
  }

  function wireScreens() {
    $$("[data-screen-open]").forEach(function (btn) {
      btn.addEventListener("click", function () { openScreen(btn.getAttribute("data-screen-open")); });
    });

    $$(".screen").forEach(function (screen) {
      $$("[data-screen-close]", screen).forEach(function (el) {
        el.addEventListener("click", closeScreen);
      });
      /* keep keyboard focus inside the open screen */
      screen.addEventListener("keydown", function (e) {
        if (e.key !== "Tab") return;
        var items = $$(FOCUSABLE, screen).filter(function (el) { return el.offsetParent !== null; });
        if (!items.length) return;
        var first = items[0];
        var last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && openScreenEl) closeScreen();
    });
  }

  /* ------------------------------------------------------------
     Theme (day is the default for these pages)
     ------------------------------------------------------------ */
  function readTheme() {
    try {
      var stored = localStorage.getItem(THEME_KEY);
      if (stored === "day" || stored === "night") return stored;
    } catch (e) {}
    return "day";
  }

  function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
  }

  function wireTheme() {
    var btn = $("#themeToggle");
    if (!btn) return;
    setTheme(readTheme());
    btn.addEventListener("click", function () {
      setTheme(readTheme() === "day" ? "night" : "day");
    });
  }

  /* ------------------------------------------------------------
     Header / scroll / nav / footer
     ------------------------------------------------------------ */
  function wireHeader() {
    var header = $("#header");
    var progress = $("#scrollProgress");
    var scrollTopBtn = $("#scrollTop");

    function onScroll() {
      var y = window.scrollY || document.documentElement.scrollTop || 0;
      if (header) header.classList.toggle("scrolled", y > 12);
      if (progress) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        var ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
        progress.style.transform = "scaleX(" + ratio + ")";
      }
      if (scrollTopBtn) scrollTopBtn.classList.toggle("active", y > 620);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    /* ارتفاع الهيدر الحقيقي → --header-h
       (يستخدمه كل شريط ثابت أسفل الهيدر + مسافة بداية الصفحة) */
    function syncHeaderHeight() {
      if (!header) return;
      var h = Math.round(header.offsetHeight);
      if (h > 0) document.documentElement.style.setProperty("--header-h", h + "px");
    }
    syncHeaderHeight();
    var syncTimer = null;
    function scheduleSync() {
      syncHeaderHeight();
      if (syncTimer) clearTimeout(syncTimer);
      syncTimer = setTimeout(syncHeaderHeight, 260);
    }
    window.addEventListener("resize", scheduleSync, { passive: true });
    window.addEventListener("orientationchange", scheduleSync, { passive: true });
    window.addEventListener("load", syncHeaderHeight);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncHeaderHeight);
    if (header && window.ResizeObserver) {
      new ResizeObserver(syncHeaderHeight).observe(header);
    }
    setTimeout(syncHeaderHeight, 0);
    setTimeout(syncHeaderHeight, 400);
    setTimeout(syncHeaderHeight, 1200);

    if (scrollTopBtn) {
      scrollTopBtn.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    var navToggle = $("#navToggle");
    if (navToggle) {
      navToggle.addEventListener("click", function () {
        var open = document.body.classList.toggle("nav-open");
        navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
      $$(".navmenu a").forEach(function (link) {
        link.addEventListener("click", function () {
          document.body.classList.remove("nav-open");
          navToggle.setAttribute("aria-expanded", "false");
        });
      });
      /* أدوات الهاتف (حسابي/البحث/العربة) داخل الشطيرة: أي نقرة عليها تُغلق القائمة */
      var navUl = navToggle.parentNode;
      navUl = navUl && navUl.tagName === "UL" ? navUl : $(".navmenu ul");
      if (navUl) {
        navUl.addEventListener("click", function (e) {
          var el = e.target && e.target.closest ? e.target.closest("a, button") : null;
          if (!el) return;
          document.body.classList.remove("nav-open");
          navToggle.setAttribute("aria-expanded", "false");
        });
      }
    }

    /* ------------------------------------------------------------
       ★ وضع الهاتف: ننقل زرّ «حسابي» و«البحث» و«العربة» إلى داخل قائمة
       «الشطيرة» (بدل شريط الهيدر) عند ≤1220px — نفس عناصر DOM تُنقل
       وتُعاد، فلا تتكرّر المعرّفات ولا شارة عدد العربة (#cartCount).
       ------------------------------------------------------------ */
    (function placeMobileTools() {
      var wrap = $(".header-tools");
      var host = $("#navTools");
      var themeBtn = $("#themeToggle");
      var btns = [$("#profileBtn"), $("#searchBtn"), $("#cartBtn")].filter(Boolean);
      if (!wrap || !host || btns.length !== 3) return;
      var root = document.documentElement;
      var mq = window.matchMedia ? window.matchMedia("(max-width: 1220px)") : null;
      function narrow() { return mq ? mq.matches : window.innerWidth <= 1220; }
      function place() {
        var inMenu = root.classList.contains("nav-tools-in-menu");
        if (narrow() && !inMenu) {
          btns.forEach(function (b) { host.appendChild(b); });
          root.classList.add("nav-tools-in-menu");
        } else if (!narrow() && inMenu) {
          btns.forEach(function (b) { wrap.insertBefore(b, themeBtn || null); });
          root.classList.remove("nav-tools-in-menu");
          /* لو كانت «الشطيرة» مفتوحة عند تكبير النافذة نُغلقها (لم تبقَ أدوات بداخلها) */
          document.body.classList.remove("nav-open");
          var tgl = $("#navToggle");
          if (tgl) tgl.setAttribute("aria-expanded", "false");
        }
      }
      if (mq) {
        if (mq.addEventListener) mq.addEventListener("change", place);
        else if (mq.addListener) mq.addListener(place);
      }
      window.addEventListener("resize", place, { passive: true });
      place();
    })();

    var year = $("#footerYear");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  function wireNewsletter() {
    var form = $("#newsletterForm");
    if (!form) return;
    var input = $("#newsletterEmail");
    var msg = $("#newsletterMsg");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var value = input ? input.value.trim() : "";
      var valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
      if (!msg) return;
      var tr = window.AtyabI18n ? window.AtyabI18n.t : function (k, d) { return d; };
      msg.textContent = valid
        ? tr("footer.newsletter.ok", "تم تسجيل بريدك، شكراً لك!")
        : tr("footer.newsletter.err", "الرجاء إدخال بريد إلكتروني صحيح.");
      if (valid && input) input.value = "";
    });
  }

  /* ------------------------------------------------------------
     Wishlist store — الصفحة القادمة (Wishlist) تقرأ من هنا
     ------------------------------------------------------------ */
  function readWishlist() {
    try {
      var raw = localStorage.getItem(WISH_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(arr)) return [];
      return arr.map(Number).filter(function (n) { return !isNaN(n); });
    } catch (e) { return []; }
  }

  function writeWishlist(ids) {
    try { localStorage.setItem(WISH_KEY, JSON.stringify(ids)); } catch (e) {}
    document.dispatchEvent(new CustomEvent("atyab:wishlist", { detail: { ids: ids.slice() } }));
  }

  var wishlist = {
    get: readWishlist,
    has: function (id) { return readWishlist().indexOf(Number(id)) !== -1; },
    add: function (id) {
      var ids = readWishlist();
      if (ids.indexOf(Number(id)) === -1) { ids.push(Number(id)); writeWishlist(ids); }
      return ids;
    },
    remove: function (id) {
      var ids = readWishlist().filter(function (n) { return n !== Number(id); });
      writeWishlist(ids);
      return ids;
    },
    toggle: function (id) {
      var on = !wishlist.has(id);
      if (on) wishlist.add(id); else wishlist.remove(id);
      return on;
    },
    clear: function () { writeWishlist([]); return []; },
    onChange: function (fn) {
      document.addEventListener("atyab:wishlist", function (e) { fn(e.detail.ids); });
    }
  };

  /* ------------------------------------------------------------
     Cart store — عربة التسوق (تُحفظ على الجهاز)
     تُستخدم في: زر «أضف للعربة» في البطاقات وصفحة العطر،
     شارة العدد الحمراء في الهيدر، وصفحة العربة (#cart).
     الأسعار بالريال دائماً (التحويل عند العرض فقط).
     ------------------------------------------------------------ */
  var CART_KEY = "atyab-cart";
  var CART_COUPON_KEY = "atyab-cart-coupon";
  var CART_MAX_PER_ITEM = 10;

  function cartMax(id) {
    var p = window.ATYAB_byId ? window.ATYAB_byId(id) : null;
    var stock = p && typeof p.stock === "number" ? p.stock : CART_MAX_PER_ITEM;
    return Math.max(1, Math.min(stock, CART_MAX_PER_ITEM));
  }

  /* سعر القطعة: إن كان المنتج داخل عرض سارٍ (صفحة #offers) يُحسب بسعر العرض
     لا بسعر المتجر — فمن يضيف من صفحة العروض يجب أن يرى نفس السعر في العربة.
     المصدر: window.ATYAB_offerPrice التي يعرّفها src/offers.js */
  function cartUnitPrice(p) {
    if (!p) return 0;
    var offer = window.ATYAB_offerPrice ? window.ATYAB_offerPrice(p.id) : null;
    return typeof offer === "number" && offer > 0 ? offer : p.price;
  }

  function readCart() {
    try {
      var raw = localStorage.getItem(CART_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(arr)) return [];
      var out = [];
      for (var i = 0; i < arr.length; i++) {
        var row = arr[i] || {};
        var id = Number(row.id);
        var qty = Math.max(1, Math.min(CART_MAX_PER_ITEM, Math.round(Number(row.qty) || 1)));
        if (!id || isNaN(id)) continue;
        var at = -1;
        for (var j = 0; j < out.length; j++) if (out[j].id === id) { at = j; break; }
        if (at === -1) out.push({ id: id, qty: qty });
        else out[at].qty = Math.min(CART_MAX_PER_ITEM, out[at].qty + qty);
      }
      return out;
    } catch (e) { return []; }
  }

  function writeCart(items) {
    var clean = [];
    (items || []).forEach(function (row) {
      var id = Number(row.id);
      if (!id || isNaN(id)) return;
      clean.push({ id: id, qty: Math.max(1, Math.min(CART_MAX_PER_ITEM, Math.round(Number(row.qty) || 1))) });
    });
    try { localStorage.setItem(CART_KEY, JSON.stringify(clean)); } catch (e) {}
    document.dispatchEvent(new CustomEvent("atyab:cart", { detail: { items: clean.slice() } }));
    return clean;
  }

  function cartRow(id) {
    var rows = readCart();
    for (var i = 0; i < rows.length; i++) if (rows[i].id === Number(id)) return rows[i];
    return null;
  }

  function readCoupon() {
    try { return localStorage.getItem(CART_COUPON_KEY) || ""; } catch (e) { return ""; }
  }

  function writeCoupon(code) {
    try {
      if (code) localStorage.setItem(CART_COUPON_KEY, String(code).toUpperCase());
      else localStorage.removeItem(CART_COUPON_KEY);
    } catch (e) {}
    document.dispatchEvent(new CustomEvent("atyab:cart", { detail: { items: readCart(), coupon: readCoupon() } }));
    return readCoupon();
  }

  var cart = {
    key: CART_KEY,
    blank: function () { writeCart([]); writeCoupon(""); },
    items: readCart,
    /* العناصر مع بيانات العطر الكاملة (تجاهل أي id غير موجود) */
    rows: function () {
      var out = [];
      readCart().forEach(function (row) {
        var p = window.ATYAB_byId ? window.ATYAB_byId(row.id) : null;
        if (p) out.push({ id: row.id, qty: row.qty, product: p });
      });
      return out;
    },
    count: function () {
      return readCart().reduce(function (n, row) { return n + row.qty; }, 0);
    },
    qtyOf: function (id) { var row = cartRow(id); return row ? row.qty : 0; },
    has: function (id) { return !!cartRow(id); },
    /* سعر القطعة بعد أي عرض سارٍ (يستخدمه هذا الملف وصفحة العربة src/cart.js) */
    unitPrice: cartUnitPrice,
    subtotal: function () {
      return cart.rows().reduce(function (sum, row) { return sum + cartUnitPrice(row.product) * row.qty; }, 0);
    },
    add: function (id, qty) {
      id = Number(id);
      qty = Math.max(1, Math.round(Number(qty) || 1));
      var p = window.ATYAB_byId ? window.ATYAB_byId(id) : null;
      if (!p) return { ok: false };
      var rows = readCart();
      var max = cartMax(id);
      var row = null;
      for (var i = 0; i < rows.length; i++) if (rows[i].id === id) { row = rows[i]; break; }
      var limited = false;
      if (!row) { rows.push({ id: id, qty: Math.min(max, qty) }); limited = qty > max; }
      else {
        var next = Math.min(max, row.qty + qty);
        limited = row.qty + qty > max;
        row.qty = next;
      }
      writeCart(rows);
      return { ok: true, limited: limited, product: p, qty: qty };
    },
    setQty: function (id, qty) {
      id = Number(id);
      qty = Math.round(Number(qty) || 0);
      var rows = readCart();
      var max = cartMax(id);
      var out = [];
      rows.forEach(function (row) {
        if (row.id !== id) { out.push(row); return; }
        if (qty > 0) out.push({ id: id, qty: Math.min(max, qty) });
      });
      writeCart(out);
      return cart.qtyOf(id);
    },
    change: function (id, delta) {
      return cart.setQty(id, cart.qtyOf(id) + Math.round(Number(delta) || 0));
    },
    remove: function (id) { return cart.setQty(id, 0); },
    coupon: { get: readCoupon, set: writeCoupon, clear: function () { return writeCoupon(""); } },
    onChange: function (fn) {
      document.addEventListener("atyab:cart", function (e) { fn(e.detail && e.detail.items ? e.detail.items : readCart()); });
    }
  };

  /* شارة العدد فوق أيقونة العربة في الهيدر (حمراء، تظهر عند وجود عناصر) */
  function syncCartBadge(pulse) {
    var badge = $("#cartCount");
    if (!badge) return;
    var n = cart.count();
    badge.textContent = n > 99 ? "99+" : String(n);
    badge.hidden = n <= 0;
    var btn = $("#cartBtn");
    if (btn) btn.setAttribute("aria-label", n > 0 ? "عربة التسوق — " + n + " قطعة" : "عربة التسوق");
    if (pulse && n > 0) {
      badge.classList.remove("is-pop");
      void badge.offsetWidth;
      badge.classList.add("is-pop");
    }
  }

  /* أي زر «أضف للعربة» يُوضع على أي صفحة: <button data-cart="<id>"> */
  function wireCart() {
    document.addEventListener("click", function (e) {
      var btn = e.target && e.target.closest ? e.target.closest("[data-cart]") : null;
      if (!btn) return;
      e.preventDefault();
      var res = cart.add(Number(btn.getAttribute("data-cart")), 1);
      if (!res.ok) return;
      if (res.limited) toast("أقصى كمية متاحة لهذا العطر (" + cartMax(res.product.id) + " قطع)");
      else toast("أُضيف «" + res.product.name + "» إلى العربة");
      btn.classList.remove("is-pop");
      void btn.offsetWidth;
      btn.classList.add("is-pop");
    });

    /* صفحة العطر تُطلق الحدث (لأنها تحدد الكمية المطلوبة) */
    document.addEventListener("atyab:add-to-cart", function (e) {
      var d = e.detail || {};
      if (d.id == null) return;
      cart.add(d.id, d.qty || 1);
    });

    cart.onChange(function () { syncCartBadge(true); });
    window.addEventListener("storage", function (e) { if (e.key === CART_KEY) syncCartBadge(true); });
    syncCartBadge(false);
  }

  /* ------------------------------------------------------------
     Profile store — بيانات الملف الشخصي (تُحفظ على الجهاز)
     الصفحة الرابعة (قائمة الرغبات) واللاحقة تقرأ من هنا.
     ------------------------------------------------------------ */
  var PROFILE_KEY = "atyab-profile";
  var PROFILE_BLANK = {
    firstName: "", lastName: "", age: "", email: "", phone: "",
    region: "", language: "ar", currency: "SAR",
    address: { city: "", district: "", street: "", building: "", postal: "", landmark: "", type: "home", notes: "", isDefault: false },
    updatedAt: 0, addressUpdatedAt: 0
  };

  function cloneProfile(o) {
    var out = {};
    var keys = Object.keys(PROFILE_BLANK);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (k === "address") {
        var addr = {};
        for (var a in PROFILE_BLANK.address) {
          if (Object.prototype.hasOwnProperty.call(PROFILE_BLANK.address, a)) {
            addr[a] = o && o.address && o.address[a] != null ? o.address[a] : PROFILE_BLANK.address[a];
          }
        }
        out.address = addr;
      } else {
        out[k] = o && o[k] != null ? o[k] : PROFILE_BLANK[k];
      }
    }
    return out;
  }

  function readProfile() {
    try {
      var raw = localStorage.getItem(PROFILE_KEY);
      return cloneProfile(raw ? JSON.parse(raw) : null);
    } catch (e) { return cloneProfile(null); }
  }

  function writeProfile(next) {
    var clean = cloneProfile(next);
    try { localStorage.setItem(PROFILE_KEY, JSON.stringify(clean)); } catch (e) {}
    document.dispatchEvent(new CustomEvent("atyab:profile", { detail: { profile: clean } }));
    return clean;
  }

  var profile = {
    blank: PROFILE_BLANK,
    get: readProfile,
    has: function () {
      var p = readProfile();
      return !!(p.firstName || p.lastName || p.email || p.phone);
    },
    fullName: function () {
      var p = readProfile();
      return [p.firstName, p.lastName].filter(Boolean).join(" ").trim();
    },
    set: function (patch) {
      var next = readProfile();
      for (var k in patch) {
        if (!Object.prototype.hasOwnProperty.call(patch, k)) continue;
        if (k === "address") {
          for (var a in patch.address) {
            if (Object.prototype.hasOwnProperty.call(patch.address, a)) next.address[a] = patch.address[a];
          }
        } else if (k === "updatedAt" || k === "addressUpdatedAt") {
          next[k] = patch[k];
        } else {
          next[k] = patch[k];
        }
      }
      return writeProfile(next);
    },
    reset: function () { return writeProfile(cloneProfile(null)); },
    currency: function () { return readProfile().currency || "SAR"; },
    language: function () { return readProfile().language || "ar"; },
    onChange: function (fn) {
      document.addEventListener("atyab:profile", function (e) { fn(e.detail.profile); });
    }
  };

  /* ------------------------------------------------------------
     العملة: الأسعار مخزَّنة بالريال دائماً، ويُحوَّل العرض فقط.
     Atyab.money.amount(389) → "389" / "381" / "104"
     Atyab.money.format(389) → "389 ر.س" / "381 د.إ" / "$104"
     Atyab.money.html(389)   → "389 <small>ر.س</small>" (رمز العملة صغير وفي موضعه)
     ------------------------------------------------------------ */
  var FALLBACK_CURRENCIES = [
    { key: "SAR", label: "ريال سعودي (ر.س)", symbol: "ر.س", rate: 1, decimals: 0, position: "after" },
    { key: "AED", label: "درهم إماراتي (د.إ)", symbol: "د.إ", rate: 0.97933, decimals: 2, position: "after" },
    { key: "KWD", label: "دينار كويتي (د.ك)", symbol: "د.ك", rate: 0.08181, decimals: 3, position: "after" },
    { key: "BHD", label: "دينار بحريني (د.ب)", symbol: "د.ب", rate: 0.10027, decimals: 3, position: "after" },
    { key: "OMR", label: "ريال عماني (ر.ع)", symbol: "ر.ع", rate: 0.10253, decimals: 3, position: "after" },
    { key: "QAR", label: "ريال قطري (ر.ق)", symbol: "ر.ق", rate: 0.97067, decimals: 2, position: "after" },
    { key: "USD", label: "دولار أمريكي ($)", symbol: "$", rate: 0.26667, decimals: 2, position: "before" }
  ];

  function currencyMeta(code) {
    var list = window.ATYAB_CURRENCIES || FALLBACK_CURRENCIES;
    code = code || profile.currency();
    for (var i = 0; i < list.length; i++) if (list[i].key === code) return list[i];
    return list[0];
  }

  function groupNumber(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  /* رمز العملة حسب اللغة: «ر.س» بالعربية و"SAR" بالإنجليزية */
  function moneySymbol(meta) {
    var en = !!(window.AtyabI18n && window.AtyabI18n.isEn && window.AtyabI18n.isEn());
    return (en && meta.symbolEn) ? meta.symbolEn : meta.symbol;
  }
  function joinSymbol(meta, value) {
    var s = moneySymbol(meta);
    if (meta.position === "before") return (s.length > 1 ? s + " " : s) + value;
    return value + " " + s;
  }

  /* السعر بعملة العرض: تحويل من الريال + فواصل آلاف + الخانات العشرية
     التي تحتاجها العملة (الدينار الكويتي/البحريني والريال العماني = ٣ خانات) */
  function priceValue(sar, meta) {
    var dec = meta && meta.decimals ? meta.decimals : 0;
    var parts = ((Number(sar) || 0) * meta.rate).toFixed(dec).split(".");
    parts[0] = groupNumber(parts[0]);
    return parts.join(".");
  }

  var money = {
    meta: currencyMeta,
    code: function () { return currencyMeta().key; },
    symbol: function () { return moneySymbol(currencyMeta()); },
    decimals: function () { var m = currencyMeta(); return m.decimals || 0; },
    amount: function (sar) { return priceValue(sar, currencyMeta()); },
    format: function (sar) {
      var meta = currencyMeta();
      return joinSymbol(meta, priceValue(sar, meta));
    },
    /* نسخة HTML: رمز العملة داخل <small> وفي موضعه الصحيح
       (قبل الرقم في الدولار، بعده في الريال والدرهم) */
    html: function (sar) {
      var meta = currencyMeta();
      var value = priceValue(sar, meta);
      var symbol = "<small>" + moneySymbol(meta) + "</small>";
      if (meta.position === "before") return (moneySymbol(meta).length > 1 ? symbol + " " : symbol) + value;
      return value + " " + symbol;
    }
  };

  /* ------------------------------------------------------------
     أزرار الصفحات: كل زر يحمل data-page="المفتاح" والوجهة من
       window.ATYAB_PAGES (في src/data.js) — مصدر واحد لكل الروابط.
     غير ذلك يذهب إلى صفحة الصيانة مع اسم الصفحة.
     ------------------------------------------------------------ */
  function pageEntry(key) {
    var pages = window.ATYAB_PAGES || {};
    return pages[key] || null;
  }

  function pageTarget(key) {
    var entry = pageEntry(key);
    if (entry && entry.target) return entry.target;
    return key ? "#maintenance/" + key : "#maintenance";
  }

  function pageLabel(key) {
    var entry = pageEntry(key);
    return entry && entry.label ? entry.label : "";
  }

  function wirePageLinks() {
    $$("[data-page]").forEach(function (el) {
      if (el.tagName === "A") el.setAttribute("href", pageTarget(el.getAttribute("data-page")));
    });

    document.addEventListener("click", function (e) {
      var el = e.target && e.target.closest ? e.target.closest("[data-page]") : null;
      if (!el) return;
      var target = pageTarget(el.getAttribute("data-page"));
      if (el.tagName === "A") { el.setAttribute("href", target); return; }
      e.preventDefault();
      if (window.location.hash === target) {
        if (window.AtyabRouter) window.AtyabRouter.apply();
      } else {
        window.location.hash = target;
      }
    });
  }

  /* إبراز زر الصفحة الحالية في الهيدر */
  function syncNavActive(route) {
    /* نافذة التسجيل/الدخول منبثقة فوق الصفحة الحالية — لا نُغيّر إضاءة الشريط */
    if (route.name === "register") return;
    var activeKey = "perfumes";
    /* الصفحة الرئيسية: زرّها أُزيل من الشريط (تُفتح بالضغط على الشعار) —
       فلا نُضيء شيئاً فيها، ويمنع الإرجاع المبكر اختيار «العطور» تلقائياً */
    if (route.name === "home") activeKey = "__home";
    /* صفحتا القائمة (العطور/البخور) وصفحة المنتج تُضيء زر كتالوجها */
    else if (route.name === "listing" || route.name === "product") activeKey = route.catalog === "incense" ? "incense" : "perfumes";
    /* صفحة العروض: تُضيء زر «العروض» في الهيدر */
    else if (route.name === "offers") activeKey = "offers";
    else if (route.name === "profile") activeKey = "profile";
    else if (route.name === "contact") activeKey = "contact";
    /* صفحات الخط المعلوماتي: «طرق التوصيل» تُضاء لصفحة شركات الشحن */
    else if (route.name === "info") activeKey = route.key === "shipping" ? "shipping" : "__info";
    else if (route.name === "maintenance") activeKey = route.key || "";
    /* صفحة البحث ليست في شريط التنقّل — لا نُضيء شيئاً فيها (زرها في الهيدر يتوهّج) */
    else if (route.name === "search") activeKey = "__search";
    /* قائمة الأمنيات تابعة للحساب — لا تُضيء شيئاً في شريط التنقّل (زر «حسابي» يتوهّج) */
    else if (route.name === "wishlist") activeKey = "__account";

    var links = $$(".navmenu a[data-page]");
    var matched = false;
    links.forEach(function (a) {
      var on = a.getAttribute("data-page") === activeKey;
      if (on) matched = true;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    if (activeKey === "__search" || activeKey === "__account" || activeKey === "__home" || activeKey === "__info") return;
    /* إن لم يوجد زر لهذه الصفحة (مثل قائمة الرغبات) نُبقي «العطور» مضاءة */
    if (!matched) {
      links.forEach(function (a) {
        var on = a.getAttribute("data-page") === "perfumes";
        a.classList.toggle("active", on);
        if (on) a.setAttribute("aria-current", "page");
      });
    }
  }

  function syncProfileDot() {
    var btn = $("#profileBtn");
    if (btn) btn.classList.toggle("has-profile", profile.has());
  }

  /* ------------------------------------------------------------ */
  window.Atyab = {
    theme: { get: readTheme, set: setTheme },
    toast: toast,
    openScreen: openScreen,
    closeScreen: closeScreen,
    wishlist: wishlist,
    cart: cart,
    profile: profile,
    money: money,
    pageTarget: pageTarget,
    pageLabel: pageLabel
  };

  /* ------------------------------------------------------------
     تفعيل الانتقالات بعد جهوزية ملفات الأنماط
     (الحارس في theme.css: html:not(.ready) → transition: none)
     ------------------------------------------------------------ */
  function armTransitions() {
    var root = document.documentElement;
    var armed = false;
    function arm() {
      if (armed) return;
      armed = true;
      root.classList.add("ready");
    }
    /* المسار الأساسي: أول تفاعل حقيقي من المستخدم يعني أن الأنماط مطبَّقة
       قطعاً، فلا يوجد أي احتمال لتجميد انتقال عند أول تطبيق للأنماط. */
    ["pointerdown", "pointermove", "wheel", "touchstart", "keydown", "scroll"].forEach(function (ev) {
      window.addEventListener(ev, arm, { passive: true, once: true });
    });
    /* مسار احتياطي (جلسة بلا أي تفاعل، كأداة لقطة شاشة): ننتظر حتى تصبح
       متغيّرات theme.css فعّالة (`--header-h`) ثم نُفعِّل. */
    function stylesApplied() {
      try {
        var links = $$('link[rel="stylesheet"]');
        for (var i = 0; i < links.length; i++) { if (!links[i].sheet) return false; }
        return !!getComputedStyle(root).getPropertyValue("--header-h").trim();
      } catch (e) { return true; }
    }
    function waitForStyles(tries) {
      if (armed) return;
      if (stylesApplied() || tries >= 60) { arm(); return; }
      setTimeout(function () { waitForStyles(tries + 1); }, 50);
    }
    if (document.readyState === "complete") waitForStyles(0);
    else window.addEventListener("load", function () { waitForStyles(0); });
    setTimeout(arm, 3000);
  }

  function boot() {
    armTransitions();
    wireTheme();
    wireHeader();
    wireScreens();
    wireNewsletter();
    wirePageLinks();
    wireCart();
    syncProfileDot();
    profile.onChange(syncProfileDot);

    /* src/router.js يُحمَّل *بعد* site.js، وعند تحميل ملفات src/ يكون
       document.readyState = "complete" فلا ينتظر DOMContentLoaded.
       لذلك نربط إبراز زر القائمة بعد توفّر الموجّه (بمؤقّت قصير). */
    function wireNav() {
      if (!window.AtyabRouter) return false;
      window.AtyabRouter.onChange(syncNavActive);
      syncNavActive(window.AtyabRouter.current());
      return true;
    }
    if (!wireNav()) {
      var navTries = 0;
      var navTimer = window.setInterval(function () {
        navTries += 1;
        if (wireNav() || navTries > 100) window.clearInterval(navTimer);
      }, 20);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
