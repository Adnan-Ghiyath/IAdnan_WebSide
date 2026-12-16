/* ============================================================
   أطياب الجاسم — موجّه بسيط بالـhash (بدون أي مكتبات)

   المسارات:
     (فارغ) أو #home            → الصفحة الرئيسية (محتوى الموقع الجاهز)
     #perfumes                  → صفحة العطور (القائمة)   — catalog: perfumes
     #incense                   → صفحة البخور (القائمة)   — catalog: incense
     #product/<id>              → صفحة المنتج (عطر أو بخور حسب الـid)
     #profile                   → صفحة الملف الشخصي
     #cart                      → عربة التسوق والفاتورة
     #wishlist                  → قائمة الأمنيات (المفضلة)
     #contact                   → صفحة «تواصل معنا»
     #search                    → صفحة البحث المستقلة (بحث فوري + فلاتر)
     #offers                    → صفحة العروض (شاشة كاملة لكل عرض — src/offers.js)
                                  بلا شريط تصنيفات ولا قسم تقييمات، مثل صفحات
                                  الخط المعلوماتي
     #about / #shipping / #payments / #legal
                                → صفحات الخط المعلوماتي (الشريط الصغير فوق
                                  الهيدر — src/info.js + ATYAB_INFO_PAGES)
     #register / #login         → نافذة إنشاء حساب / تسجيل دخول (شاشة منبثقة
                                  فوق الصفحة الحالية — src/register.js)
     #maintenance/<key>         → صفحة «قيد الصيانة» (اسم الصفحة من ATYAB_PAGES)
     أي مسار آخر غير معروف      → صفحة «قيد الصيانة» أيضاً (لا نعرض صفحة خاطئة)

   كل مسار قائمة يحمل `catalog` (مفتاح الكتالوج في src/data.js)، وصفحة
   القائمة نفسها واحدة — src/catalog.js يعيد بناءها من الكتالوج النشط.

   لماذا hash وليس صفحة HTML منفصلة؟
   - الهيدر والفوتر وأزرار التصنيف مشتركة فعلياً (نسخة واحدة فقط).
   - رابط المشاركة يعمل مباشرة: https://perchance.org/<name>#product/5
     (أي رابط يشير إلى نطاق الـ iframe الداخلي لا يمكن فتحه من الأعلى).

   يُوفّر window.AtyabRouter لكل السكربتات الأخرى.
   ============================================================ */
