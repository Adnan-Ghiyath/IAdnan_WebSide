/* ============================================================
   أطياب الجاسم — صفحة «قيد الصيانة»

   كل زر في الهيدر/الفوتر يحمل data-page="المفتاح"، ووجهته في
   window.ATYAB_PAGES (داخل src/data.js). ما دامت الوجهة تبدأ بـ
   «#maintenance/» فإن هذا السكربت يبني صفحة صيانة أنيقة تعرض اسم
   الصفحة المطلوبة («صفحة البخور قيد الصيانة» مثلاً).

   ★ لربط زر بصفحته الحقيقية لاحقاً: غيّر `target` في window.ATYAB_PAGES
     فقط (وأضف عرض الصفحة للموجّه في src/router.js) — لا حاجة لتعديل هنا.
   ============================================================ */
(function () {
  "use strict";

  var view = document.getElementById("maintenanceView");
  if (!view) return;

  var PAGES = window.ATYAB_PAGES || {};

  var ICON_WRENCH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M15.2 3.4a5.4 5.4 0 0 0-6.6 6.9L3.5 15.4a2.1 2.1 0 0 0 3 3l5.1-5.1a5.4 5.4 0 0 0 6.9-6.6l-3 3-2.8-.7-.7-2.8z"/>' +
    '<path d="m14 14 6.4 6.4"/>' +
    '</svg>';

  var ICON_HOME = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M4 10.6 12 4l8 6.6V20a1 1 0 0 1-1 1h-4.6v-6h-4.8v6H5a1 1 0 0 1-1-1z"/>' +
    '</svg>';

  var ICON_USER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<circle cx="12" cy="8" r="3.7"/><path d="M4.7 20c.7-3.7 3.7-5.7 7.3-5.7s6.6 2 7.3 5.7"/>' +
    '</svg>';

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  /* اسم الصفحة المطلوبة: إما من المفتاح (incense) أو بمطابقة الوجهة */
  function labelFor(route) {
    if (!route) return "";
    if (route.key && PAGES[route.key] && PAGES[route.key].label) return PAGES[route.key].label;
    if (route.hash) {
      for (var k in PAGES) {
        if (Object.prototype.hasOwnProperty.call(PAGES, k) && PAGES[k].target === route.hash) return PAGES[k].label || "";
      }
    }
    if (route.key) {
      for (var j in PAGES) {
        if (Object.prototype.hasOwnProperty.call(PAGES, j) && PAGES[j].target === "#maintenance/" + route.key) return PAGES[j].label || "";
      }
    }
    return "";
  }

  function render(route) {
    var label = labelFor(route);
    var title = label
      ? 'صفحة <span class="mt-page">' + esc(label) + '</span> قيد الصيانة'
      : "هذه الصفحة قيد الصيانة";
    var idLine = (route && route.key)
      ? '<span dir="ltr">#maintenance/' + esc(route.key) + "</span>"
      : "";

    view.innerHTML = '' +
      '<div class="mt-card">' +
        '<div class="mt-inner">' +
          '<span class="mt-badge">' + ICON_WRENCH + '</span>' +
          '<span class="eyebrow">نعتذر عن الإزعاج</span>' +
          '<h1 class="mt-title">' + title + '</h1>' +
          '<p class="mt-text">نعمل حالياً على تجهيز هذه الصفحة على أكمل وجه. ' +
            'يمكنك في الأثناء تصفّح العطور ومشاهدة العروض، وسنُعلن عن جاهزيتها قريباً — ' +
            'شكراً لتفهّمك وثقتك بأطياب الجاسم.</p>' +
          '<div class="mt-actions">' +
            '<a class="btn-primary" href="#perfumes">' + ICON_HOME + '<span>تصفّح العطور الآن</span></a>' +
            '<a class="btn-ghost" data-page="profile" href="#profile">' + ICON_USER + '<span>ملفي الشخصي</span></a>' +
          '</div>' +
          '<div class="mt-track" aria-hidden="true"><i></i></div>' +
          '<p class="mt-note">هذه صفحة مؤقتة، وسيتم ربطها بالصفحة الأصلية قريباً.' +
            (idLine ? ' <span class="mt-note-id">معرّف الربط: ' + idLine + '</span>' : '') +
          '</p>' +
        '</div>' +
      '</div>';
  }

  function sync() {
    var route = window.AtyabRouter ? window.AtyabRouter.current() : null;
    if (!route || route.name !== "maintenance") return;
    render(route);
  }

  if (window.AtyabRouter) {
    window.AtyabRouter.onChange(sync);
    /* ترتيب تحميل ملفات src/ غير مضمون، لذا نُزامن مرة عند التحميل */
    sync();
  }
})();
