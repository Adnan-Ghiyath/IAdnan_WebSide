/* ============================================================
   أطياب الجاسم — تقييمات تجريبية (للعرض فقط)

   الغرض: تعبئة قسم التقييمات بتقييمات جاهزة (أسماء + نجوم + نصوص)
   حتى ترى شكل القسم قبل وصول تقييمات العملاء الحقيقيين، مع بقاء
   صندوق التعليقات الحقيقي (comments-plugin) في الأسفل كما هو.
   التقييمات هنا محلية 100% (لا تُرسَل لأي خادم) ومولَّدة بشكل ثابت
   لكل عطر، أي أن كل عطر يعرض نفس تقييماته في كل مرة.

   ★ لإيقاف التقييمات التجريبية: افتح index.html وأضف السطر
       window.ATYAB_DEMO_REVIEWS = false;
     في «سكربت الإعداد» في أعلى الصفحة (قبل تحميل السكربتات).
     أو أضف نفس السطر في main.pjs.
   ★ لتغيير عدد التقييمات الظاهرة: window.ATYAB_DEMO_COUNT = 6;
     (العدد الكلي المولَّد = العدد + 3، والأخيرة تُظهر بزر «عرض الكل»).
   ============================================================ */
(function () {
  "use strict";

  var ENABLED = typeof window.ATYAB_DEMO_REVIEWS === "boolean" ? window.ATYAB_DEMO_REVIEWS : true;
  var SHOW = Number(window.ATYAB_DEMO_COUNT) > 0 ? Math.min(12, Number(window.ATYAB_DEMO_COUNT)) : 5;
  var TOTAL_PER_ITEM = SHOW + 3;

  var hiddenByUser = false;

  var DEMO_NOTE = "نماذج مولَّدة محلياً لعرض الشكل فقط، وليست تقييمات حقيقية. " +
    "تظهر تقييمات عملائك الفعلية في صندوق «أضف تقييمك» بالأسفل.";

  /* ---------- أدوات ---------- */
  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function rng(seed) {
    var t = seed >>> 0;
    return function () {
      t += 0x6d2b79f5;
      var r = Math.imul(t ^ (t >>> 15), 1 | t);
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  function pick(r, arr) { return arr[Math.floor(r() * arr.length)]; }

  function shuffled(r, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function group(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* ---------- النجمة ---------- */
  var STAR = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
    '<path d="M12 3.4l2.66 5.6 6.03.84-4.4 4.23 1.1 5.98L12 17.2l-5.39 2.85 1.1-5.98-4.4-4.23 6.03-.84z"/></svg>';

  function starsHtml(rating) {
    var w = Math.max(0, Math.min(100, (rating / 5) * 100)).toFixed(1);
    var row = STAR + STAR + STAR + STAR + STAR;
    return '<span class="rd-stars" role="img" aria-label="' + rating + ' من 5">' +
      '<span class="rd-stars-base">' + row + '</span>' +
      '<span class="rd-stars-fill" style="width:' + w + '%">' + row + '</span>' +
      "</span>";
  }

  var THUMB = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M7 22V11l5-9a2.6 2.6 0 0 1 2.6 2.6V10h4.2a2 2 0 0 1 2 2.3l-1.2 7a2 2 0 0 1-2 1.7H7Z"/>' +
    '<path d="M7 11H3.5V22H7"/></svg>';

  /* ---------- الأسماء ---------- */
  var NAMES = [
    "عبدالله الحربي", "نورة العتيبي", "محمد القحطاني", "سارة الدوسري",
    "فهد الشمري", "ريم الزهراني", "خالد المطيري", "لمى الغامدي",
    "سلطان العنزي", "هند البقمي", "طلال السبيعي", "منى الحمد",
    "بدر الرشيد", "جواهر الفهد", "ياسر العمري", "أسماء الشهري",
    "ماجد التميمي", "دانة الخالدي", "نواف السالم", "عبير الجهني",
    "تركي البلوي", "شهد المالكي", "راكان الحسني", "لطيفة النعيمي",
    "عمر الصانع", "غادة اليوسف", "سعد الماجد", "أمل العوّاد",
    "مشعل الفوزان", "وجدان الراجحي", "عادل الحمود", "رنا الصقعبي",
    "حسن الشهري", "مها الكعبي", "زياد الفريح", "تهاني العمري"
  ];

  var DATES = [
    "قبل يومين", "قبل 3 أيام", "قبل 4 أيام", "قبل 5 أيام", "قبل أسبوع",
    "قبل 9 أيام", "قبل أسبوعين", "قبل 3 أسابيع", "قبل شهر", "قبل شهرين", "قبل 4 أشهر"
  ];

  /* ---------- نصوص التقييمات (تستخدم {p} اسم العطر و{note} نفحة منه) ---------- */
  var PRODUCT_TEXTS = [
    "طلبت «{p}» بعد ما نصحني به صديق، وما توقعت هذي الجودة. الريحة فخمة وتثبت عليّ اليوم كامل.",
    "من أول بخّة عرفت إنه مختلف: نفحة {note} تبدو من البداية، وبعد ساعة تطلع نفحة دافئة تجنّن.",
    "وصلني بسرعة والتغليف كان فخماً جداً، يستاهل يكون هدية. العطر نفسه ثقيل بالمعنى الحلو وراقي.",
    "جربت عطور أغلى منه كثير، لكن «{p}» يعطي قيمة أعلى من سعره بمراحل. طلبت ثنتين ثانية لأخواني.",
    "بالنسبة لي هو عطر الشتاء: نفحة {note} تعطي دفئاً غريباً، وكل من يجلس جنبي يسألني عن الريحة.",
    "حلو لكن أحسه أقوى شوي من ذوقي، مع ذلك يستاهل. الثبات حول ٧ ساعات والفوحان ممتاز.",
    "هدية لزوجتي وما توقعت تعجبها لهذي الدرجة، وصار عطرها اليومي بلا منافس.",
    "استخدمته في مناسبة وكل الناس سألتني وش العطر. رجعت أشتريه مرة ثانية وثالثة.",
    "الجودة ممتازة والريحة نظيفة مو مبالغ فيها. مناسب للدوام والطلعات اليومية.",
    "كنت متردّد آخذه بدون ما أشمه، بس نفحة {note} مذكورة في الوصف وطلع الوصف دقيقاً مئة بالمئة.",
    "التوصيل وصل بيومين والتغليف محترم. العطر جميل، وأتمنى بس يوفرون حجم أكبر.",
    "أفضل ما جربت في هذي الفئة. يثبت على الثوب من الصلاة للصلاة وبعدها باقي فيه.",
    "ريحته أنيقة وهادية، ما فيها أي ثقل. لبسته للمكتب وأحس فيه راقياً بدون مبالغة.",
    "ثاني طلب لي من أطياب الجاسم، والصراحة خدمتهم أفضل من المتاجر الكبيرة. العطر كما هو موصوف تماماً.",
    "فوحانه قوي بس مو مزعج، وناس كثير سألتني عنه. قيمة رهيبة مقابل السعر.",
    "تبدأ الحكاية بنفحة {note}، وبعدها تصير الريحة أدفأ وأعمق، وبالليل تصير أحلى.",
    "خذيته لعريس أخوي وكانت لقطة، الكل مدحه والتغليف ساعد يطلع فخماً.",
    "جيد جداً لكن التثبيت عندي حول ٥ ساعات بس، يمكن بحكم بشرتي. الريحة نفسها تجنّن.",
    "خفيف ومنعش ويصلح لكل يوم، ما أحس بتعب منه. أخذت حجم {size} وناوي أجدد.",
    "صراحة تجاوز توقعاتي. كنت آخذ عطوراً من برّا، وهذا أول واحد محلي يقنعني.",
    "العلبة والتغليف شيء ثاني، والريحة ثابتة من الصبح للمساء. أنصح فيه بقوة.",
    "فخم وفيه نفحة شرقية غنية، وبسعر أقل من نص سعر العلامات المشهورة.",
    "سألني ثلاثة أشخاص عن العطر في نفس اليوم. ما يحتاج أكثر من هذا تقييماً.",
    "وصلني مغلفاً بعناية مع بطاقة شكر، التفاصيل الصغيرة تفرق. والعطر ما عليه كلام."
  ];

  var STORE_TEXTS = [
    "خدمة عملاء محترمة ورد سريع على الواتساب، وطلبي وصل قبل الموعد المتوقع.",
    "تغليف فخم يليق بالهدايا، وأسعارهم أفضل من المحلات. صرت زبوناً دائماً.",
    "ثاني طلب لي والشغل ثابت: نفس الجودة ونفس السرعة. أسلّم عليهم.",
    "عطور أصلية ومكتوبة بحقّ. طلبت «عود الليل» و«مسك الروح» وكلهن روعة.",
    "أنصح بالتعامل معهم، خصوصاً إذا كنت تبحث عن عطر شرقي بجودة عالية.",
    "الأسعار في العروض ممتازة، أخذت اثنين بثمن واحد تقريباً.",
    "كنت متخوفاً أطلب أونلاين، بس التجربة طلعت أسهل من المتجر نفسه.",
    "طلبت هدية وأرسلوها مباشرة لصاحب المناسبة مع رسالة. خدمة راقية.",
    "المتجر صار مرجعي في العطور الشرقية، ما شاء الله شغل مرتب.",
    "تنوع كبير في العطور والبخور، وكل عطر عنده وصف دقيق يساعدك تختار.",
    "وصل الطلب مغلفاً باحترافية ولا فيه أي نقص. شكراً أطياب الجاسم.",
    "أسعار منطقية وجودة تفوق التوقعات. جربت «{p}» وطلع أحلى من وصفه.",
    "تواصلت معهم بعد الطلب وعدّلوا العنوان بدون أي تعقيد. تعامل مريح.",
    "أفضل متجر عطور تعاملت معه هذي السنة: الجودة والخدمة على مستوى واحد.",
    "شحنتهم سريعة والتغليف يحفظ القوارير بشكل ممتاز. تجربة مريحة من الألف للياء.",
    "اشتريت «{p}» هدية، وطلبوا مني اسم المتجر بعدها. فخر والله.",
    "الأسعار واضحة والعروض حقيقية، ما فيها لف ودوران. تعامل شفاف.",
    "خبرتهم بالعطر اللي أحبه ورّشحوا لي «{p}». طلع اختيارهم في الصميم."
  ];

  /* ---------- نصوص تقييمات البخور (تستخدم {p} و{note} و{size}) ---------- */
  var INCENSE_TEXTS = [
    "طلبت «{p}» للمجلس وما توقعت هذا الفوحان. الرائحة تعبق في البيت ساعات وتلتصق بالثوب.",
    "أفضل بخور جربته: نفحة {note} واضحة من أول ما تحطّه على الفحم، وبعدها تهدأ وتصير أدفأ.",
    "وصلني بسرعة والتغليف فخم، والعلبة تنفع هدية كما هي. البخور ثابت وما يطلع دخان مزعج.",
    "كنت آخذ بخوراً من برّا، وهذا أول واحد محلي يقنعني. جبت منه علبتين ووزّعت على الأهل.",
    "مقدار صغير يكفي المجلس كله، اقتصادي فعلاً. نفحة {note} تعطي دفئاً غريباً في الشتاء.",
    "رائحته شرقية فخمة ومو ثقيلة على النفس. بخّرته في عزيمة وكل من دخل سألني وش نوعه.",
    "الفحم ما يحتاج كثير، قطعة واحدة تكفي. الثبات حول أربع ساعات وريحة المكان تظل بعدها.",
    "رائع للمناسبات والعزايم، والضيوف ما يوقفون سؤال عن نوع البخور.",
    "طلبت طقم الهدايا وطلع أجمل من الصور. التغليف والبطاقة أعطوه قيمة إضافية.",
    "بخور نظيف وقليل الدخان، مناسب للبيت اللي فيه أطفال. نفحة {note} خفيفة وحلوة.",
    "ثاني طلب لي ونفس الجودة بالضبط. أسعارهم أرخص من محلات العود اللي في الأسواق.",
    "حلو جداً لكن أحب أخلطه بنوع ثاني يخفف قوته. مع ذلك يستاهل السعر.",
    "الأقراص السريعة عملية مرة: شغّلتها في السيارة وما تحتاج فحم ولا تحضير.",
    "وصل مغلّف بعناية والرائحة مثل ما هو موصوف في الوصف تماماً.",
    "أعجب والدي كثير وطلب مني أجيب له مثلها. من أفضل ما اشتريت هذي السنة.",
    "معتّق بمعنى الكلمة: رائحة عميقة وما تنتهي بسرعة. قيمة ممتازة مقابل السعر."
  ];

  var INCENSE_STORE_TEXTS = [
    "خدمة عملاء محترمة ورد سريع على الواتساب، وطلبي وصل قبل الموعد المتوقع.",
    "تغليف فخم يليق بالهدايا، وأسعارهم أفضل من محلات العود. صرت زبوناً دائماً.",
    "ثاني طلب لي والشغل ثابت: نفس الفوحان ونفس السرعة. أسلّم عليهم.",
    "بخور أصلي ومكتوب بحقّ. جربت أكثر من نوع وكلهن روعة.",
    "أنصح بالتعامل معهم، خصوصاً إذا كنت تبحث عن بخور معمول بجودة عالية.",
    "الأسعار في العروض ممتازة، أخذت اثنين بثمن واحد تقريباً.",
    "كنت متخوفاً أطلب بخور أونلاين، بس التجربة طلعت أسهل من المحل نفسه.",
    "طلبت هدية وأرسلوها مباشرة لصاحب المناسبة مع رسالة. خدمة راقية.",
    "المتجر صار مرجعي في البخور والعود، ما شاء الله شغل مرتب.",
    "تنوع كبير في العطور والبخور، وكل منتج عنده وصف دقيق يساعدك تختار.",
    "وصل الطلب مغلفاً باحترافية ولا فيه أي نقص. شكراً أطياب الجاسم.",
    "أسعار منطقية وجودة تفوق التوقعات. جربت «{p}» وطلع أحلى من وصفه.",
    "خبرتهم بالبخور اللي أحبه ورشّحوا لي «{p}». طلع اختيارهم في الصميم.",
    "أفضل متجر بخور تعاملت معه هذي السنة: الفوحان والخدمة على مستوى واحد."
  ];

  var REPLIES = [
    "شكراً لك على الثقة، وسعداء أن العطر نال إعجابك. ننتظر طلبك القادم.",
    "شكراً لتقييمك الجميل، كلامك يدفعنا نطوّر أكثر ونهتم بأدق التفاصيل.",
    "يسعدنا رضاك. ننصحك بترتيب العطر في مكان بعيد عن الشمس ليحفظ قوته.",
    "شكراً لك، وكل عام وأنت بخير. نقدّر وقتك في كتابة التجربة.",
    "سعدنا بخدمتك. تواصل معنا على الواتساب في أي وقت لأي استشارة عطرية."
  ];

  /* ---------- توليد التقييمات ---------- */
  function makeReview(r, names, i, tpl, sizeTag, productNames) {
    var rating = (function () {
      var x = r();
      if (x < 0.66) return 5;
      if (x < 0.9) return 4;
      return 3;
    })();

    var name = names[i % names.length];
    var note = sizeTag.note;
    if (note && note.length && typeof note !== "string") note = pick(r, note);
    var text = tpl.replace(/\{p\}/g, productNames ? pick(r, productNames) : sizeTag.name)
      .replace(/\{note\}/g, note || "النفحة الشرقية")
      .replace(/\{size\}/g, sizeTag.size);

    return {
      n: i,
      name: name,
      rating: rating,
      date: DATES[Math.floor(r() * r() * DATES.length)],
      verified: r() < 0.84,
      helpful: Math.floor(r() * 24),
      text: text,
      reply: r() < 0.2 ? pick(r, REPLIES) : "",
      meta: productNames ? ((sizeTag.noun || "عطر") + " «" + sizeTag.name + "»") : ("حجم " + sizeTag.size)
    };
  }

  function notePool(p) {
    var all = [];
    var push = function (str) {
      String(str || "").split(/[،,]|\sو\s|\s+و\s*/).forEach(function (part) {
        part = part.trim();
        if (part.length > 2) all.push(part);
      });
    };
    if (p.notes) { push(p.notes.top); push(p.notes.heart); push(p.notes.base); }
    if (!all.length) return ["النفحة الشرقية"];
    /* نُفضّل النفحات الواضحة (كلمتان أو أكثر) لتقرأ الجملة طبيعية */
    var good = all.filter(function (s) { return s.indexOf(" ") > -1 || s.length >= 5; });
    return good.length ? good : all;
  }

  function buildList(seed, count, opts) {
    var r = rng(seed);
    var names = shuffled(r, NAMES);
    var texts = shuffled(r, opts.texts);
    var list = [];
    for (var i = 0; i < count; i++) {
      list.push(makeReview(r, names, i, texts[i % texts.length], opts.tag, opts.productNames || null));
    }
    return list;
  }

  /* توزيع النجوم: نسب تتوافق تقريباً مع متوسط التقييم */
  function distribution(avg) {
    var five = 0.55 + (avg - 4.5) * 0.95;
    five = Math.min(0.95, Math.max(0.4, five));
    var rest = 1 - five;
    var parts = [five, rest * 0.7, rest * 0.19, rest * 0.06, rest * 0.05];
    var p = parts.map(function (x) { return Math.max(0, Math.round(x * 100)); });
    p[0] += 100 - (p[0] + p[1] + p[2] + p[3] + p[4]);
    return p;
  }

  function summaryHtml(avg, total, salesLine) {
    var dist = distribution(avg);
    var bars = "";
    for (var i = 0; i < 5; i++) {
      var stars = 5 - i;
      bars += '<div class="rd-bar">' +
        '<span class="rd-bar-k">' + stars + " ★</span>" +
        '<span class="rd-bar-track"><i style="width:' + dist[i] + '%"></i></span>' +
        '<span class="rd-bar-v">' + group(Math.round((dist[i] / 100) * total)) + "</span>" +
        "</div>";
    }
    return '<div class="rd-summary">' +
      '<div class="rd-score">' +
        "<b>" + avg.toFixed(1) + "</b>" +
        '<div class="rd-score-side">' + starsHtml(avg) +
          "<small>" + esc(salesLine) + "</small>" +
        "</div>" +
      "</div>" +
      '<div class="rd-bars">' + bars + "</div>" +
      "</div>";
  }

  function listHtml(reviews) {
    return '<ul class="rd-list">' + reviews.map(function (rv, i) {
      var initial = rv.name.charAt(0);
      return '<li class="rd-card"' + (i >= SHOW ? ' hidden data-rd-extra="1"' : "") + ">" +
        '<span class="rd-avatar" aria-hidden="true">' + esc(initial) + "</span>" +
        '<div class="rd-main">' +
          '<div class="rd-top">' +
            '<b class="rd-name">' + esc(rv.name) + "</b>" +
            (rv.verified ? '<span class="rd-verified">شراء موثّق</span>' : "") +
            '<span class="rd-date">' + esc(rv.date) + "</span>" +
          "</div>" +
          starsHtml(rv.rating) +
          '<p class="rd-text">' + esc(rv.text) + "</p>" +
          (rv.reply ? '<div class="rd-reply"><b>ردّ أطياب الجاسم:</b> ' + esc(rv.reply) + "</div>" : "") +
          '<div class="rd-foot">' +
            '<button class="rd-helpful" type="button" data-rd-help="1">' + THUMB +
              '<span>مفيد <span class="rd-help-n">(' + rv.helpful + ")</span></span>" +
            "</button>" +
            '<span class="rd-meta">' + esc(rv.meta) + "</span>" +
          "</div>" +
        "</div>" +
      "</li>";
    }).join("") + "</ul>" +
    (reviews.length > SHOW
      ? '<button class="rd-more" type="button" data-rd-more="1">عرض كل التقييمات (' + reviews.length + ")</button>"
      : "");
  }

  /* ---------- الواجهة العامة ---------- */
  function catalogNoun(id) {
    var cat = window.ATYAB_catalogOf ? window.ATYAB_catalogOf(id) : null;
    return cat ? cat.noun : "عطر";
  }

  function productPanel(p) {
    if (!ENABLED || hiddenByUser || !p) return "";
    var noun = catalogNoun(p.id);
    var isIncense = noun === "بخور";
    var reviews = buildList(Number(p.id) * 7919 + 13, TOTAL_PER_ITEM, {
      texts: isIncense ? INCENSE_TEXTS : PRODUCT_TEXTS,
      tag: { name: p.name, noun: noun, note: notePool(p), size: p.size || (isIncense ? "50 جرام" : "100 مل") }
    });
    var total = Number(p.reviews) || reviews.length;
    var line = group(total) + " تقييماً · " + group(Number(p.sales) || 0) + " عملية شراء";
    var html = summaryHtml(Number(p.rating) || 4.7, total, line);
    return '<div class="rd" data-rd-demo="product">' +
      '<div class="rd-strip">' +
        '<span class="rd-tag">تقييمات تجريبية للعرض</span>' +
        '<p class="rd-note">' + esc(DEMO_NOTE) + "</p>" +
        '<button class="rd-hide" type="button" data-rd-hide="1">إخفاء</button>' +
      "</div>" + html + listHtml(reviews) + "</div>";
  }

  function storePanel(catalogKey) {
    if (!ENABLED || hiddenByUser) return "";
    var cat = window.ATYAB_catalog ? window.ATYAB_catalog(catalogKey || "perfumes") : null;
    var items = cat ? cat.items : (window.ATYAB_PERFUMES || []);
    var noun = cat ? cat.noun : "عطر";
    var isIncense = noun === "بخور";
    var generic = isIncense ? "بخورنا" : "عطرنا";
    var total = 0, weighted = 0;
    items.forEach(function (it) {
      var n = Number(it.reviews) || 0;
      total += n;
      weighted += (Number(it.rating) || 4.7) * n;
    });
    if (!total) { total = items.length * 40; weighted = total * 4.7; }
    var avg = weighted / total;
    var names = items.map(function (it) { return it.name; });
    var reviews = buildList(isIncense ? 51413 : 90210, TOTAL_PER_ITEM, {
      texts: isIncense ? INCENSE_STORE_TEXTS : STORE_TEXTS,
      tag: { name: names.length ? names[0] : generic, noun: noun, note: "", size: isIncense ? "50 جرام" : "100 مل" },
      productNames: names.length ? names : [generic]
    });
    var line = group(total) + " تقييماً · " + group(items.length) + (isIncense ? " منتجاً في قسم البخور" : " عطراً في المتجر");
    return '<div class="rd" data-rd-demo="' + (isIncense ? "store-incense" : "store") + '">' +
      '<div class="rd-strip">' +
        '<span class="rd-tag">تقييمات تجريبية للعرض</span>' +
        '<p class="rd-note">' + esc(DEMO_NOTE) + "</p>" +
        '<button class="rd-hide" type="button" data-rd-hide="1">إخفاء</button>' +
      "</div>" + summaryHtml(avg, total, line) + listHtml(reviews) + "</div>";
  }

  /* ---------- التفاعل: إخفاء / عرض الكل / زر «مفيد» ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;

    var hide = t.closest("[data-rd-hide]");
    if (hide) {
      var wrap = hide.closest(".rd");
      if (wrap) { wrap.hidden = true; hiddenByUser = true; }
      return;
    }

    var more = t.closest("[data-rd-more]");
    if (more) {
      var host = more.closest(".rd");
      if (host) {
        Array.prototype.forEach.call(host.querySelectorAll("[data-rd-extra]"), function (el) {
          el.hidden = false;
        });
        more.hidden = true;
      }
      return;
    }

    var help = t.closest("[data-rd-help]");
    if (help) {
      var num = help.querySelector(".rd-help-n");
      var on = help.classList.toggle("is-on");
      if (num) {
        var n = parseInt(String(num.textContent).replace(/[()]/g, ""), 10) || 0;
        num.textContent = "(" + Math.max(0, n + (on ? 1 : -1)) + ")";
      }
    }
  });

  window.AtyabDemoReviews = {
    enabled: ENABLED,
    product: productPanel,
    store: storePanel,
    html: function (kind, payload) {
      return kind === "product" ? productPanel(payload) : storePanel();
    }
  };
})();
