/* ============================================================
   أطياب الجاسم — قسم التقييمات (comments-plugin)

   نفس القسم يظهر في الصفحتين:
     • صفحة العطور (القائمة)  → قناة المتجر العامة (تقييمات المتجر).
     • صفحة العطر الواحد      → قناة خاصة بكل عطر (تقييمات ذلك العطر).
   القناة المنفصلة لكل عطر تعني أن تقييمات «عود الليل» لا تختلط
   بتقييمات « مسك أبيض».

   ملاحظات تقنية:
   - نمرّر الـpromise الناتج من root.commentsPlugin مباشرة إلى innerHTML
     (الطريقة الرسمية للمنصّة)، مع بديل احتياطي إن لم تكن الدالة جاهزة بعد.
   - القناة الواحدة تُبنى مرة واحدة فقط، ويُعاد بناؤها عند تبديل الوضع
     الليلي/النهاري ليلتقط الويدجت الألوان الجديدة.
   ============================================================ */
(function () {
  "use strict";

  var listingBox = document.getElementById("reviewsListing");
  var productBox = document.getElementById("reviewsProduct");
  var titleEl = document.getElementById("reviewsTitle");
  var subEl = document.getElementById("reviewsSub");
  if (!listingBox || !productBox) return;

  var STORE_CHANNEL = "atyab-store-reviews";
  var STORE_LABEL = "تقييمات أطياب الجاسم";

  /* كل كتالوج (العطور / البخور) له مدخل تقييمات مستقل */
  function storeFor(catalogKey) {
    var cat = window.ATYAB_catalog ? window.ATYAB_catalog(catalogKey || "perfumes") : null;
    return {
      title: cat ? cat.reviewsTitle : STORE_LABEL,
      channel: cat ? cat.reviewsChannel : STORE_CHANNEL,
      label: cat ? cat.reviewsChannelLabel : STORE_LABEL
    };
  }

  function nounFor(id) {
    var cat = window.ATYAB_catalogOf ? window.ATYAB_catalogOf(id) : null;
    return cat ? cat.noun : "عطر";
  }

  /* القناة الحالية المعروضة في كل صندوق (لمنع إعادة البناء بلا داعٍ) */
  var mounted = { listing: null, product: null };

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function isNight() {
    return document.documentElement.getAttribute("data-theme") === "night";
  }

  function loadingHtml() {
    return '<div class="reviews-loading" role="status" aria-live="polite">' +
      '<span class="reviews-spinner" aria-hidden="true"></span>' +
      '<span>نُحمّل تقييمات المشترين…</span></div>';
  }

  function errorHtml() {
    return '<p class="reviews-error"><b>تعذّر تحميل التقييمات الآن.</b><br>' +
      'حدّث الصفحة للمحاولة مرة أخرى، ويمكنك دائماً إرسال تجربتك عبر ' +
      '<a class="gold-text" href="mailto:info@atyab-aljasem.com">بريد المتجر</a>.</p>';
  }

  function productChannel(id) { return "atyab-product-" + Number(id); }

  function options(channel, label, placeholder) {
    var dark = isNight();
    var gold = dark ? "#d9b877" : "#a87f2f";
    var ink = dark ? "#f5f2ea" : "#141008";
    var line = dark ? "rgba(217,184,119,0.22)" : "rgba(168,127,47,0.24)";
    var surface = dark ? "rgba(255,255,255,0.045)" : "#ffffff";
    var soft = dark ? "rgba(255,255,255,0.025)" : "#fdfbf6";
    var font = "'Tajawal','Cairo',system-ui,sans-serif";

    return {
      channel: channel,
      channelLabel: label,
      width: "100%",
      height: window.innerWidth < 700 ? 430 : 520,
      newestCommentsAtTop: true,
      commentPlaceholderText: placeholder,
      submitButtonText: "أرسل التقييم",
      forceColorScheme: dark ? "dark" : "light",
      loadFonts: "Tajawal",
      hideFullscreenButton: false,
      containerStyle:
        "font-family:" + font + ";direction:rtl;color:" + ink + ";background:" + soft +
        ";border:1px solid " + line + ";border-radius:16px;padding:4px;",
      messageFeedStyle: "font-family:" + font + ";gap:10px;",
      messageBubbleStyle:
        "font-family:" + font + ";color:" + ink + ";background:" + surface +
        ";border:1px solid " + line + ";border-radius:14px;line-height:1.8;",
      inputAreaStyle:
        "font-family:" + font + ";color:" + ink + ";background:" + surface +
        ";border:1px solid " + line + ";border-radius:14px;",
      submitButtonStyle:
        "font-family:" + font + ";font-weight:700;color:#1a1408;border:0;border-radius:12px;" +
        "background:linear-gradient(135deg,#dcb45f 0%,#b8862f 55%,#8a641d 100%);",
      submitButtonSuccessText: "تم إرسال تقييمك — شكراً لك",
      settingsButtonStyle: "color:" + gold + ";",
      fullscreenButtonStyle: "color:" + gold + ";"
    };
  }

  /* ---------- التركيب ---------- */
  function mount(slot, box, channel, label, placeholder, demoHtml, liveTitle) {
    if (!box) return;
    if (mounted[slot] === channel && box.querySelector("[data-live]") &&
        !box.querySelector(".reviews-loading")) return;
    mounted[slot] = channel;

    box.innerHTML =
      (demoHtml || "") +
      '<div class="reviews-live-head">' +
        '<span class="reviews-live-t">' + esc(liveTitle) + "</span>" +
        '<span class="reviews-live-s">تُنشر تقييماتك مباشرة وتظهر لبقية الزوار.</span>' +
      "</div>" +
      '<div class="reviews-live" data-live></div>';

    var live = box.querySelector("[data-live]");
    live.innerHTML = loadingHtml();

    var build = function () {
      if (!window.root || typeof window.root.commentsPlugin !== "function") return false;
      try {
        live.innerHTML = window.root.commentsPlugin(options(channel, label, placeholder));
      } catch (e) {
        live.innerHTML = errorHtml();
      }
      return true;
    };

    if (build()) return;
    /* إن لم يكن البلجن جاهزاً بعد (نادر جدا) نُعيد المحاولة بهدوء */
    var tries = 0;
    var timer = window.setInterval(function () {
      tries += 1;
      if (build()) { window.clearInterval(timer); return; }
      if (tries > 25) {
        window.clearInterval(timer);
        /* بيئة محلية (بدون سيرفر Perchance) أو تعذّر تحميل البلجن */
        live.innerHTML = '<div class="reviews-error">التقييمات المباشرة تعمل عند نشر الموقع على Perchance ' +
          '(هنا لا يتوفّر خادم التعليقات).</div>';
      }
    }, 200);
  }

  /* ---------- المزامنة مع المسار ---------- */
  function demo() { return window.AtyabDemoReviews || null; }

  function sync() {
    var route = window.AtyabRouter ? window.AtyabRouter.current() : { name: "listing", catalog: "perfumes" };

    if (route.name === "product") {
      var p = window.ATYAB_byId ? window.ATYAB_byId(route.id) : null;
      var name = p ? p.name : "";
      var noun = nounFor(route.id);
      listingBox.hidden = true;
      productBox.hidden = false;
      if (titleEl) titleEl.textContent = name ? "تقييمات " + noun + " «" + name + "»" : "تقييمات المنتج";
      if (subEl) {
        subEl.textContent = name
          ? "آراء من اشتروا «" + name + "» سابقاً. شاركنا تجربتك معه في الأسفل."
          : "شاركنا تجربتك مع هذا المنتج في الأسفل.";
      }
      mount("product", productBox, productChannel(route.id),
        name ? "تقييمات " + noun + " " + name : "تقييمات المنتج",
        name ? "شاركنا تجربتك مع «" + name + "»…" : "شاركنا تجربتك مع هذا المنتج…",
        demo() ? demo().product(p) : "",
        name ? "أضف تقييمك ل" + noun + " «" + name + "»" : "أضف تقييمك");
    } else {
      var store = storeFor(route.catalog);
      listingBox.hidden = false;
      productBox.hidden = true;
      if (titleEl) titleEl.textContent = store.title;
      if (subEl) {
        subEl.textContent = route.catalog === "incense"
          ? "آراء حقيقية من عملاء أطياب الجاسم في البخور، ويمكنك إضافة تقييمك في الأسفل."
          : "آراء حقيقية من عملاء أطياب الجاسم، ويمكنك إضافة تقييمك في الأسفل.";
      }
      mount("listing", listingBox, store.channel, store.label, "اكتب تقييمك لتجربتك مع أطياب الجاسم…",
        demo() ? demo().store(route.catalog) : "",
        "أضف تقييمك للمتجر");
    }
  }

  if (window.AtyabRouter) window.AtyabRouter.onChange(function () { sync(); });
  sync();

  /* الوضع الليلي/النهاري: نُعيد بناء الويدجت ليلتقط الألوان الجديدة.
     (الويدجت يحتفظ باختيار الوضع لحظة بنائه، فلا يتغيّر تلقائياً.) */
  var lastTheme = document.documentElement.getAttribute("data-theme");
  var themeTimer = null;
  var themeObserver = new MutationObserver(function () {
    var now = document.documentElement.getAttribute("data-theme");
    if (now === lastTheme) return;
    lastTheme = now;
    window.clearTimeout(themeTimer);
    themeTimer = window.setTimeout(function () {
      mounted.listing = null;
      mounted.product = null;
      listingBox.innerHTML = "";
      productBox.innerHTML = "";
      sync();
    }, 60);
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  /* واجهة صغيرة للاستخدام من السكربتات الأخرى */
  window.AtyabReviews = { sync: sync, esc: esc };
})();