(function () {
  "use strict";

  var listeners = [];
  /* حالة المسار: last = المسار الحالي، before = الذي سبقه (يُستخدم مثلاً
     ليعرف زر «عد…» في صفحة المنتج أن العميل جاء من صفحة البحث).
     لا نُحدّث «before» إلا إذا تغيّر المسار فعلاً، لأن apply() تُنادى
     أكثر من مرة للمسار نفسه (hashchange + popstate + load). */
  var last = null;
  var before = null;

  function sameRoute(a, b) {
    if (!a || !b) return false;
    return a.name === b.name && a.id === b.id && a.catalog === b.catalog && a.key === b.key && a.mode === b.mode;
  }

  /* كتالوج المنتج حسب الـid (العطور 1-20 والبخور 101+) */
  function catalogKeyFor(id) {
    var cat = window.ATYAB_catalogOf ? window.ATYAB_catalogOf(id) : null;
    return cat ? cat.key : "perfumes";
  }

  function parse(hash, depth) {
    var h = String(hash == null ? (window.location.hash || "") : hash);
    h = h.replace(/^#\/?/, "");
    h = h.replace(/\?.*$/, "");
    var m = /^product\/(\d+)$/.exec(h);
    if (m) {
      var id = Number(m[1]);
      return { name: "product", id: id, catalog: catalogKeyFor(id) };
    }
    /* محرّر المنصّة يضيف #edit إلى رابط المعاينة — نتجاهله حتى تُعرض القائمة */
    if (h === "edit" || /^edit\//.test(h)) return { name: "listing", catalog: "perfumes" };
    if (/^home$/.test(h)) return { name: "home" };
    /* نافذة التسجيل: شاشة منبثقة فوق الصفحة الحالية (لا تُخفي ما تحتها) */
    if (/^register$/.test(h)) return { name: "register", mode: "signup" };
    if (/^login$/.test(h)) return { name: "register", mode: "login" };
    if (/^profile$/.test(h)) return { name: "profile" };
    if (/^cart$/.test(h)) return { name: "cart" };
    if (/^wishlist$/.test(h)) return { name: "wishlist" };
    if (/^contact$/.test(h)) return { name: "contact" };
    if (/^search$/.test(h)) return { name: "search" };
    /* العروض: صفحة شاشات كاملة (عرض لكل منتج) — src/offers.js */
    if (/^offers$/.test(h)) return { name: "offers" };
    /* صفحات الخط المعلوماتي: مسار واحد بأنواع (page) */
    m = /^(about|shipping|payments|legal)$/.exec(h);
    if (m) return { name: "info", page: m[1], key: m[1] };
    /* ★ اختصار قديم غير صحيح: "#info" ليس مساراً حقيقياً (اسمه الكامل مثلاً
       «من نحن» = #about) — نُعيده لصفحته الافتراضية بدل صفحة «قيد الصيانة». */
    if (h === "info") return { name: "info", page: "about", key: "about" };
    if (/^incense$/.test(h)) return { name: "listing", catalog: "incense" };
    m = /^maintenance(?:\/([\w-]+))?$/.exec(h);
    if (m) {
      var mk = m[1] || "";
      /* رابط قديم لصفحة صارت حقيقية (مثل #maintenance/shipping) → نتبع وجهتها */
      var healed = healKnown(mk, depth);
      if (healed) return healed;
      return { name: "maintenance", key: mk };
    }
    if (h === "perfumes") return { name: "listing", catalog: "perfumes" };
    /* بلا hash = الصفحة الرئيسية */
    if (!h || h === "/") return { name: "home" };
    /* مسار غير معروف (صفحة لم تُبنَ بعد) → صفحة الصيانة */
    var unknownKey = h.split("/")[0];
    var healedUnknown = healKnown(unknownKey, depth);
    if (healedUnknown) return healedUnknown;
    return { name: "maintenance", key: unknownKey, hash: "#" + h };
  }

  /* ★ إن كان المفتاح صفحةً حقيقية في ATYAB_PAGES (مثل #info القديم، أو رابط
     #maintenance/shipping صار #shipping) نتّبع وجهتها الحقيقية بدل إظهار
     «قيد الصيانة» — مع تجاهل الوجهات التي هي نفسها صفحات صيانة لتجنّب الدوران. */
  function healKnown(key, depth) {
    if (!key || (depth || 0) >= 3) return null;
    var entry = (window.ATYAB_PAGES || {})[key];
    if (!entry || typeof entry.target !== "string") return null;
    var target = entry.target;
    if (target.charAt(0) !== "#") return null;
    if (target === "#maintenance" || target.indexOf("#maintenance/") === 0) return null;
    var next = parse(target, (depth || 0) + 1);
    return next && next.name === "maintenance" ? null : next;
  }

  function current() { return parse(); }

  function shareUrl(id) {
    var name = window.generatorName || "";
    return "https://perchance.org/" + name + "#product/" + id;
  }

  function show(id) {
    var next = "#product/" + Number(id);
    if (window.location.hash === next) apply();
    else window.location.hash = next;
  }

  function listingRoute(catalogKey) {
    var cat = window.ATYAB_catalog && catalogKey ? window.ATYAB_catalog(catalogKey) : null;
    return cat && cat.route ? cat.route : "#perfumes";
  }

  /* بلا وسيط تذهب إلى قائمة العطور، ومع مفتاح كتالوج تفتح قائمته */
  function showListing(catalogKey) {
    var hash = listingRoute(catalogKey);
    if (window.location.hash === hash) { apply(); return; }
    window.location.hash = hash;
  }

  function go(hash) {
    if (window.location.hash === hash) apply();
    else window.location.hash = hash;
  }

  function showProfile() { go("#profile"); }

  function showHome() { go("#home"); }

  function showCart() { go("#cart"); }

  function showWishlist() { go("#wishlist"); }

  function showContact() { go("#contact"); }

  /* العروض: وجهة زر الهيدر «العروض» (data-page="offers" يعمل تلقائياً من ATYAB_PAGES) */
  function showOffers() { go("#offers"); }

  function showInfo(page) { go("#" + (page || "about")); }

  function showIncense() { go(listingRoute("incense")); }

  function showMaintenance(key) { go(key ? "#maintenance/" + key : "#maintenance"); }

  function showRegister(mode) { go(mode === "login" ? "#login" : "#register"); }

  function apply() {
    var route = current();
    var snapshot = { name: route.name, catalog: route.catalog, id: route.id, key: route.key, mode: route.mode };
    var changed = !sameRoute(last, snapshot);
    /* المسار السابق الفعلي: إن لم يتغيّر المسار نُبقي ما كان عليه */
    var previous = changed ? last : before;
    /* نافذة التسجيل/الدخول شاشة منبثقة فوق الصفحة الحالية:
       لا تُبدّل شيئاً في الصفحة التي تحتها، ولا نُحدّث last/before حتى
       يعود زر «عد…» في صفحة المنتج إلى صفحته الصحيحة بعد إغلاقها. */
    var isOverlay = route.name === "register";
    var view = isOverlay
      ? (last && last.name && last.name !== "register" ? last : { name: "home" })
      : route;
    var listing = document.getElementById("listingView");
    var homeView = document.getElementById("homeView");
    var product = document.getElementById("productView");
    var profileView = document.getElementById("profileView");
    var cartView = document.getElementById("cartView");
    var maintenance = document.getElementById("maintenanceView");
    var searchView = document.getElementById("searchView");
    var wishlistView = document.getElementById("wishlistView");
    var contactView = document.getElementById("contactView");
    var infoView = document.getElementById("infoView");
    var offersView = document.getElementById("offersView");
    var foot = document.getElementById("shopBarFoot");
    var bar = document.getElementById("shopBar");
    var reviews = document.getElementById("reviewsSection");
    var isProduct = view.name === "product";
    var isHome = view.name === "home";
    var isPage = view.name === "profile" || view.name === "maintenance" || view.name === "cart" ||
      view.name === "search" || view.name === "wishlist" || view.name === "contact" ||
      view.name === "home" || view.name === "info" || view.name === "offers";

    if (listing) listing.hidden = isProduct || isPage;
    if (homeView) homeView.hidden = !isHome;
    if (product) product.hidden = !isProduct;
    if (profileView) profileView.hidden = view.name !== "profile";
    if (cartView) cartView.hidden = view.name !== "cart";
    if (maintenance) maintenance.hidden = view.name !== "maintenance";
    if (searchView) searchView.hidden = view.name !== "search";
    if (wishlistView) wishlistView.hidden = view.name !== "wishlist";
    if (contactView) contactView.hidden = view.name !== "contact";
    if (infoView) infoView.hidden = view.name !== "info";
    if (offersView) offersView.hidden = view.name !== "offers";
    if (foot) foot.hidden = isProduct || isPage;
    /* شريط التصنيفات وقسم التقييمات خاصان بصفحات العطور فقط */
    if (bar) bar.hidden = isPage;
    if (reviews) reviews.hidden = isPage;

    if (!isOverlay && changed) { before = last; last = snapshot; }

    document.documentElement.setAttribute("data-route", view.name);
    document.documentElement.setAttribute("data-catalog", view.catalog || "perfumes");

    listeners.forEach(function (fn) {
      try { fn(route, previous); } catch (e) { /* لا نكسر المسار بسبب مستمع واحد */ }
    });

    if (!isOverlay && (isProduct || isPage)) {
      try { window.scrollTo({ top: 0, behavior: "auto" }); } catch (e) { window.scrollTo(0, 0); }
    }
  }

  window.AtyabRouter = {
    parse: parse,
    current: current,
    prev: function () { return before; },
    apply: apply,
    show: show,
    showListing: showListing,
    showProfile: showProfile,
    showHome: showHome,
    showCart: showCart,
    showWishlist: showWishlist,
    showContact: showContact,
    showOffers: showOffers,
    showInfo: showInfo,
    showIncense: showIncense,
    showMaintenance: showMaintenance,
    showRegister: showRegister,
    shareUrl: shareUrl,
    listingRoute: listingRoute,
    catalogKey: catalogKeyFor,
    isListing: function () { return current().name === "listing"; },
    isProduct: function () { return current().name === "product"; },
    isProfile: function () { return current().name === "profile"; },
    isHome: function () { return current().name === "home"; },
    isCart: function () { return current().name === "cart"; },
    isWishlist: function () { return current().name === "wishlist"; },
    isContact: function () { return current().name === "contact"; },
    isInfo: function () { return current().name === "info"; },
    isOffers: function () { return current().name === "offers"; },
    isMaintenance: function () { return current().name === "maintenance"; },
    isRegister: function () { return current().name === "register"; },
    onChange: function (fn) { listeners.push(fn); return fn; }
  };

  window.addEventListener("hashchange", apply);
  window.addEventListener("popstate", apply);
  /* الوصول من رابط مباشر: نُطبّق المسار بعد أن تكتمل كل السكربتات أيضاً،
     حتى لا يسبق تطبيق المسار تسجيل مستمعي بقية الملفات. */
  window.addEventListener("load", apply);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", apply);
  } else {
    setTimeout(apply, 0);
  }
})();
