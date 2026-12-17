/* أطياب الجاسم — إعداد Firebase Cloud Messaging للويب (FCM).
   ----------------------------------------------------------------
   • هذا الملف وحده يحدد مشروع Firebase ومفتاح VAPID العلني.
   • الإنتاج: استبدل قيم REPLACE_ME هنا فقط — بلا أي تغيير في الكود.
   • مشروع التجربة الحالي: projectId = REPLACE_ME.
   • ملاحظة أمان: هذه القيم علنية بطبيعتها (تظهر في المتصفح) —
     الحماية الحقيقية في قواعد الباك (JWT + ملكية + X-Admin-Key للسطح). */
(function (g) {
  g.ATYAB_FCM_CONFIG = {
    apiKey: "REPLACE_ME",
    authDomain: "REPLACE_ME",
    projectId: "REPLACE_ME",
    messagingSenderId: "REPLACE_ME",
    appId: "REPLACE_ME"
  };
  /* المفتاح العلني من Firebase Console ← Project settings ← Cloud Messaging ← Web Push certificates */
  g.ATYAB_FCM_VAPID_KEY = "REPLACE_ME_WITH_PUBLIC_VAPID_KEY";
})(typeof globalThis !== "undefined" ? globalThis : this);
