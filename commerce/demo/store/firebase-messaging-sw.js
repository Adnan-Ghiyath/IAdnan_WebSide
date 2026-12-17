/* ============================================================
   أطياب الجاسم — Service Worker لإشعارات FCM في الخلفية.
   يُسجَّل من الواجهة فقط بعد نجاح الدخول وموافقة المستخدم —
   لا يعمل قبلها ولا يكسر الموقع لو كان الإعداد ناقصاً.
   الإشعار ثنائي اللغة في جسم واحد — يُعرض كما يصل تماماً.
   ============================================================ */
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");
importScripts("./fcm-config.js");

(function () {
  var cfg = (self.ATYAB_FCM_CONFIG) || null;
  function usable(c) {
    if (!c) return false;
    if (!c.apiKey || String(c.apiKey).indexOf("REPLACE") === 0) return false;
    if (!c.projectId) return false;
    if (!c.messagingSenderId || String(c.messagingSenderId).indexOf("REPLACE") === 0) return false;
    if (!c.appId || String(c.appId).indexOf("REPLACE") === 0) return false;
    return true;
  }
  if (!usable(cfg)) return;
  try {
    firebase.initializeApp(cfg);
  } catch (e) {
    return;
  }
  var messaging = null;
  try {
    messaging = firebase.messaging();
  } catch (e) {
    return;
  }

  messaging.onBackgroundMessage(function (payload) {
    try {
      var n = (payload && payload.notification) || {};
      var d = (payload && payload.data) || {};
      var fcmOpts = (payload && payload.fcmOptions) || {};
      var title = n.title || d.title || "أطياب الجاسم";
      /* الجسم كما هو — لا تقسيم ولا ترجمة هنا (ثنائي اللغة من الباك). */
      var body = n.body || d.body || "";
      var deep = d.deepLink || d.deep_link || fcmOpts.link || "/tracking";
      /* ★ الأيقونة والشارة من الموقع نفسه (روابط علنية https —
         المتصفح يحمّلهما وقت العرض، فلا ملفات محلية ولا سيرفر داخلي). */
      self.registration.showNotification(title, {
        body: body,
        icon: "/icons/icon-192.png",
        badge: "/icons/badge-96.png",
        tag: String(d.orderId || d.cartId || "atyab-push"),
        renotify: true,
        data: {
          deepLink: String(deep),
          type: String(d.type || ""),
          orderId: String(d.orderId || ""),
          cartId: String(d.cartId || "")
        }
      });
    } catch (e) {}
  });

  /* الضغط على الإشعار يفتح deepLink الجاهز مباشرة (روابط بلا '#'). */
  self.addEventListener("notificationclick", function (event) {
    try {
      event.notification.close();
      var deep = (event.notification.data && event.notification.data.deepLink) || "/tracking";
      var url = String(deep);
      event.waitUntil(
        clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
          for (var i = 0; i < list.length; i++) {
            var w = list[i];
            try {
              if (w.url && String(w.url).indexOf(self.location.origin) === 0) {
                w.navigate(url);
                w.focus();
                return;
              }
            } catch (e) {}
          }
          return clients.openWindow(url);
        })
      );
    } catch (e) {}
  });
})();
