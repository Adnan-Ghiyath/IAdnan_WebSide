/* ============================================================
   أطياب الجاسم — صفحة الملف الشخصي (#profile)
   تُبنى كاملة من هنا وتُعرض داخل #profileView (الهيدر والفوتر مشتركان).

   المحتوى:
     • كلام «رابط» أسفل مربّع البيانات يفتح تكملة الصفحة = متطلبات
       العنوان السكني للتوصيل (المدينة/الحي/الشارع/رقم المبنى/الرمز البريدي).
     • البيانات: الاسم، الاسم الأخير، العمر، البريد، الهاتف، اللغة،
       العملة، المنطقة + زر «حفظ التغيّرات».
     • زر ظاهر في الأعلى: «عرض قائمة رغباتي — Show my Wish List».

   التخزين: localStorage عبر Atyab.profile (src/site.js) — لا شيء يُرسل للسيرفر.
   تحويل العملة: Atyab.money (الأسعار بالريال دائماً، والعرض بالعملة المختارة).
   ★ زر «عرض قائمة رغباتي» يفتح صفحة قائمة الأمنيات (#wishlist — src/wishlist.js)،
     ووجهته من `wishlist.target` في src/data.js.
   ============================================================ */
(function () {
  "use strict";

  var view = document.getElementById("profileView");
  var Atyab = window.Atyab;
  if (!view || !Atyab) return;

  var PROFILE = Atyab.profile;

  var LANGUAGES = window.ATYAB_LANGUAGES || [
    { key: "ar", label: "العربية" },
    { key: "en", label: "English" }
  ];
  var CURRENCIES = window.ATYAB_CURRENCIES || [
    { key: "SAR", label: "ريال سعودي (ر.س)", symbol: "ر.س", rate: 1, position: "after" },
    { key: "AED", label: "درهم إماراتي (د.إ)", symbol: "د.إ", rate: 0.98, position: "after" },
    { key: "USD", label: "دولار أمريكي ($)", symbol: "$", rate: 0.2667, position: "before" }
  ];
  var REGIONS = window.ATYAB_REGIONS || [];

  var ADDRESS_REQUIRED = ["city", "district", "street", "building"];

  /* ------------------------------------------------------------ */
  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function trim(value) { return String(value == null ? "" : value).trim(); }

  function val(id) { var el = document.getElementById(id); return el ? el.value : ""; }
  function setVal(id, value) { var el = document.getElementById(id); if (el) el.value = value == null ? "" : String(value); }

  function group(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  function byKey(list, key) {
    for (var i = 0; i < list.length; i++) if (String(list[i].key) === String(key)) return list[i];
    return null;
  }

  function labelOf(list, key) {
    var found = byKey(list, key);
    return found ? found.label : "";
  }

  /* اسم مختصر للأعمال الطويلة: «ريال سعودي (ر.س)» → «ريال سعودي» */
  function shortLabel(label) {
    return String(label == null ? "" : label).replace(/\s*\([^)]*\)\s*$/, "").trim();
  }

  function stamp(ts) {
    var d = new Date(Number(ts) || 0);
    return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
  }

  var ICON = {
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13"/><path d="m12 5 7 7-7 7"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.4 4.7 13.3a4.6 4.6 0 0 1 0-6.5 4.6 4.6 0 0 1 6.5 0l.8.8.8-.8a4.6 4.6 0 0 1 6.5 0 4.6 4.6 0 0 1 0 6.5Z"/></svg>',
    save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3.6h10.4L20.4 8.6v11.8H5z"/><path d="M8.6 3.6v5.8h6.8V3.6"/><path d="M8.6 20.4v-5.8h6.8v5.8"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21.2s7.2-5.6 7.2-11.4a7.2 7.2 0 1 0-14.4 0c0 5.8 7.2 11.4 7.2 11.4Z"/><circle cx="12" cy="9.6" r="2.6"/></svg>',
    chev: '<svg class="pf-address-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>'
  };

  /* ------------------------------------------------------------
     حقول النموذج
     ------------------------------------------------------------ */
  function optionsHtml(list, selected, placeholder) {
    var html = placeholder ? '<option value="">' + esc(placeholder) + "</option>" : "";
    return html + list.map(function (o) {
      var key = o && o.key != null ? o.key : o;
      var label = o && o.label != null ? o.label : o;
      return '<option value="' + esc(key) + '"' + (String(key) === String(selected) ? " selected" : "") + ">" + esc(label) + "</option>";
    }).join("");
  }

  function fieldHtml(o) {
    var common = ' id="' + o.id + '" name="' + (o.name || o.id) + '"' +
      (o.dir ? ' dir="' + o.dir + '"' : "") +
      (o.inputmode ? ' inputmode="' + o.inputmode + '"' : "") +
      (o.maxlength ? ' maxlength="' + o.maxlength + '"' : "") +
      (o.autocomplete ? ' autocomplete="' + o.autocomplete + '"' : "") +
      (o.placeholder ? ' placeholder="' + esc(o.placeholder) + '"' : "");
    var control;
    if (o.tag === "select") control = '<select class="pf-input pf-select pf-control"' + common + ">" + (o.options || "") + "</select>";
    else if (o.tag === "textarea") control = '<textarea class="pf-input pf-control"' + common + "></textarea>";
    else control = '<input type="' + (o.type || "text") + '" class="pf-input pf-control"' + common + ">";

    return '<div class="pf-field' + (o.wide ? " is-wide" : "") + '">' +
      '<label class="pf-label" for="' + o.id + '">' + esc(o.label) + (o.req ? " <em>مطلوب</em>" : " <em>اختياري</em>") + "</label>" +
      control +
      '<p class="pf-err"></p>' +
    "</div>";
  }

  /* ------------------------------------------------------------
     بناء الصفحة (مرة واحدة)
     ------------------------------------------------------------ */
  var els = {};
  var addrType = "home";

  function build() {
    view.innerHTML = '' +

    /* شريط علوي: رجوع + مسار */
    '<div class="pf-top">' +
      '<a class="pf-back" href="#perfumes" data-page="perfumes">' + ICON.back + '<span>رجوع إلى العطور</span></a>' +
      '<span class="pf-crumb">حسابي / <b>الملف الشخصي</b></span>' +
    '</div>' +

    /* الترويسة + زر قائمة الرغبات (ظاهر في الأعلى) */
    '<div class="pf-hero">' +
      '<div class="pf-hero-copy">' +
        '<span class="eyebrow">حسابي</span>' +
        '<h1>ملفي الشخصي</h1>' +
        '<p class="pf-sub">أضف بياناتك واختر المنطقة واللغة والعملة التي تفضّل التسوّق بها، ثم أكمل عنوان التوصيل — وسنستخدمها في طلباتك القادمة.</p>' +
      '</div>' +
      '<a class="pf-wish" data-page="wishlist" href="#wishlist">' + ICON.heart +
        '<span>عرض قائمة رغباتي<small>Show my Wish List</small></span>' +
      '</a>' +
    '</div>' +

    '<div class="pf-body">' +

      /* ===== بطاقة الهوية ===== */
      '<aside class="pf-side">' +
        '<div class="pf-avatar" data-avatar aria-hidden="true">؟</div>' +
        '<div>' +
          '<p class="pf-side-name" data-side-name>زائر جديد</p>' +
          '<p class="pf-side-mail" data-side-mail>لم تُضف بريدك بعد</p>' +
        '</div>' +
        '<ul class="pf-facts">' +
          '<li><span>المنطقة</span><b data-fact="region" class="is-wait">غير محدّدة</b></li>' +
          '<li><span>اللغة</span><b data-fact="language">العربية</b></li>' +
          '<li><span>العملة</span><b data-fact="currency">ريال سعودي</b></li>' +
          '<li><span>عنوان التوصيل</span><b data-fact="address" class="is-wait">غير مكتمل</b></li>' +
        '</ul>' +
      '</aside>' +

      '<div class="pf-main">' +

        /* ===== المربّع: البيانات الشخصية + حفظ التغيّرات ===== */
        '<div class="pf-card">' +
          '<div class="pf-card-head">' +
            '<div>' +
              '<h2>البيانات الشخصية</h2>' +
              '<p>تُحفظ على جهازك فقط — لا تُرسل إلى أي سيرفر.</p>' +
            '</div>' +
            '<span class="pf-status" data-status>لم يُحفظ بعد</span>' +
          '</div>' +

          '<form class="pf-fields" data-form novalidate>' +
            fieldHtml({ id: "pfFirstName", label: "الاسم", req: true, type: "text", autocomplete: "given-name", placeholder: "مثال: عبدالله" }) +
            fieldHtml({ id: "pfLastName", label: "الاسم الأخير", type: "text", autocomplete: "family-name", placeholder: "مثال: الجاسم" }) +
            fieldHtml({ id: "pfAge", label: "العمر", type: "text", inputmode: "numeric", maxlength: 3, placeholder: "مثال: 32" }) +
            fieldHtml({ id: "pfPhone", label: "رقم الهاتف", req: true, type: "tel", dir: "ltr", inputmode: "tel", autocomplete: "tel", placeholder: "05XXXXXXXX" }) +
            fieldHtml({ id: "pfEmail", label: "البريد الإلكتروني", req: true, type: "email", dir: "ltr", autocomplete: "email", placeholder: "name@example.com", wide: true }) +
            fieldHtml({ id: "pfRegion", label: "المنطقة", req: true, tag: "select", wide: true, options: optionsHtml(REGIONS, "", "— اختر المنطقة —") }) +
            fieldHtml({ id: "pfLanguage", label: "اللغة", tag: "select", options: optionsHtml(LANGUAGES, "ar") }) +
            fieldHtml({ id: "pfCurrency", label: "العملة", tag: "select", options: optionsHtml(CURRENCIES, "SAR") }) +
          '</form>' +

          '<div class="pf-actions">' +
            '<button class="pf-save" type="button" data-profile-save>' + ICON.save + '<span>حفظ التغيّرات</span></button>' +
            '<button class="pf-reset" type="button" data-profile-revert>إلغاء التغيّرات</button>' +
            '<span class="pf-hint" data-hint></span>' +
          '</div>' +
        '</div>' +

        /* ===== كلام بشكل رابط أسفل المربّع → تكملة الصفحة ===== */
        '<div class="pf-address">' +
          '<button class="pf-address-link" type="button" data-address-toggle aria-expanded="false" aria-controls="pfAddressPanel">' +
            ICON.pin +
            '<span>إكمال العنوان للتوصيل' +
              '<span class="pf-address-meta" data-address-meta></span>' +
            '</span>' +
            ICON.chev +
          '</button>' +

          '<div class="pf-address-panel" id="pfAddressPanel" hidden>' +
            '<h3>متطلبات العنوان السكني</h3>' +
            '<p class="pf-address-req"><b>لكي نتمكّن من التوصيل نحتاج:</b> المدينة، الحي، اسم الشارع، رقم المبنى، ' +
              'الرمز البريدي (5 أرقام)، وأقرب معلَم يسهّل وصول المندوب. ويمكنك تحديد نوع العنوان وجعله العنوان الافتراضي.</p>' +

            '<form class="pf-fields" data-address-form novalidate>' +
              fieldHtml({ id: "pfCity", label: "المدينة", req: true, tag: "select", wide: true, options: optionsHtml(REGIONS, "", "— اختر المدينة —") }) +
              fieldHtml({ id: "pfDistrict", label: "الحي", req: true, type: "text", placeholder: "مثال: الملقا" }) +
              fieldHtml({ id: "pfStreet", label: "الشارع", req: true, type: "text", placeholder: "مثال: طريق الملك فهد" }) +
              fieldHtml({ id: "pfBuilding", label: "رقم المبنى", req: true, type: "text", inputmode: "numeric", maxlength: 6, placeholder: "مثال: 3124" }) +
              fieldHtml({ id: "pfPostal", label: "الرمز البريدي", req: true, type: "text", inputmode: "numeric", maxlength: 5, dir: "ltr", placeholder: "13521" }) +
              fieldHtml({ id: "pfLandmark", label: "أقرب معلَم", type: "text", wide: true, placeholder: "مثال: مقابل جامع الأمير سلطان" }) +

              '<div class="pf-field is-wide">' +
                '<span class="pf-label">نوع العنوان <em>اختياري</em></span>' +
                '<div class="pf-pills" role="group" aria-label="نوع العنوان">' +
                  '<button class="pf-pill" type="button" data-address-type="home" aria-pressed="true">المنزل</button>' +
                  '<button class="pf-pill" type="button" data-address-type="work" aria-pressed="false">العمل</button>' +
                '</div>' +
              '</div>' +

              '<div class="pf-field is-wide">' +
                '<label class="pf-label" for="pfNotes">ملاحظات للمندوب <em>اختياري</em></label>' +
                '<textarea class="pf-input pf-control" id="pfNotes" name="notes" placeholder="مثال: البوابة الثانية، الاتصال قبل الوصول"></textarea>' +
                '<p class="pf-err"></p>' +
              '</div>' +

              '<div class="pf-field is-wide">' +
                '<label class="pf-check"><input type="checkbox" id="pfDefault" name="isDefault"> اجعله عنواني الافتراضي</label>' +
              '</div>' +
            '</form>' +

            '<div class="pf-actions">' +
              '<button class="pf-save" type="button" data-address-save>' + ICON.save + '<span>حفظ العنوان</span></button>' +
              '<button class="pf-reset" type="button" data-address-toggle>إغلاق</button>' +
              '<span class="pf-status" data-address-status>غير محفوظ</span>' +
            '</div>' +
          '</div>' +
        '</div>' +

      '</div>' +
    '</div>';

    els.form = view.querySelector("[data-form]");
    els.addressForm = view.querySelector("[data-address-form]");
    els.addrPanel = document.getElementById("pfAddressPanel");
    els.addrToggle = view.querySelector("[data-address-toggle]");
    els.addrMeta = view.querySelector("[data-address-meta]");
    els.addrStatus = view.querySelector("[data-address-status]");
    els.addrDefault = document.getElementById("pfDefault");
    els.status = view.querySelector("[data-status]");
    els.hint = view.querySelector("[data-hint]");
    els.avatar = view.querySelector("[data-avatar]");
    els.sideName = view.querySelector("[data-side-name]");
    els.sideMail = view.querySelector("[data-side-mail]");
  }

  /* ------------------------------------------------------------
     قراءة/كتابة الحقول
     ------------------------------------------------------------ */
  function fillForm(p) {
    setVal("pfFirstName", p.firstName || "");
    setVal("pfLastName", p.lastName || "");
    setVal("pfAge", p.age == null ? "" : p.age);
    setVal("pfEmail", p.email || "");
    setVal("pfPhone", p.phone || "");
    setVal("pfRegion", REGIONS.indexOf(p.region) !== -1 ? p.region : "");
    setVal("pfLanguage", p.language || "ar");
    setVal("pfCurrency", p.currency || "SAR");
    clearErrors(els.form);
    paintCurrencyHint();
  }

  function readForm() {
    return {
      firstName: trim(val("pfFirstName")),
      lastName: trim(val("pfLastName")),
      age: trim(val("pfAge")),
      email: trim(val("pfEmail")),
      phone: trim(val("pfPhone")),
      region: val("pfRegion"),
      language: val("pfLanguage"),
      currency: val("pfCurrency")
    };
  }

  function storedProfile() {
    var p = PROFILE.get();
    return {
      firstName: p.firstName || "", lastName: p.lastName || "",
      age: p.age == null ? "" : String(p.age),
      email: p.email || "", phone: p.phone || "", region: p.region || "",
      language: p.language || "ar", currency: p.currency || "SAR"
    };
  }

  function formDirty() {
    var now = readForm(), saved = storedProfile();
    for (var k in saved) if (String(now[k]) !== String(saved[k])) return true;
    return false;
  }

  function readAddress() {
    return {
      city: val("pfCity"),
      district: trim(val("pfDistrict")),
      street: trim(val("pfStreet")),
      building: trim(val("pfBuilding")),
      postal: trim(val("pfPostal")),
      landmark: trim(val("pfLandmark")),
      type: addrType,
      notes: trim(val("pfNotes")),
      isDefault: !!els.addrDefault.checked
    };
  }

  function filledAddress() {
    var a = PROFILE.get().address;
    return {
      city: a.city || "", district: a.district || "", street: a.street || "",
      building: a.building || "", postal: a.postal || "", landmark: a.landmark || "",
      type: a.type === "work" ? "work" : "home", notes: a.notes || "",
      isDefault: !!a.isDefault
    };
  }

  function fillAddress(a) {
    setVal("pfCity", REGIONS.indexOf(a.city) !== -1 ? a.city : "");
    setVal("pfDistrict", a.district || "");
    setVal("pfStreet", a.street || "");
    setVal("pfBuilding", a.building || "");
    setVal("pfPostal", a.postal || "");
    setVal("pfLandmark", a.landmark || "");
    setVal("pfNotes", a.notes || "");
    addrType = a.type === "work" ? "work" : "home";
    els.addrDefault.checked = !!a.isDefault;
    paintPills();
    clearErrors(els.addressForm);
  }

  function addressDirty() {
    var now = readAddress(), saved = filledAddress();
    for (var k in saved) if (String(now[k]) !== String(saved[k])) return true;
    return false;
  }

  function addressComplete(a) {
    a = a || PROFILE.get().address;
    for (var i = 0; i < ADDRESS_REQUIRED.length; i++) if (!trim(a[ADDRESS_REQUIRED[i]])) return false;
    return /^\d{5}$/.test(trim(a.postal));
  }

  /* ------------------------------------------------------------
     التحقّق
     ------------------------------------------------------------ */
  function mark(id, message) {
    var input = document.getElementById(id);
    if (!input) return false;
    var wrap = input.closest(".pf-field");
    if (wrap) {
      wrap.classList.add("is-bad");
      var err = wrap.querySelector(".pf-err");
      if (err && message) err.textContent = message;
    }
    input.setAttribute("aria-invalid", "true");
    return false;
  }

  function clearErrors(form) {
    Array.prototype.slice.call(form.querySelectorAll(".pf-field")).forEach(function (wrap) {
      wrap.classList.remove("is-bad");
      var err = wrap.querySelector(".pf-err");
      if (err) err.textContent = "";
    });
    Array.prototype.slice.call(form.querySelectorAll("[aria-invalid]")).forEach(function (el) {
      el.removeAttribute("aria-invalid");
    });
  }

  function focusFirstBad(form) {
    var el = form.querySelector(".pf-field.is-bad .pf-input");
    if (!el) return;
    el.focus();
    try { el.scrollIntoView({ block: "center" }); } catch (e) {}
  }

  function validateForm() {
    clearErrors(els.form);
    var v = readForm();
    var ok = true;
    if (!v.firstName || v.firstName.length < 2) ok = mark("pfFirstName", "الرجاء إدخال الاسم (حرفان على الأقل).") && ok;
    if (v.lastName && v.lastName.length < 2) ok = mark("pfLastName", "الاسم الأخير قصير جداً.") && ok;
    if (v.age) {
      var age = Number(v.age);
      if (!/^\d{1,3}$/.test(v.age) || !(age >= 1 && age <= 120)) ok = mark("pfAge", "العمر يجب أن يكون رقماً بين 1 و 120.") && ok;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) ok = mark("pfEmail", "الرجاء إدخال بريد إلكتروني صحيح.") && ok;
    var phone = v.phone.replace(/[\s()-]/g, "");
    if (!/^(?:\+?966|0)?5\d{8}$/.test(phone)) ok = mark("pfPhone", "رقم سعودي يبدأ بـ 05 ويتكوّن من 10 أرقام.") && ok;
    if (!v.region) ok = mark("pfRegion", "الرجاء اختيار المنطقة.") && ok;
    return ok;
  }

  function validateAddress() {
    clearErrors(els.addressForm);
    var a = readAddress();
    var ok = true;
    if (!a.city) ok = mark("pfCity", "الرجاء اختيار المدينة.") && ok;
    if (!a.district || a.district.length < 2) ok = mark("pfDistrict", "الرجاء إدخال اسم الحي.") && ok;
    if (!a.street || a.street.length < 3) ok = mark("pfStreet", "الرجاء إدخال اسم الشارع.") && ok;
    if (!a.building) ok = mark("pfBuilding", "الرجاء إدخال رقم المبنى.") && ok;
    if (!/^\d{5}$/.test(a.postal)) ok = mark("pfPostal", "الرمز البريدي يجب أن يكون 5 أرقام.") && ok;
    return ok;
  }

  /* ------------------------------------------------------------
     الرسم (الحالة الحالية)
     ------------------------------------------------------------ */
  function initials(p) {
    var a = (p.firstName || "").trim().charAt(0);
    var b = (p.lastName || "").trim().charAt(0);
    if (a || b) return (a + " " + b).trim();
    var mail = (p.email || "").trim().charAt(0);
    return mail ? mail.toUpperCase() : "؟";
  }

  function setFact(key, text, wait, ok) {
    var el = view.querySelector('[data-fact="' + key + '"]');
    if (!el) return;
    el.textContent = text;
    el.classList.toggle("is-wait", !!wait);
    el.classList.toggle("is-ok", !!ok);
  }

  function paintSide(p) {
    var name = [p.firstName, p.lastName].filter(Boolean).join(" ").trim();
    if (els.avatar) els.avatar.textContent = initials(p);
    if (els.sideName) els.sideName.textContent = name || "زائر جديد";
    if (els.sideMail) els.sideMail.textContent = p.email || "لم تُضف بريدك بعد";
    setFact("region", p.region || "غير محدّدة", !p.region, false);
    setFact("language", labelOf(LANGUAGES, p.language) || "العربية", false, false);
    setFact("currency", shortLabel(labelOf(CURRENCIES, p.currency)) || "ريال سعودي", false, false);
    var done = addressComplete(p.address);
    setFact("address", done ? "مكتمل ✓" : "غير مكتمل", !done, done);
  }

  function paintStatus() {
    if (!els.status) return;
    var p = PROFILE.get();
    var dirty = formDirty();
    els.status.classList.toggle("is-dirty", dirty);
    els.status.classList.toggle("is-saved", !dirty && !!p.updatedAt);
    els.status.textContent = dirty ? "تغييرات غير محفوظة" : (p.updatedAt ? "محفوظ • " + stamp(p.updatedAt) : "لم يُحفظ بعد");
  }

  function paintAddressStatus() {
    if (!els.addrStatus) return;
    var p = PROFILE.get();
    var dirty = addressDirty();
    els.addrStatus.classList.toggle("is-dirty", dirty);
    els.addrStatus.classList.toggle("is-saved", !dirty && !!p.addressUpdatedAt);
    els.addrStatus.textContent = dirty ? "تغييرات غير محفوظة" : (p.addressUpdatedAt ? "محفوظ • " + stamp(p.addressUpdatedAt) : "غير محفوظ");
  }

  function paintAddressMeta() {
    if (!els.addrMeta) return;
    var a = PROFILE.get().address;
    if (addressComplete(a)) {
      var parts = [a.type === "work" ? "العمل" : "المنزل", a.street, a.district, a.city, a.postal].filter(Boolean);
      els.addrMeta.innerHTML = '<span class="pf-address-done">✓ ' + esc(parts.join(" — ")) + "</span>";
    } else {
      els.addrMeta.textContent = "اضغط هنا لإكمال متطلبات العنوان السكني (المدينة، الحي، الشارع، رقم المبنى، الرمز البريدي).";
    }
  }

  function paintPills() {
    Array.prototype.slice.call(view.querySelectorAll("[data-address-type]")).forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-address-type") === addrType ? "true" : "false");
    });
  }

  function paintCurrencyHint() {
    if (!els.hint) return;
    var code = val("pfCurrency") || PROFILE.currency();
    var meta = byKey(CURRENCIES, code) || CURRENCIES[0];
    var value = group(Math.round(389 * meta.rate));
    var sample = meta.position === "before" ? meta.symbol + value : value + " " + meta.symbol;
    els.hint.textContent = "الأسعار في المتجر ستُعرض بعملتك المختارة — مثال: عطر بـ 389 ر.س سيظهر " + sample + ".";
  }

  function paintAll() {
    var p = PROFILE.get();
    paintSide(p);
    paintStatus();
    paintAddressStatus();
    paintAddressMeta();
  }

  /* ------------------------------------------------------------
     الأفعال
     ------------------------------------------------------------ */
  function saveProfile() {
    if (!validateForm()) {
      Atyab.toast("تحقّق من الحقول المطلوبة");
      focusFirstBad(els.form);
      return;
    }
    var v = readForm();
    v.updatedAt = Date.now();
    PROFILE.set(v);
    paintAll();
    Atyab.toast("تم حفظ التغيّرات");
  }

  function saveAddress() {
    if (!validateAddress()) {
      Atyab.toast("أكمل الحقول المطلوبة في العنوان");
      focusFirstBad(els.addressForm);
      return;
    }
    PROFILE.set({ address: readAddress(), addressUpdatedAt: Date.now() });
    paintAll();
    Atyab.toast("تم حفظ عنوان التوصيل");
  }

  function setAddressOpen(open) {
    if (!els.addrPanel) return;
    els.addrPanel.hidden = !open;
    els.addrToggle.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      /* تيسير: إن لم تُحدَّد مدينة، نبدأ من المنطقة المسجّلة في الملف */
      var p = PROFILE.get();
      if (!val("pfCity") && p.region && REGIONS.indexOf(p.region) !== -1) {
        setVal("pfCity", p.region);
        paintAddressStatus();
      }
    }
  }

  /* ------------------------------------------------------------ */
  if (window.AtyabRouter) {
    window.AtyabRouter.onChange(function (route) {
      syncTitle(route);
      if (route.name === "profile") sync();
    });
  }

  view.addEventListener("click", function (e) {
    var el = e.target.closest ? e.target.closest("[data-profile-save],[data-profile-revert],[data-address-toggle],[data-address-save],[data-address-type]") : null;
    if (!el) return;

    if (el.hasAttribute("data-profile-save")) { e.preventDefault(); saveProfile(); return; }
    if (el.hasAttribute("data-profile-revert")) {
      e.preventDefault();
      fillForm(PROFILE.get());
      paintAll();
      Atyab.toast("تم استرجاع القيم المحفوظة");
      return;
    }
    if (el.hasAttribute("data-address-save")) { e.preventDefault(); saveAddress(); return; }
    if (el.hasAttribute("data-address-toggle")) { e.preventDefault(); setAddressOpen(els.addrPanel.hidden); return; }
    if (el.hasAttribute("data-address-type")) {
      addrType = el.getAttribute("data-address-type") === "work" ? "work" : "home";
      paintPills();
      paintAddressStatus();
      return;
    }
  });

  function onEdit(e) {
    var control = e.target && e.target.closest ? e.target.closest(".pf-control") : null;
    if (!control) return;
    var wrap = control.closest(".pf-field");
    if (wrap && wrap.classList.contains("is-bad")) {
      wrap.classList.remove("is-bad");
      control.removeAttribute("aria-invalid");
    }
    if (control.form === els.form) {
        paintStatus();
        if (control.id === "pfCurrency") paintCurrencyHint();
      } else {
      paintAddressStatus();
    }
  }
  view.addEventListener("input", onEdit);
  view.addEventListener("change", onEdit);

  /* ------------------------------------------------------------
     المزامنة مع المسار + التخزين
     ------------------------------------------------------------ */
  /* عنوان صفحة القائمة يملكه src/catalog.js (يختلف بين العطور والبخور)،
     فلا نُعيده إلى عنوان ثابت وإلا محا عنوان البخور. */
  function listingTitle(route) {
    var cat = window.ATYAB_catalog ? window.ATYAB_catalog(route && route.catalog) : null;
    return "أطياب الجاسم — " + (cat ? cat.label : "");
  }

  function syncTitle(route) {
    if (!route) return;
    if (route.name === "profile") document.title = "ملفي الشخصي — أطياب الجاسم";
    else if (route.name === "listing") document.title = listingTitle(route);
  }

  function sync() {
    var route = window.AtyabRouter ? window.AtyabRouter.current() : null;
    if (!route || route.name !== "profile") return;
    var p = PROFILE.get();
    if (!formDirty()) fillForm(p);
    if (els.addrPanel.hidden || !addressDirty()) fillAddress(p.address);
    paintAll();
  }

  function boot() {
    build();

    /* إرسال النموذج بالضغط على Enter = حفظ */
    els.form.addEventListener("submit", function (e) { e.preventDefault(); saveProfile(); });
    els.addressForm.addEventListener("submit", function (e) { e.preventDefault(); saveAddress(); });

    var p = PROFILE.get();
    fillForm(p);
    fillAddress(p.address);
    paintAll();
    syncTitle(window.AtyabRouter ? window.AtyabRouter.current() : null);

    PROFILE.onChange(function () {
      var route = window.AtyabRouter ? window.AtyabRouter.current() : null;
      if (!route || route.name !== "profile") return;
      sync();
    });

    sync();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
