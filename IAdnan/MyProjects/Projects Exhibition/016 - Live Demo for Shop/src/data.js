/* ============================================================
   أطياب الجاسم — البيانات (المصدر الوحيد للحقيقة)
   العطور (id 1-20) + البخور (id 101-112) + الكتالوجات + العملات + المناطق + وجهات الأزرار.

   الصور: src/perfumes/1.jpg ... src/perfumes/20.jpg
          src/incense/101.jpg ... src/incense/112.jpg
   لتغيير امتداد الصور أو مكان المجلد: عدّل IMAGE_BASE / INCENSE_IMAGE_BASE / IMAGE_EXT فقط.

   IMPORTANT: PLACEHOLDERS هي صور تجريبية مؤقتة (روابط مستضافة) تُعرض فقط
   إذا لم تكن صورة العطر الأصلية موجودة. بمجرد رفع 1.jpg ... 20.jpg داخل
   مجلد perfumes ستظهر صورك الحقيقية تلقائياً وتبقى هذه مجرد احتياط.
   لتعطيلها: اجعل PLACEHOLDERS = {} .
   ============================================================ */
(function () {
  "use strict";

  var IMAGE_BASE = "src/perfumes/";
  var INCENSE_IMAGE_BASE = "src/incense/";
  var IMAGE_EXT = ".jpg";

  /* التصنيفات الأربعة (أزرار الصفحة) */
  var COLLECTIONS = [
    { key: "bestseller", label: "الأكثر مبيعاً" },
    { key: "hresh", label: "سلسلة عطور هريش الفاخرة" },
    { key: "takat", label: "عطور تاكات" },
    { key: "alezz", label: "عطور العز" }
  ];

  /* التصنيفات الأربعة (أزرار صفحة البخور) */
  var INCENSE_COLLECTIONS = [
    { key: "bestseller", label: "الأكثر مبيعاً" },
    { key: "mabthooth",  label: "بخور معمول" },
    { key: "oud",        label: "عود فاخر" },
    { key: "occasions",  label: "بخور المناسبات" }
  ];

  /* خيارات القائمة المنسدلة (الترتيب) */
  var SORTS = [
    { key: "bestseller", label: "الأكثر مبيعاً" },
    { key: "rating", label: "الأعلى تقييماً" },
    { key: "price-desc", label: "السعر من الأعلى إلى الأسفل" },
    { key: "price-asc", label: "السعر من الأسفل إلى الأعلى" }
  ];

  /* ------------------------------------------------------------
     فلاتر صفحة البحث (src/search.js)

     النوع: يُشتقّ لكل منتج في خاصّية `searchType` عند البناء أدناه:
       العطور        → "perfume" (عطر)
       البخور: kind = oud → "oud" (عود)، وبقية الأنواع → "bakhoor" (بخور)
     لتغيير تصنيف صنف بخور بعينه (مثلاً جعله «عود») عدّل الشرط في
     ATYAB_INCENSE.map أدناه — لا شيء آخر يعتمد على هذا التصنيف.

     الجنس: men / women فقط — والمنتجات «مناسب للجنسين» تظهر في
     الفلترين معاً لأنها تصلح للجميع (والبخور بلا جنس فلا يظهر معهما).
     ------------------------------------------------------------ */
  var SEARCH_TYPES = [
    { key: "perfume", label: "عطر" },
    { key: "oud",     label: "عود" },
    { key: "bakhoor", label: "بخور" }
  ];

  var SEARCH_GENDERS = [
    { key: "men",   label: "للذكر" },
    { key: "women", label: "للأنثى" }
  ];

  /* 20 عطراً للتجريب — id يطابق رقم الصورة */
  var ITEMS = [
    { id: 1,  name: "عود الليل",        desc: "عود كمبودي معتّق مع المسك الأبيض والعنبر.",        price: 389, oldPrice: 470, collection: "bestseller", rating: 4.9, sales: 980 },
    { id: 2,  name: "مسك الروح",        desc: "مسك أبيض ناعم بلمسة عنبرية دافئة تدوم طويلاً.",     price: 189, oldPrice: 240, collection: "bestseller", rating: 4.7, sales: 845 },
    { id: 3,  name: "زعفران ملكي",      desc: "زعفران فاخر مع خشب الصندل والورد الطائفي.",         price: 420, oldPrice: 520, collection: "bestseller", rating: 4.8, sales: 760 },
    { id: 4,  name: "عبير الصحراء",     desc: "نفحة صحراوية جافة من الجلد والتوابل والصندل.",       price: 265, oldPrice: 330, collection: "bestseller", rating: 4.6, sales: 690 },
    { id: 5,  name: "ليلة عشق",         desc: "عنبر دافئ مع الفانيليا والعود والمسك الأسود.",       price: 310, oldPrice: 390, collection: "bestseller", rating: 4.7, sales: 655 },

    { id: 6,  name: "هريش رويال",       desc: "توليفة ملكية من العود والعنبر والزعفران.",           price: 540, oldPrice: 680, collection: "hresh",      rating: 4.9, sales: 520 },
    { id: 7,  name: "هريش نوار",        desc: "بخور دخاني مع المسك الأسود وخشب الأرز.",             price: 480, oldPrice: 610, collection: "hresh",      rating: 4.8, sales: 430 },
    { id: 8,  name: "هريش أوركيد",      desc: "أوركيد مع الياسمين وخشب الأرز والمسك.",              price: 460, oldPrice: 570, collection: "hresh",      rating: 4.7, sales: 375 },
    { id: 9,  name: "هريش بلاتينيوم",   desc: "نفحة معدنية باردة مع العنبر الرمادي والباتشولي.",     price: 520, oldPrice: 650, collection: "hresh",      rating: 4.8, sales: 340 },
    { id: 10, name: "هريش جولد",        desc: "ذهب شرقي من الزعفران والصندل والعنبر.",              price: 590, oldPrice: 740, collection: "hresh",      rating: 4.9, sales: 305 },

    { id: 11, name: "تاكات فايبر",      desc: "زهر البرتقال مع الفواكه البيضاء والمسك.",            price: 175, oldPrice: 220, collection: "takat",      rating: 4.5, sales: 610 },
    { id: 12, name: "تاكات لافندر",     desc: "لافندر هادئ مع المسك والباتشولي.",                   price: 165, oldPrice: 210, collection: "takat",      rating: 4.6, sales: 590 },
    { id: 13, name: "تاكات أمبر",       desc: "عنبر ذهبي مع التوباكو والعسل والقرفة.",              price: 210, oldPrice: 265, collection: "takat",      rating: 4.7, sales: 540 },
    { id: 14, name: "تاكات نيرولي",     desc: "نيرولي منعش مع الحمضيات الخفيفة وزهر الليمون.",       price: 195, oldPrice: 245, collection: "takat",      rating: 4.5, sales: 480 },
    { id: 15, name: "تاكات شيبة",       desc: "شيبة دخانية مع الجلد وخشب الأرز.",                   price: 230, oldPrice: 290, collection: "takat",      rating: 4.6, sales: 455 },

    { id: 16, name: "عز الفخامة",       desc: "عود هندي فخم مع العنبر الأسود والزعفران.",           price: 640, oldPrice: 820, collection: "alezz",      rating: 4.9, sales: 390 },
    { id: 17, name: "عز الشرق",         desc: "توليفة شرقية من البخور والورد الطائفي والعود.",       price: 355, oldPrice: 450, collection: "alezz",      rating: 4.8, sales: 520 },
    { id: 18, name: "عز الياسمين",      desc: "ياسمين طائفي نقي مع المسك الأبيض.",                  price: 285, oldPrice: 360, collection: "alezz",      rating: 4.7, sales: 470 },
    { id: 19, name: "عز العنبر",        desc: "عنبر بحري مع الصندل والفانيليا.",                    price: 330, oldPrice: 415, collection: "alezz",      rating: 4.6, sales: 410 },
    { id: 20, name: "عز الفجر",         desc: "نفحة صباحية من الحمضيات والمسك والخشب الأبيض.",       price: 245, oldPrice: 310, collection: "alezz",      rating: 4.5, sales: 365 }
  ];

  /* صور تجريبية مؤقتة للعطور (تظهر فقط عند غياب الصورة الأصلية) */
  var PLACEHOLDERS = {
    1: "https://user.uploads.dev/file/76c429ccee6fd1ea71e4534cf4bf8c3d.jpg",
    2: "https://user.uploads.dev/file/68a90e60e9c0f5e2f7977a2eb87b3e4b.jpg",
    3: "https://user.uploads.dev/file/c87c27c87b18834da1e555ea44dce598.jpg",
    4: "https://user.uploads.dev/file/b979861cd11f49b1472812e1b3bbcb55.jpg",
    5: "https://user.uploads.dev/file/20b4bc12cd2b53a4a66d56ff7498898d.jpg",
    6: "https://user.uploads.dev/file/b780c31a49f08f36db4d10be8d5b753b.jpg",
    7: "https://user.uploads.dev/file/737d5f25b4e7be4207929c7b0060400a.jpg",
    8: "https://user.uploads.dev/file/e76b7cd63122183ae9a5c3d77412136c.jpg",
    9: "https://user.uploads.dev/file/f1f4c1af5a7f7500393e44cc1bc33a01.jpg",
    10: "https://user.uploads.dev/file/342833e1eb9335e0a6c6d3647ee0f444.jpg",
    11: "https://user.uploads.dev/file/5be8feab1ca1313aa75034edeb0b668e.jpg",
    12: "https://user.uploads.dev/file/c3fc3a393a5c8104e25abb97ab57e30c.jpg",
    13: "https://user.uploads.dev/file/8f9f83b411bcd12a7e92109db2d952ab.jpg",
    14: "https://user.uploads.dev/file/bf0a2151d546786892b1c34f9475655a.jpg",
    15: "https://user.uploads.dev/file/905a47bc2e556ae4bd966acd5d1c10f0.jpg",
    16: "https://user.uploads.dev/file/b308dcc0ec0acd5ae726008328f0dc61.jpg",
    17: "https://user.uploads.dev/file/a979e1ecb6f5d62a6b88e1dc193d6062.jpg",
    18: "https://user.uploads.dev/file/695af516696baf83a1c71034ca49c5bf.jpg",
    19: "https://user.uploads.dev/file/2b65d3a260eac3eadc9b5966818282eb.jpg",
    20: "https://user.uploads.dev/file/9a7267a95a83a997a14cab82cc3d7c55.jpg"
  };

  /* ============================================================
     تفاصيل صفحة العطر (صفحة عرض المنتج)
     gender: men | women | unisex   •   stock: القطع المتبقية
     reviews: عدد المقيّمين   •   size: الحجم   •   notes: الهرم العطري
     story: نصّ «اعرف قصته» (يظهر في النافذة المنبثقة)
     ============================================================ */
  var DETAILS = {
    1:  { gender: "men",    size: "100 مل", stock: 7,  reviews: 128, notes: { top: "زعفران وبرغموت", heart: "ورد طائفي", base: "عود كمبودي، مسك أبيض، عنبر" }, story: "يُقطَّر «عود الليل» من خشب عود كمبودي عُتِّق في مخازننا أكثر من ثلاث سنوات، ثم يُمزج بالمسك الأبيض والعنبر ليمنحك حضوراً هادئاً وثقيلاً في الوقت نفسه. عطر الأمسيات الباردة ومجالس الرجال، يثبت على الثوب أكثر من عشر ساعات." },
    2:  { gender: "women",  size: "100 مل", stock: 14, reviews: 96,  notes: { top: "برغموت وزهر البرتقال", heart: "مسك أبيض، ياسمين", base: "عنبر ناعم، خشب أبيض" }, story: "مسك أبيض صافٍ بلمسة عنبرية دافئة، صُنع ليكون عطرك اليومي الذي لا يُنسى: خفيف عند الصباح، دافئ عند المساء. تركيبته تحتفظ بنعومتها على البشرة ولا تتحول إلى ثقل." },
    3:  { gender: "unisex", size: "100 مل", stock: 5,  reviews: 74,  notes: { top: "زعفران، حبهان", heart: "ورد طائفي، ياسمين", base: "خشب الصندل، عود، عنبر" }, story: "زعفران ملكي يفتح العطر بحرارة ذهبية، ثم يتوسّطه الورد الطائفي القادم من مزارع الطائف، لينتهي على صندل كريمي وعود فاخر. عطر المناسبات بلا منافس." },
    4:  { gender: "men",    size: "100 مل", stock: 11, reviews: 63,  notes: { top: "توابل حارة، حبهان", heart: "جلد، تبغ", base: "صندل، مسك جاف" }, story: "نفحة صحراوية جافة: توابل حارة تهدأ على جلد مدبوغ وصندل جاف. يذكّرك برائحة الطريق الطويل بعد المطر، وهو عطر الرجال الذين لا يحبون الحلويات العطرية." },
    5:  { gender: "women",  size: "100 مل", stock: 9,  reviews: 88,  notes: { top: "فانيليا، برتقال", heart: "مسك أسود، ورد", base: "عنبر، عود، فانيليا" }, story: "دفء العنبر والفانيليا يلتفّ حول المسك الأسود والعود، فيصير العطر ليلة كاملة من الحكايات. مثالي للأجواء الشتوية وللخروج في المساء." },
    6:  { gender: "unisex", size: "100 مل", stock: 4,  reviews: 57,  notes: { top: "زعفران، برغموت", heart: "ورد، ياسمين", base: "عود، عنبر، مسك" }, story: "توليفة ملكية تجمع العود والعنبر والزعفران بنِسب مدروسة لساعات من التوازن. يعبّر عن الذوق الرفيع دون مبالغة، ويليق بالرجل والمرأة على حدّ سواء." },
    7:  { gender: "men",    size: "100 مل", stock: 12, reviews: 49,  notes: { top: "فلفل أسود، برغموت", heart: "بخور، أرز", base: "مسك أسود، عنبر" }, story: "بخور دخاني يمتزج بالمسك الأسود وخشب الأرز، عطر ليلي بامتياز. يمنح صاحبه هالة غامضة وواثقة، ويناسب السهرات والمناسبات المسائية." },
    8:  { gender: "women",  size: "100 مل", stock: 8,  reviews: 41,  notes: { top: "ليتشي، برغموت", heart: "أوركيد، ياسمين", base: "أرز، مسك" }, story: "أوركيد ناعم يتفتّح على ياسمين طازج، ثم يستقرّ على أرز أبيض ومسك نظيف. عطر أنثوي راقٍ يليق بالنهار والعمل، ويترك أثراً لطيفاً في المكان." },
    9:  { gender: "men",    size: "100 مل", stock: 16, reviews: 38,  notes: { top: "برغموت، نعناع", heart: "عنبر رمادي، باتشولي", base: "خشب الأرز، مسك معدني" }, story: "نفحة معدنية باردة تعطي إحساساً بالنظافة والفخامة، تتوسطها عنبر رمادي وباتشولي، وتنتهي بخشب الأرز. عطر عملي أنيق لكل يوم." },
    10: { gender: "unisex", size: "100 مل", stock: 6,  reviews: 44,  notes: { top: "زعفران، حبهان", heart: "صندل، ورد", base: "عنبر، عود ذهبي" }, story: "ذهب شرقي: زعفران وصندل وعنبر بلمسة عود ذهبية. عطر يعطي انطباعاً بالثراء والهدوء، ويصلح هدية لمن تحب." },
    11: { gender: "women",  size: "75 مل",  stock: 21, reviews: 77,  notes: { top: "زهر البرتقال، ماندرين", heart: "فواكه بيضاء، ياسمين", base: "مسك ناعم، خشب أبيض" }, story: "زهر البرتقال الطازج مع فواكه بيضاء ومسك ناعم، عطر يومي مشرق. يفتح المزاج صباحاً ويبقى خفيفاً وأنيقاً حتى العصر." },
    12: { gender: "unisex", size: "75 مل",  stock: 18, reviews: 69,  notes: { top: "لافندر، ليمون", heart: "لافندر فرنسي، مريمية", base: "مسك، باتشولي" }, story: "لافندر هادئ يوازن بين الانتعاش والسكينة، مع مسك وباتشولي يمنحانه عمقاً. عطر النوم والاسترخاء، ومناسب أيضاً للنهار الهادئ." },
    13: { gender: "unisex", size: "75 مل",  stock: 3,  reviews: 52,  notes: { top: "قرفة، برتقال", heart: "عسل، توباكو", base: "عنبر، فانيليا" }, story: "عنبر ذهبي مع توباكو وعسل وقرفة: دفء شرقي حقيقي. الكمية محدودة لأن المواد الخام تُستورد بكميات صغيرة — وهو من أكثر عطورنا طلباً في الشتاء." },
    14: { gender: "women",  size: "75 مل",  stock: 15, reviews: 58,  notes: { top: "نيرولي، ليمون", heart: "زهر الليمون، نيرولي", base: "مسك، خشب أبيض" }, story: "نيرولي منعش مع حمضيات خفيفة وزهر الليمون. عطر نظيف ومبهج، مثالي للصباح وللأجواء الحارة، ولا يثقل البشرة." },
    15: { gender: "men",    size: "75 مل",  stock: 10, reviews: 47,  notes: { top: "برغموت، حبهان", heart: "شيبة، جلد", base: "أرز، مسك دخاني" }, story: "شيبة دخانية مع جلد وخشب الأرز: عطر كلاسيكي بلمسة عصرية. يمنح صاحبه هيبة هادئة، ويليق بالمجالس والمناسبات الرسمية." },
    16: { gender: "men",    size: "100 مل", stock: 5,  reviews: 61,  notes: { top: "زعفران، حبهان", heart: "عود هندي، ورد", base: "عنبر أسود، مسك" }, story: "عود هندي فخم يمتزج بالعنبر الأسود والزعفران ليمنحك أقصى درجات الفخامة. عطر أصدرناه بكمية محدودة، ولمن يعرف العود الأصلي فهو الاختيار الأول." },
    17: { gender: "unisex", size: "100 مل", stock: 13, reviews: 55,  notes: { top: "بخور، برغموت", heart: "ورد طائفي، ياسمين", base: "عود، مسك" }, story: "توليفة شرقية من البخور والورد الطائفي والعود، متوازنة لتناسب الاستخدام اليومي والمناسبات. عطر يعرّفك على الشرق من أول بخّة." },
    18: { gender: "women",  size: "100 مل", stock: 19, reviews: 50,  notes: { top: "ياسمين، برغموت", heart: "ياسمين طائفي، فريزيا", base: "مسك أبيض، خشب" }, story: "ياسمين طائفي نقي بمسك أبيض، عطر ناعم لكنه ليس ضعيفاً: يثبت جيداً ويترك أثراً رقيقاً. مناسب للنهار والمناسبات النهارية." },
    19: { gender: "men",    size: "100 مل", stock: 22, reviews: 45,  notes: { top: "ليمون، برغموت", heart: "عنبر بحري، إبرة الراعي", base: "صندل، فانيليا" }, story: "عنبر بحري منعش مع صندل وفانيليا خفيفة: عطر الخروج اليومي للرجل العصري. منعش في الحرارة، ودافئ في المساء." },
    20: { gender: "unisex", size: "100 مل", stock: 24, reviews: 39,  notes: { top: "حمضيات، ماندرين", heart: "مسك أبيض، زهر", base: "خشب أبيض، عنبر" }, story: "نفحة صباحية من الحمضيات والمسك والخشب الأبيض. عطر البدايات الجديدة: منعش، نظيف، وسهل المحبّة — يناسب الجميع." }
  };

  /* ============================================================
     البخور — 12 منتجاً (id يبدأ من 101 ليبقى مميّزاً عن العطور)
     الصور: src/incense/101.jpg ... src/incense/112.jpg
     ============================================================ */
  var INCENSE_ITEMS = [
    { id: 101, name: "مبخرة الجاسم الذهبية", desc: "مبخرة نحاسية منقوشة يدوياً مع قطع عود كمبودي مختارة.", price: 220, oldPrice: 280, collection: "bestseller", rating: 4.8, sales: 640 },
    { id: 102, name: "عود كمبودي فاخر",      desc: "عود كمبودي أصلي بقطع مختارة ورائحة خشبية دافئة عميقة.", price: 480, oldPrice: 590, collection: "oud",        rating: 4.9, sales: 410 },
    { id: 103, name: "بخور الجاسم الفاخر",   desc: "بخور معمول بخلطة العود والمسك، عمقٌ بلا دخان ثقيل.",     price: 145, oldPrice: 185, collection: "mabthooth",  rating: 4.7, sales: 890 },
    { id: 104, name: "معمول العنبر الذهبي",  desc: "رقائق معمول بماء العنبر وزيت العود الهندي.",             price: 260, oldPrice: 320, collection: "mabthooth",  rating: 4.8, sales: 520 },
    { id: 105, name: "عود هندي معتّق",       desc: "عود هندي عُتِّق خمس سنوات حتى اكتسب نفحة خشبية غنية.",   price: 390, oldPrice: 470, collection: "oud",        rating: 4.8, sales: 300 },
    { id: 106, name: "بخور المجالس",         desc: "بخور معمول بمقدار الاستعمال اليومي لمجالس الضيافة.",      price: 95,  oldPrice: 130, collection: "occasions",  rating: 4.6, sales: 1120 },
    { id: 107, name: "بخور المسك الملكي",    desc: "بخور معمول بالمسك الأبيض والعنبر بثباتٍ طويل.",          price: 135, oldPrice: 170, collection: "bestseller", rating: 4.7, sales: 730 },
    { id: 108, name: "عود كمبودي معمّق",     desc: "قطعة عود كمبودي معمّقة تُستخرج دفعةً محدودة كل موسم.",   price: 620, oldPrice: 780, collection: "oud",        rating: 4.9, sales: 210 },
    { id: 109, name: "علبة بخور الهدايا",    desc: "طقم بخور بثلاث تشكيلات داخل علبة مغلّفة بالشريط الذهبي.", price: 199, oldPrice: 260, collection: "occasions",  rating: 4.7, sales: 480 },
    { id: 110, name: "معتّق الورد",          desc: "بخور معتّق سنتين بالورد الطائفي والمسك الرقيق.",          price: 180, oldPrice: 230, collection: "mabthooth",  rating: 4.8, sales: 560 },
    { id: 111, name: "أقراص بخور سريعة",     desc: "اثنا عشر قرصاً من الفحم المعطّر بالعود للاستعمال السريع.", price: 75,  oldPrice: 99,  collection: "occasions",  rating: 4.5, sales: 940 },
    { id: 112, name: "بخور الورد والزعفران", desc: "قطع بخور ناعمة معتّقة بالورد الطائفي والزعفران.",         price: 240, oldPrice: 300, collection: "bestseller", rating: 4.8, sales: 430 }
  ];

  /* تفاصيل البخور:
     kind/kindLabel: نوع البخور (يظهر بدل شارة «مناسب للرجال/للنساء»)
     size: الوزن   •   stock: القطع المتبقية   •   reviews: عدد المقيّمين
     notes: طبقات الخلطة   •   story: نصّ «اعرف قصته» */
  var INCENSE_DETAILS = {
    101: { kind: "mabkhara", kindLabel: "مبخرة + عود",   size: "طقم كامل",        stock: 8,  reviews: 96,  notes: { top: "عود كمبودي", heart: "عنبر، مسك", base: "صندل، عسل" }, story: "مبخرة نحاسية مصنوعة يدوياً ومطعّمة بنقوش عربية، تأتي مع قطع عود كمبودي مختارة. تُستخدم بالفحم أو بالمبخرة الكهربائية، وتُضفي على المجلس حضوراً دافئاً. تُنظَّف بقطعة قماش جافة بعد أن تبرد تماماً." },
    102: { kind: "oud",      kindLabel: "عود فاخر",      size: "50 جرام",         stock: 6,  reviews: 74,  notes: { top: "عود كمبودي", heart: "خشب دافئ", base: "عنبر، مسك" }, story: "عود كمبودي أصلي يُقطَّع يدوياً إلى رقائق متساوية الحجم لتُبخَّر بالتساوي. رائحته دافئة خشبية تفتح المجلس وتثبت ساعات. يُحفظ في وعاء محكم بعيداً عن الشمس والرطوبة." },
    103: { kind: "mabthooth", kindLabel: "بخور معمول",  size: "50 جرام",         stock: 18, reviews: 140, notes: { top: "ماء العود", heart: "مسك، ورد", base: "صندل، عنبر" }, story: "خلطتنا الأساسية: رقائق بخور معمول بماء العود والمسك، تُبخَّر بلا دخان ثقيل فتبقى الرائحة عالقة في الثوب والكنب. أكثر ما يُطلب للاستعمال اليومي لأنها تجمع الثبات والسعر المتوازن." },
    104: { kind: "mabthooth", kindLabel: "بخور معمول",  size: "40 جرام",         stock: 9,  reviews: 88,  notes: { top: "عنبر ذهبي", heart: "زيت عود هندي", base: "مسك، صندل" }, story: "رقائق معمول تُنقع بماء العنبر وزيت العود الهندي ثم تُجفَّف على مراحل، فتعطي فوحاناً ذهبياً فخماً. تُنتَج دفعات صغيرة لأن النقع يستغرق أسبوعين كاملين." },
    105: { kind: "oud",      kindLabel: "عود فاخر",      size: "30 جرام",         stock: 5,  reviews: 61,  notes: { top: "عود هندي", heart: "خشب الأرز", base: "عنبر، جلد" }, story: "قطع عود هندي عُتِّقت خمس سنوات في مخازننا حتى اكتسبت نفحة خشبية غنية وناعمة في الوقت نفسه. مثالي للمجالس والمناسبات الرسمية، ويكفي منه مقدار صغير ليملأ المكان." },
    106: { kind: "mabthooth", kindLabel: "بخور معمول",  size: "100 جرام",        stock: 25, reviews: 165, notes: { top: "عود، مسك", heart: "ورد، عنبر", base: "صندل، عسل" }, story: "بخور معمول بمقدار الاستعمال اليومي لمجالس الضيافة: مقدار سخيّ من الرقائق برائحة ثابتة وسعر يناسب الاستهلاك اليومي. الخيار العملي لمن يستقبل الضيوف كثيراً." },
    107: { kind: "mabthooth", kindLabel: "بخور معمول",  size: "50 جرام",         stock: 14, reviews: 120, notes: { top: "مسك أبيض", heart: "عنبر، ياسمين", base: "صندل، فانيليا" }, story: "بخور معمول بالمسك الأبيض والعنبر، رائحة نظيفة دافئة تناسب البيت والمكتب. يُبخَّر منه مقدار صغير فيكفي المجلس كله، ولا يترك دخاناً مزعجاً." },
    108: { kind: "oud",      kindLabel: "عود فاخر",      size: "30 جرام",         stock: 4,  reviews: 57,  notes: { top: "عود كمبودي معمّق", heart: "خشب، زعفران", base: "عنبر أسود، مسك" }, story: "قطعة عود كمبودي معمّقة تُستخرج دفعةً محدودة كل موسم، وهي أعلى درجات الفخامة في متجرنا. لا يتوفر منها إلا القليل، وكثيراً ما تنتهي قبل أن يُعلن عنها." },
    109: { kind: "gift",     kindLabel: "طقم هدايا",     size: "3 تشكيلات",       stock: 11, reviews: 79,  notes: { top: "عود، ورد", heart: "مسك، عنبر", base: "صندل، عسل" }, story: "طقم بخور داخل علبة مغلّفة بالشريط الذهبي مع بطاقة إهداء، جاهز للإهداء كما هو. يضم ثلاث تشكيلات مختلفة: عود، وممعول بالورد، ومعمول بالمسك. الاختيار الأسهل لهدية مناسبات." },
    110: { kind: "muattar",  kindLabel: "بخور معتّق",    size: "40 جرام",         stock: 12, reviews: 92,  notes: { top: "ورد طائفي", heart: "مسك، عود", base: "صندل، فانيليا" }, story: "بخور معتّق سنتين بالورد الطائفي والمسك الرقيق، رائحة زهرية هادئة تعطّر المكان بلطف. المفضّل في المساء والجلسات العائلية، ولا يثقل الهواء." },
    111: { kind: "tablets",  kindLabel: "أقراص بخور",    size: "12 قرصاً",        stock: 30, reviews: 150, notes: { top: "عود", heart: "مسك", base: "عنبر" }, story: "اثنا عشر قرصاً من الفحم المعطّر بالعود، تُشعل بالولّاعة مباشرة بلا فحم ولا تحضير. مناسبة للسيارة والمكتب والرحلات، وتنطفئ وحدها فتُترك بلا انتباه." },
    112: { kind: "muattar",  kindLabel: "بخور معتّق",    size: "50 جرام",         stock: 7,  reviews: 66,  notes: { top: "ورد طائفي", heart: "زعفران، مسك", base: "عود، صندل" }, story: "قطع بخور ناعمة معتّقة بالورد الطائفي والزعفران، تفتح بلون ذهبي ورائحة شرقية فاخرة. من إصداراتنا الموسمية التي نُنتجها بكميات محدودة كل عام." }
  };

  /* ألوان/تسميات الجنس المناسب */
  var GENDERS = {
    men: "مناسب للرجال",
    women: "مناسب للنساء",
    unisex: "مناسب للجنسين"
  };

  /* ============================================================
     صفحة «تواصل معنا» — محتوى الصفحة من هنا (مصدر واحد)
     ★ لتغيير رقم الواتساب أو البريد أو معرّف تلغرام: عدّل `channels` فقط.
       (يظهر هنا أيضاً في الفوتر: تأكّد من تحديث الفوتر في index.html إن غيّرته)
     ============================================================ */
  var CONTACT = {
    eyebrow: "خدمة العملاء",
    title: "تواصل",
    titleGold: "معنا",
    lead: "للمساعدة والاستفسار عن أي عطر أو عود أو بخور، ولطلب النصيحة في اختيار المناسب لك — فريق أطياب الجاسم معك من أول رسالة حتى آخر قطرة.",
    text: "اختر الطريقة الأقرب لك من الأقسام الثلاثة أدناه، وسيصلك ردّنا في أقرب وقت. وإن كنت تفضّل الزيارة، فمعرضنا في الرياض مفتوح لك طوال الأسبوع.",
    channels: [
      {
        key: "whatsapp",
        label: "واتساب",
        en: "WhatsApp",
        handle: "+966 55 123 4567",
        value: "966551234567",
        href: "https://wa.me/966551234567?text=" + encodeURIComponent("السلام عليكم، أرغب بالاستفسار عن أحد منتجات أطياب الجاسم"),
        note: "أسرع طريقة للتواصل — أرسل صورة العطر أو اسمه ونساعدك فوراً في اختيار الحجم والكمية المناسبة.",
        reply: "الرد عادةً خلال 15 دقيقة",
        action: "ابدأ المحادثة"
      },
      {
        key: "email",
        label: "إيميل",
        en: "Email",
        handle: "info@atyab-aljasem.com",
        value: "info@atyab-aljasem.com",
        href: "mailto:info@atyab-aljasem.com?subject=" + encodeURIComponent("استفسار من موقع أطياب الجاسم"),
        note: "للاستفسارات التفصيلية وطلبات الجملة وفواتير الشركات — أرسل ما تحتاجه وسنجيبك كتابةً.",
        reply: "الرد خلال 24 ساعة عمل",
        action: "أرسل بريداً"
      },
      {
        key: "telegram",
        label: "تلغرام",
        en: "Telegram",
        handle: "@atyab_aljasem",
        value: "atyab_aljasem",
        href: "https://t.me/atyab_aljasem",
        note: "تابع إصداراتنا المحدودة وأخبار العروض أولاً بأول، أو راسلنا مباشرة على نفس الحساب.",
        reply: "الرد خلال ساعات العمل",
        action: "افتح تلغرام"
      }
    ],
    hours: [
      { label: "السبت — الخميس", value: "9:00 ص — 10:00 م" },
      { label: "الجمعة", value: "4:00 م — 11:00 م" }
    ],
    address: "الرياض — طريق الملك عبدالله، معرض أطياب الجاسم",
    topics: [
      "متابعة طلب",
      "استبدال وإرجاع",
      "استشارة عطرية",
      "طلبات الجملة",
      "تتبّع الشحنة",
      "العروض والكوبونات"
    ],
    thanks: {
      title: "شكراً لك",
      text: "شكراً لك على ثقتك بأطياب الجاسم، وشكراً لأنك تساعدنا في تحسين جودة المتجر — كل ملاحظة تصلك إلينا نُدخلها في تطوير الخدمة، فأنت شريك في كل تحسين يصل إلى عملائنا.",
      sign: "فريق أطياب الجاسم"
    }
  };

  /* ============================================================
     صفحات الموقع + وجهة كل زر في الهيدر/الفوتر

     ★ هذا هو المكان الوحيد الذي تربط فيه الأزرار بصفحاتها الحقيقية.
       كل زر يحمل `data-page="المفتاح"` (في index.html)، والسكربت يقرأ
       الوجهة من هنا. عندما تجهز صفحة حقيقية، غيّر `target` فقط:
         wishlist: { label: "قائمة رغباتي", target: "#wishlist" }
       (وأضف عرض الصفحة للموجّه في src/router.js) — بلا أي تعديل آخر.

     ما دام `target` يشير إلى `#maintenance/...` فالزر يفتح صفحة الصيانة،
     ويعرض اسم الصفحة المطلوبة مثل: «صفحة البخور قيد الصيانة».
     ============================================================ */
  var PAGES = {
    home:     { label: "الصفحة الرئيسية", target: "#home" },
    offers:   { label: "العروض",          target: "#offers" },
    perfumes: { label: "العطور",          target: "#perfumes" },
    incense:  { label: "البخور",          target: "#incense" },
    collections: { label: "تشكيلتنا",      target: "#perfumes" },
    custom:   { label: "بخور مخصّص",      target: "#incense" },
    shipping: { label: "طرق التوصيل",     target: "#shipping" },
    shippingInfo: { label: "معلومات شركات الشحن", target: "#shipping" },
    contact:  { label: "تواصل معنا",      target: "#contact" },
    about:    { label: "من نحن",          target: "#about" },
    payments: { label: "طرق الدفع المتاحة", target: "#payments" },
    legal:    { label: "الامتثال القانوني", target: "#legal" },
    register: { label: "تسجيل حساب",      target: "#register" },
    login:    { label: "تسجيل الدخول",    target: "#login" },
    search:   { label: "البحث",           target: "#search" },
    cart:     { label: "عربة التسوق",     target: "#cart" },
    wishlist: { label: "قائمة رغباتي",    target: "#wishlist" },
    profile:  { label: "حسابي",           target: "#profile" }
  };

  /* اللغات المتاحة في الملف الشخصي */
  var LANGUAGES = [
    { key: "ar", label: "العربية", labelEn: "Arabic", flag: "sa", widget: "اللغة العربية" },
    { key: "en", label: "English", labelEn: "English", flag: "gb-eng", widget: "English" }
  ];

  /* العملات: rate = كم من هذه العملة يساوي ريالاً سعودياً واحداً
     (الأسعار في data.js بالريال دائماً، والتحويل يتم عند العرض فقط)
     decimals = عدد الخانات العشرية (الدينار الكويتي/البحريني والريال العماني
     يحتاجون ٣ خانات — وإلا صار السعر «٣٢ د.ك» بدل ٣١٫٨٤٦)
     position: after = الرمز بعد الرقم، before = قبله */
  var CURRENCIES = [
    { key: "SAR", label: "ريال سعودي (ر.س)",   labelEn: "Saudi Riyal (SAR)",   short: "ريال سعودي",   symbol: "ر.س", symbolEn: "SAR", rate: 1,       decimals: 0, position: "after",  country: "السعودية" },
    { key: "AED", label: "درهم إماراتي (د.إ)", labelEn: "UAE Dirham (AED)",    short: "درهم إماراتي", symbol: "د.إ", symbolEn: "AED", rate: 0.97933,  decimals: 2, position: "after",  country: "الإمارات" },
    { key: "KWD", label: "دينار كويتي (د.ك)",  labelEn: "Kuwaiti Dinar (KWD)", short: "دينار كويتي",  symbol: "د.ك", symbolEn: "KWD", rate: 0.08181, decimals: 3, position: "after",  country: "الكويت" },
    { key: "BHD", label: "دينار بحريني (د.ب)", labelEn: "Bahraini Dinar (BHD)",short: "دينار بحريني", symbol: "د.ب", symbolEn: "BHD", rate: 0.10027, decimals: 3, position: "after",  country: "البحرين" },
    { key: "OMR", label: "ريال عماني (ر.ع)",   labelEn: "Omani Rial (OMR)",    short: "ريال عماني",   symbol: "ر.ع", symbolEn: "OMR", rate: 0.10253, decimals: 3, position: "after",  country: "عمان" },
    { key: "QAR", label: "ريال قطري (ر.ق)",    labelEn: "Qatari Riyal (QAR)",  short: "ريال قطري",    symbol: "ر.ق", symbolEn: "QAR", rate: 0.97067, decimals: 2, position: "after",  country: "قطر" },
    { key: "USD", label: "دولار أمريكي ($)",   labelEn: "US Dollar (USD)",     short: "دولار أمريكي", symbol: "$",   symbolEn: "USD", rate: 0.26667, decimals: 2, position: "before", country: "أمريكا" }
  ];

  /* المناطق (لعنوان التوصيل) */
  var REGIONS = [
    "الرياض", "مكة المكرمة", "المدينة المنورة", "القصيم", "المنطقة الشرقية",
    "عسير", "تبوك", "حائل", "الحدود الشمالية", "جازان", "نجران", "الباحة", "الجوف",
    "الإمارات العربية المتحدة", "الكويت", "قطر", "البحرين", "سلطنة عمان", "أخرى"
  ];

  /* صور إضافية مستقبلية: src/perfumes/<id>-2.jpg … أو src/incense/… للبخور */
  function extraImageFor(id, n) {
    var base = Number(id) >= 100 ? INCENSE_IMAGE_BASE : IMAGE_BASE;
    return base + id + "-" + n + IMAGE_EXT;
  }

  function imageFor(id) {
    return IMAGE_BASE + id + IMAGE_EXT;
  }

  /* يُثري منتجاً خاماً بتفاصيله المشتركة (يُستخدم للعطور والبخور معاً) */
  function enrich(item, extra) {
    var copy = {};
    for (var k in item) if (Object.prototype.hasOwnProperty.call(item, k)) copy[k] = item[k];
    extra = extra || {};
    for (var e in extra) if (Object.prototype.hasOwnProperty.call(extra, e)) copy[e] = extra[e];
    if (!copy.gender) copy.gender = "unisex";
    if (!copy.size) copy.size = "100 مل";
    if (typeof copy.stock !== "number") copy.stock = 10;
    if (typeof copy.reviews !== "number") copy.reviews = Math.max(12, Math.round(item.sales / 12));
    copy.genderLabel = GENDERS[copy.gender] || GENDERS.unisex;
    copy.offer = "هنا عرض";
    return copy;
  }

  window.ATYAB_PERFUMES = ITEMS.map(function (item) {
    var copy = enrich(item, DETAILS[item.id]);
    copy.kind = "perfume";
    copy.searchType = "perfume";
    copy.image = imageFor(item.id);
    copy.placeholder = PLACEHOLDERS[item.id] || null;
    return copy;
  });

  window.ATYAB_INCENSE = INCENSE_ITEMS.map(function (item) {
    var copy = enrich(item, INCENSE_DETAILS[item.id]);
    if (!copy.kind) copy.kind = "bakhoor";
    /* نوع المنتج في فلاتر البحث: العود وحده «عود»، وبقية أصناف البخور «بخور» */
    copy.searchType = copy.kind === "oud" ? "oud" : "bakhoor";
    copy.image = INCENSE_IMAGE_BASE + item.id + IMAGE_EXT;
    copy.placeholder = null;
    return copy;
  });

  /* ------------------------------------------------------------
     الكتالوجات: كل صفحة قائمة (العطور / البخور) تقرأ من كتالوج.
     أضف كتالوجاً ثالثاً هنا لتحصل على صفحة قائمة جديدة كاملة.
     ------------------------------------------------------------ */
  var CATALOGS = {
    perfumes: {
      key: "perfumes",
      route: "#perfumes",
      label: "العطور",
      noun: "عطر",
      countNoun: "عطراً",
      collectionsLabel: "تصنيف العطور",
      reviewsTitle: "تقييمات المشترين",
      reviewsChannel: "atyab-store-reviews",
      reviewsChannelLabel: "تقييمات أطياب الجاسم",
      notesTitle: "الهرم العطري",
      collectionFallback: "عطورنا",
      items: window.ATYAB_PERFUMES,
      collections: COLLECTIONS
    },
    incense: {
      key: "incense",
      route: "#incense",
      label: "البخور",
      noun: "بخور",
      countNoun: "بخوراً",
      collectionsLabel: "تصنيف البخور",
      reviewsTitle: "تقييمات البخور",
      reviewsChannel: "atyab-incense-reviews",
      reviewsChannelLabel: "تقييمات بخور أطياب الجاسم",
      notesTitle: "طبقات الخلطة",
      collectionFallback: "بخورنا",
      items: window.ATYAB_INCENSE,
      collections: INCENSE_COLLECTIONS
    }
  };

  window.ATYAB_CATALOGS = CATALOGS;
  window.ATYAB_CATALOG_LIST = [CATALOGS.perfumes, CATALOGS.incense];

  window.ATYAB_catalog = function (key) {
    return CATALOGS[key] || CATALOGS.perfumes;
  };

  /* كتالوج المنتج حسب الـid (101+ = بخور) */
  window.ATYAB_catalogOf = function (id) {
    id = Number(id);
    var list = window.ATYAB_INCENSE;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return CATALOGS.incense;
    return CATALOGS.perfumes;
  };

  /* ============================================================
     «العروض» — صفحة #offers (المنطق src/offers.js والأنماط src/offers.css)

     كل عرض = شاشة كاملة (Viewport) لمنتج واحد بسعر احتفالي:
       key         مفتاح ثابت (يُستخدم في localStorage لعدّاد الوقت)
       name        اسم العرض (يظهر كبيراً أعلى الشاشة)
       occasion    اسم المناسبة · dateLabel تاريخها كما يُعرض
       tagline     سطر تسويقي قصير · story فقرة تعريفية
       perks       مزايا العرض (نقاط)
       productId   رقم المنتج في ATYAB_PERFUMES أو ATYAB_INCENSE
       price       سعر العرض بالريال — القيمة الأصلية تُقرأ من oldPrice
                   ونسبة الخصم والتوفير تُحسبان تلقائياً في src/offers.js
       countdown   موعد المناسبة (شهر/يوم) + leadDays (قبلها) وwindowDays
                   (بعدها) = نافذة العرض، وhours = مدة العدّاد الاحتياطي
       accent/accent2  لونا الشاشة (الخلفية والسعر والشرائط)
       motif       زخرفة الشاشة (يرسمها src/offers.js)
       stockLeft/soldToday/totalStock → شريط الإلحاح
       code        كود خصم معروض للنسخ

     ★ العدّاد: إن كانت المناسبة القادمة خلال ٤٥ يوماً أو أقل، ينتهي العرض
       بنهاية نافذتها (موعد حقيقي). وإن كانت بعيدة، يتحوّل إلى عدّاد متجدّد
       محفوظ في متصفح الزائر — فلا تظهر شاشة بلا وقت في أي يوم من السنة.
       التفاصيل في src/offers.js (دالة deadlineOf).
     ★ لتغيير عدد العروض: أضف/احذف عنصراً هنا فقط — الصفحة كلها تُبنى من
       هذا المصفوفة، وشريط النقاط في الهيدر يقرأ عددها.
     ============================================================ */
  var OFFERS = [
    {
      key: "saudi-national-day",
      name: { ar: "عرض اليوم الوطني السعودي", en: "Saudi National Day Offer" },
      occasion: { ar: "اليوم الوطني السعودي", en: "Saudi National Day" },
      dateLabel: { ar: "٢٣ سبتمبر", en: "23 September" },
      tagline: { ar: "عبقُ الوطن… بأسعار الاحتفال", en: "The scent of home — at celebration prices" },
      story: {
        ar: "بمناسبة اليوم الوطني ينزل عطرنا الأكثر طلباً إلى أقل سعر له هذا العام: توليفة ملكية من العود والعنبر والزعفران.",
        en: "For Saudi National Day our most requested perfume drops to its lowest price this year — a royal blend of oud, amber and saffron."
      },
      productId: 6,
      price: 379,
      perks: [
        { ar: "توصيل مجاني لكل مناطق المملكة خلال ٤٨ ساعة", en: "Free delivery across Saudi Arabia within 48 hours" },
        { ar: "علبة هدايا بشريط ذهبي + كرت إهداء مكتوب بخط اليد", en: "Gift box with a gold ribbon and a handwritten card" },
        { ar: "عيّنة ٥ مل مجانية من إصداراتنا الفاخرة", en: "A free 5 ml sample of our luxury editions" }
      ],
      accent: "#157347",
      accent2: "#e6c470",
      motif: "saudi",
      stockLeft: 9,
      soldToday: 46,
      totalStock: 40,
      code: "SAUDI96",
      countdown: { month: 9, day: 23, leadDays: 5, windowDays: 3, hours: 96 }
    },
    {
      key: "uae-flag-day",
      name: { ar: "عرض العلم الإماراتي", en: "UAE Flag Day Offer" },
      occasion: { ar: "يوم العلم الإماراتي", en: "UAE Flag Day" },
      dateLabel: { ar: "٣ نوفمبر", en: "3 November" },
      tagline: { ar: "يوم نرفع فيه الفخر… ونمنحك فخامة العود", en: "A day of pride — and of luxury oud" },
      story: {
        ar: "في يوم العلم نُهديك أرقى ما في خزائننا: عودٌ هندي فخم مع العنبر الأسود والزعفران، يبقى على الثوب والمجلس ساعات.",
        en: "On Flag Day we bring you the finest of our vault: premium Indian oud with black amber and saffron, lingering for hours."
      },
      productId: 16,
      price: 449,
      perks: [
        { ar: "توصيل مجاني لكل دول الإمارات خلال ٢٤ ساعة", en: "Free delivery across the UAE within 24 hours" },
        { ar: "تغليف فاخر بألوان العلم مع بطاقة إهداء", en: "Luxury flag-coloured wrapping with a gift card" },
        { ar: "قلم تظليل مجاني مع كل طلب", en: "A free atomiser pen with every order" }
      ],
      accent: "#c0392b",
      accent2: "#1f9d55",
      motif: "uae",
      stockLeft: 6,
      soldToday: 33,
      totalStock: 30,
      code: "FLAG49",
      countdown: { month: 11, day: 3, leadDays: 4, windowDays: 2, hours: 84 }
    },
    {
      key: "commemoration-day",
      name: { ar: "عرض يوم الشهيد", en: "Commemoration Day Offer" },
      occasion: { ar: "يوم الشهيد", en: "Commemoration Day" },
      dateLabel: { ar: "٣٠ نوفمبر", en: "30 November" },
      tagline: { ar: "وفاءً لمن ضحّوا… عبقٌ يليق بالذكرى", en: "In honour of those who gave everything" },
      story: {
        ar: "في يوم الشهيد نتذكّر من ضحّوا لهذا الوطن: زعفرانٌ ملكي مع خشب الصندل والورد الطائفي، وجزءٌ من كل عملية صدقةٌ باسم عملائنا.",
        en: "On Commemoration Day we remember those who gave everything: a royal saffron perfume with sandalwood and Taif rose — part of every order is donated in our customers' name."
      },
      productId: 3,
      price: 289,
      perks: [
        { ar: "توصيل مجاني لكافة الإمارات", en: "Free delivery across the UAE" },
        { ar: "علبة تذكارية مرقّمة بإصدار محدود", en: "A numbered limited-edition keepsake box" },
        { ar: "صدقة باسمك عن كل قطعة في هذا العرض", en: "A donation in your name for every item in this offer" }
      ],
      accent: "#0f6b5c",
      accent2: "#d8c07a",
      motif: "honor",
      stockLeft: 4,
      soldToday: 21,
      totalStock: 25,
      code: "HONOR30",
      countdown: { month: 11, day: 30, leadDays: 3, windowDays: 3, hours: 72 }
    },
    {
      key: "saudi-flag-day",
      name: { ar: "عرض يوم العَلم السعودي", en: "Saudi Flag Day Offer" },
      occasion: { ar: "يوم العَلم السعودي", en: "Saudi Flag Day" },
      dateLabel: { ar: "١١ مارس", en: "11 March" },
      tagline: { ar: "عَلَمٌ نفتخر به… وبخورٌ يملأ المجلس بالكرم", en: "A flag we are proud of, and bakhoor for your majlis" },
      story: {
        ar: "في يوم العَلم نفتح لك خزائن البخور: عودٌ كمبودي أصلي بقطع مختارة يُعمّر ساعاتٍ في المجلس بلا دخانٍ ثقيل.",
        en: "On Saudi Flag Day we open our bakhoor vault: authentic Cambodian oud in hand-picked pieces that burn for hours."
      },
      productId: 102,
      price: 329,
      perks: [
        { ar: "توصيل مجاني + مبخرة سفر مع أول ٢٠ طلب", en: "Free delivery plus a travel burner for the first 20 orders" },
        { ar: "علبة بخور صغيرة إضافية مجاناً", en: "An extra small bakhoor tin for free" },
        { ar: "ملصقات العلم داخل الطلب", en: "Flag stickers included in the parcel" }
      ],
      accent: "#1b6b3a",
      accent2: "#e6c470",
      motif: "saudiflag",
      stockLeft: 7,
      soldToday: 28,
      totalStock: 35,
      code: "FLAG11",
      countdown: { month: 3, day: 11, leadDays: 5, windowDays: 4, hours: 108 }
    }
  ];

  window.ATYAB_OFFERS = OFFERS;

  /* العرض المرتبط بمنتج معيّن (يستخدمه زر «أضف للسلة» كي يظهر السعر المخفَّض
     في العربة أيضاً) — يُرجع أول عرض مطابق، أو null */
  window.ATYAB_offerById = function (id) {
    id = Number(id);
    for (var i = 0; i < OFFERS.length; i++) {
      if (Number(OFFERS[i].productId) === id) return OFFERS[i];
    }
    return null;
  };

  /* ============================================================
     الخط المعلوماتي + صفحاته الأربع (من نحن · شركات الشحن · طرق الدفع ·
     الامتثال القانوني). ★ كل النصوص هنا (عربي وإنجليزي) — عدّلها من هنا فقط.
     ============================================================ */

  /* الملاحظات المشتركة أسفل صفحات الخط المعلوماتي */
  var INFO_NOTE = {
    ar: "الأرقام والمدة أعلاه تقديرية للعرض، وتتغيّر بحسب المدينة وحجم الشحنة. وفي هذا العرض لا يوجد سيرفر، فكل شيء يُحفظ في متصفّحك فقط.",
    en: "The figures and durations above are indicative for this demo and vary by city and parcel size. This demo has no server; everything is stored in your browser only."
  };

  /* --- طرق الدفع المتاحة --- */
  var PAYMENT_METHODS = [
    {
      key: "gpay", name: "جوجل باي", en: "Google Pay", kind: { ar: "محفظة رقمية", en: "Digital wallet" },
      mark: "gpay", tone: "google",
      desc: { ar: "ادفع بالبطاقة المحفوظة في جوجل بضغطة واحدة، بلا كتابة أرقام.", en: "Pay with the card saved in Google in one tap — no numbers to type." },
      where: { ar: "السعودية · الإمارات · الكويت", en: "Saudi Arabia · UAE · Kuwait" }
    },
    {
      key: "card", name: "فيزا / ماستركارد / مدى", en: "Visa / Mastercard / Mada", kind: { ar: "بطاقة بنكية", en: "Bank card" },
      mark: "visa", tone: "visa",
      desc: { ar: "بطاقات الائتمان والخصم المباشر ومدى، عبر اتصال مشفّر.", en: "Credit, debit and Mada cards, over an encrypted connection." },
      where: { ar: "كل دول الخليج والعالم", en: "All Gulf countries and worldwide" }
    },
    {
      key: "tabby", name: "تابي", en: "Tabby", kind: { ar: "قسّمها على ٤", en: "Pay in 4" },
      mark: "tabby", tone: "tabby",
      desc: { ar: "قسّم قيمة الطلب على ٤ دفعات بلا فوائد، أولها عند الشراء.", en: "Split your order into 4 interest-free payments, the first at checkout." },
      where: { ar: "السعودية والإمارات والكويت", en: "Saudi Arabia, UAE and Kuwait" }
    },
    {
      key: "tamara", name: "تمارا", en: "Tamara", kind: { ar: "قسّمها على ٤", en: "Pay in 4" },
      mark: "tamara", tone: "tamara",
      desc: { ar: "ادفع لاحقاً بعد ١٤ يوماً، أو قسّمها على ٣ أو ٦ أشهر.", en: "Pay in 14 days, or split over 3 or 6 months." },
      where: { ar: "السعودية والإمارات", en: "Saudi Arabia and UAE" }
    },
    {
      key: "applepay", name: "آبل باي", en: "Apple Pay", kind: { ar: "محفظة رقمية", en: "Digital wallet" },
      mark: "applepay", tone: "apple",
      desc: { ar: "لأجهزة آيفون وماك — تأكيد بالوجه أو البصمة بلا مشاركة رقم البطاقة.", en: "For iPhone and Mac — confirm with Face ID or Touch ID; no card number is shared." },
      where: { ar: "كل دول الخليج", en: "All Gulf countries" }
    },
    {
      key: "stcpay", name: "إس تي سي باي", en: "STC Pay", kind: { ar: "محفظة رقمية", en: "Digital wallet" },
      mark: "stcpay", tone: "stc",
      desc: { ar: "من محفظتك في الجوال مباشرة، بلا بطاقة بنكية.", en: "Straight from your mobile wallet, no bank card needed." },
      where: { ar: "السعودية", en: "Saudi Arabia" }
    },
    {
      key: "transfer", name: "تحويل بنكي", en: "Bank transfer", kind: { ar: "تحويل", en: "Transfer" },
      mark: "bank", tone: "bank",
      desc: { ar: "لطلبات الجملة والمبالغ الكبيرة — نرسل الفاتورة الرسمية وبيانات الحساب.", en: "For wholesale and large orders — we send an official invoice and account details." },
      where: { ar: "كل الدول", en: "All countries" }
    },
    {
      key: "cod", name: "الدفع عند الاستلام", en: "Cash on delivery", kind: { ar: "عند الباب", en: "At your door" },
      mark: "cod", tone: "cod",
      desc: { ar: "ادفع للمندوب نقداً أو بالشبكة وقت التسليم، مقابل رسوم رمزية.", en: "Pay the courier in cash or by card on delivery, for a small fee." },
      where: { ar: "مدن مختارة في السعودية", en: "Selected cities in Saudi Arabia" }
    }
  ];

  var PAYMENT_STEPS = [
    { ar: "أضف ما يعجبك للعربة ثم اذهب إلى الدفع.", en: "Add what you like to the cart, then head to checkout." },
    { ar: "اختر «تابي» أو «تمارا» من قائمة طرق الدفع.", en: "Pick Tabby or Tamara from the payment list." },
    { ar: "أكمل بياناتك القصيرة، ويُخصم ٢٥٪ فقط الآن.", en: "Complete a short form — only 25% is charged now." },
    { ar: "الباقي على دفعات بلا فوائد، وتتابعه من تطبيقك.", en: "The rest is split interest-free and managed from your app." }
  ];

  /* --- الامتثال القانوني --- */
  var LEGAL = {
    credentials: [
      { label: { ar: "السجل التجاري", en: "Commercial registration" },
        value: { ar: "قيد الإضافة", en: "To be added" },
        note: { ar: "سيُكتب الرقم الرسمي هنا بعد استخراجه", en: "The official number will be listed here once issued" } },
      { label: { ar: "الرقم الضريبي (VAT)", en: "Tax number (VAT)" },
        value: { ar: "قيد الإضافة", en: "To be added" },
        note: { ar: "يظهر في كل فاتورة عند تفعيله", en: "Shown on every invoice once activated" } },
      { label: { ar: "رخصة المتجر الإلكتروني", en: "E-commerce store licence" },
        value: { ar: "قيد الإضافة", en: "To be added" },
        note: { ar: "توثيق معروف للتعاملات الإلكترونية", en: "The recognised certification for online trading" } },
      { label: { ar: "رقم المنشأة الموحّد", en: "Unified establishment number" },
        value: { ar: "قيد الإضافة", en: "To be added" },
        note: { ar: "٧٠٠ رقم موحّد للتواصل الرسمي", en: "A 700 unified number for official contact" } }
    ],
    policies: [
      { title: { ar: "سياسة الخصوصية", en: "Privacy policy" },
        note: { ar: "كيف نجمع بياناتك ونستخدمها ونحفظها، وحقوقك في تعديلها أو حذفها.", en: "How we collect, use and keep your data, and your right to change or delete it." } },
      { title: { ar: "الاستبدال والإرجاع", en: "Returns & exchange" },
        note: { ar: "١٤ يوماً للإرجاع على المنتجات غير المفتوحة، وبلا رسوم عند وجود عيب.", en: "14 days to return unopened products, and no fees when there is a fault." } },
      { title: { ar: "سياسة الشحن", en: "Shipping policy" },
        note: { ar: "مدد التوصيل ورسومه والمناطق المشمولة، ومن يتحمّل الرسوم.", en: "Delivery times, fees, covered regions and who pays the fees." } },
      { title: { ar: "شروط الاستخدام", en: "Terms of use" },
        note: { ar: "قواعد استخدام الموقع والطلبات والأسعار وحقوق الملكية.", en: "The rules for using the site, orders, prices and ownership rights." } },
      { title: { ar: "ملفات تعريف الارتباط", en: "Cookies" },
        note: { ar: "ملفات صغيرة تُحفظ في متصفّحك لتحسين تجربتك، ويمكنك إيقافها.", en: "Small files stored in your browser to improve your experience — you can turn them off." } },
      { title: { ar: "حماية بيانات الدفع", en: "Payment data protection" },
        note: { ar: "لا نحفظ أرقام البطاقات إطلاقاً؛ الدفع يتم عبر بوابات مشفّرة.", en: "We never store card numbers; payments run through encrypted gateways." } }
    ],
    rights: {
      ar: "يحق لك كعميل معرفة بيانات المتجر الرسمية، والحصول على فاتورة، وإلغاء الطلب قبل الشحن، والاعتراض على أي خصم — ونلتزم بأنظمة التجارة الإلكترونية في السعودية ودول الخليج.",
      en: "As a customer you may request the store's official details, receive an invoice, cancel before shipping, and dispute any charge — in line with Saudi and GCC e-commerce regulations."
    }
  };

  /* --- من نحن  (★ النص المبدئي قابل للتعديل: عدّله من هنا) --- */
  var ABOUT = {
    ar: "أطياب الجاسم بيت عبقٍ سعودي صغير ومتخصّص: نختار العود والبخور بأنفسنا ونركّب العطور في مكاننا، بكميات صغيرة وبعناية أكبر مما تسمح به المصانع. لا نبيع ما لا نرضاه لأنفسنا، ولهذا تشكيلتنا محدودة ومختارة.",
    en: "Atyab Al-Jasem is a small, focused Saudi house: we pick the oud and bakhoor ourselves and blend our perfumes in-house, in batches small enough to care. We don't sell what we wouldn't wear, which is why the collection is short and deliberate."
  };

  var ABOUT_VALUES = [
    { icon: "leaf", label: { ar: "مواد خام مختارة", en: "Sourced by hand" } },
    { icon: "flask", label: { ar: "تركيب في مكاننا", en: "Blended in-house" } },
    { icon: "shield", label: { ar: "أصالة مضمونة أو استرجاع", en: "Authentic, or refunded" } },
    { icon: "gift", label: { ar: "تغليف يليق بالإهداء", en: "Gift-ready packaging" } },
    { icon: "chat", label: { ar: "استشارة عطرية مجانية", en: "Free scent advice" } },
    { icon: "truck", label: { ar: "توصيل لكل الخليج", en: "Delivery across the Gulf" } }
  ];

  /* --- شركات الشحن: أبرز ٣ شركات في كل دولة --- */
  var CARRIERS = [
    {
      key: "sa", country: { ar: "السعودية", en: "Saudi Arabia" }, flag: "sa",
      note: { ar: "التوصيل داخل المملكة عبر شركائنا الثلاثة، مع «الدفع عند الاستلام» في معظم المدن.", en: "Delivery inside the Kingdom through our three partners, with cash on delivery in most cities." },
      companies: [
        { name: "أرامكس", en: "Aramex", tag: { ar: "الأسرع", en: "Fastest" },
          days: { ar: "١ — ٣ أيام عمل", en: "1 — 3 business days" },
          coverage: { ar: "كل المدن الرئيسية", en: "All major cities" },
          desc: { ar: "شريكنا الأساسي في الطلبات العاجلة، مع تتبّع لحظي من أول مسح حتى بابك.", en: "Our main partner for express orders, with live tracking from first scan to your door." },
          site: "aramex.com" },
        { name: "سمسا", en: "SMSA Express", tag: { ar: "الأوسع تغطية", en: "Widest reach" },
          days: { ar: "٢ — ٤ أيام عمل", en: "2 — 4 business days" },
          coverage: { ar: "المدن والقرى والمحافظات", en: "Cities and smaller towns" },
          desc: { ar: "الأنسب للمناطق البعيدة وللشحنات الكبيرة أو الطلبات بالجملة.", en: "Best for remote areas, bulky parcels and wholesale orders." },
          site: "smsaexpress.com" },
        { name: "سبل — البريد السعودي", en: "SPL — Saudi Post", tag: { ar: "اقتصادي", en: "Best value" },
          days: { ar: "٣ — ٥ أيام عمل", en: "3 — 5 business days" },
          coverage: { ar: "كل مناطق المملكة", en: "Every region of the Kingdom" },
          desc: { ar: "الخيار الأوفر، وفيه استلام من أقرب مكتب بريد أو صندوق أمانات.", en: "The cheapest option, with pickup from your nearest post office or locker." },
          site: "splonline.com.sa" }
      ]
    },
    {
      key: "ae", country: { ar: "الإمارات", en: "United Arab Emirates" }, flag: "ae",
      note: { ar: "للإمارات نشحن من مستودعنا في دبي، فالتوصيل أسرع من بقية دول الخليج.", en: "For the UAE we ship from our Dubai warehouse, so delivery is faster than the rest of the Gulf." },
      companies: [
        { name: "أرامكس", en: "Aramex", tag: { ar: "الأسرع", en: "Fastest" },
          days: { ar: "١ — ٢ يوم عمل", en: "1 — 2 business days" },
          coverage: { ar: "دبي · أبوظبي · الشارقة وبقية الإمارات", en: "Dubai, Abu Dhabi, Sharjah and all emirates" },
          desc: { ar: "الأسرع داخل الإمارات، ويوصل لباب المنزل أو للمكتب.", en: "The fastest inside the UAE, delivering to home or office." },
          site: "aramex.com" },
        { name: "بريد الإمارات", en: "Emirates Post", tag: { ar: "الأوسع تغطية", en: "Widest reach" },
          days: { ar: "٢ — ٤ أيام عمل", en: "2 — 4 business days" },
          coverage: { ar: "كل الإمارات مع نقاط استلام", en: "All emirates with pickup points" },
          desc: { ar: "شبكة صناديق ذكية ونقاط استلام قريبة، مناسبة لمن ليس في البيت نهاراً.", en: "Smart lockers and nearby pickup points — great if you're out during the day." },
          site: "emiratespost.ae" },
        { name: "دي إتش إل", en: "DHL Express", tag: { ar: "للمبالغ الكبيرة", en: "For high value" },
          days: { ar: "١ — ٣ أيام عمل", en: "1 — 3 business days" },
          coverage: { ar: "الإمارات ودول الخليج", en: "UAE and the wider Gulf" },
          desc: { ar: "خيارنا للشحنات الفاخرة والهدايا المؤمَّنة ضد الفقد والتلف.", en: "Our pick for luxury parcels and insured gift shipments." },
          site: "dhl.com" }
      ]
    },
    {
      key: "kw", country: { ar: "الكويت", en: "Kuwait" }, flag: "kw",
      note: { ar: "للكويت نشحن من الرياض، ومعظم الطلبات تصل داخل أسبوع.", en: "For Kuwait we ship from Riyadh; most orders arrive within a week." },
      companies: [
        { name: "أرامكس", en: "Aramex", tag: { ar: "الأسرع", en: "Fastest" },
          days: { ar: "٢ — ٤ أيام عمل", en: "2 — 4 business days" },
          coverage: { ar: "مدينة الكويت وكل المحافظات", en: "Kuwait City and all governorates" },
          desc: { ar: "الأنسب للطلبات السريعة، وتتبّع واضح لكل مرحلة.", en: "Best for express orders, with clear stage-by-stage tracking." },
          site: "aramex.com" },
        { name: "بوستا بلس", en: "Posta Plus", tag: { ar: "الأوسع تغطية", en: "Widest reach" },
          days: { ar: "٣ — ٦ أيام عمل", en: "3 — 6 business days" },
          coverage: { ar: "كل مناطق الكويت", en: "All areas of Kuwait" },
          desc: { ar: "يغطي المناطق السكنية البعيدة، وفيه خيار التسليم في وقت محدّد.", en: "Covers the outlying residential areas, with a timed-delivery option." },
          site: "postaplus.com" },
        { name: "دي إتش إل", en: "DHL Express", tag: { ar: "للمبالغ الكبيرة", en: "For high value" },
          days: { ar: "٢ — ٥ أيام عمل", en: "2 — 5 business days" },
          coverage: { ar: "الكويت ودول الخليج", en: "Kuwait and the wider Gulf" },
          desc: { ar: "شحن مؤمَّن للطلبات الفاخرة والعود عالي القيمة.", en: "Insured shipping for luxury orders and high-value oud." },
          site: "dhl.com" }
      ]
    }
  ];

  var INFO_PAGES = {
    about: {
      key: "about", page: "about",
      eyebrow: { ar: "من نحن", en: "About us" },
      title: { ar: "بيت عبق", en: "A house of" }, titleGold: { ar: "صغير ومختار", en: "quiet craft" },
      lead: {
        ar: "النبذة الرسمية قيد الكتابة، وهذه نسخة مبدئية يمكنك تعديلها بالكامل من ملف البيانات.",
        en: "The official blurb is still being written — this is a draft you can fully edit from the data file."
      },
      sections: [
        { kind: "note", tone: "draft", title: { ar: "قيد الاستكمال", en: "In progress" },
          text: {
            ar: "هذه الصفحة لنبذة المتجر الرسمية: متى تأسّس، ومن يقف خلفه، وما يميّزه، وصور من المعرض. أرسل لي النص أو الصور وسنضعها هنا مباشرة، أو عدّل النص الآن من ملف البيانات.",
            en: "This page is reserved for the official store story: when it started, who runs it, what sets it apart, and showroom photos. Send me the text or photos and I'll drop them in — or edit the draft straight from the data file."
          },
          chips: [
            { ar: "متى تأسّس المتجر؟", en: "When did it start?" },
            { ar: "من يقف خلفه؟", en: "Who is behind it?" },
            { ar: "ما الذي يميّزه؟", en: "What sets it apart?" },
            { ar: "صور من المعرض", en: "Showroom photos" }
          ] },
        { kind: "prose", title: { ar: "نبذة مبدئية", en: "Draft blurb" }, text: ABOUT },
        { kind: "chips", title: { ar: "ما نعدك به", en: "What we promise" }, items: ABOUT_VALUES }
      ]
    },

    shipping: {
      key: "shipping", page: "shipping",
      eyebrow: { ar: "الشحن والتوصيل", en: "Shipping" },
      title: { ar: "معلومات", en: "Shipping &" }, titleGold: { ar: "شركات الشحن", en: "carriers" },
      lead: {
        ar: "نجهّز طلبك في نفس اليوم ونسلّمه لأحد شركائنا في كل دولة. هذه أبرز شركات التوصيل التي نتعامل معها في السعودية والإمارات والكويت.",
        en: "We pack your order the same day and hand it to one of our partners in each country. These are the main carriers we work with in Saudi Arabia, the UAE and Kuwait."
      },
      sections: [
        { kind: "carriers" },
        { kind: "facts", title: { ar: "الرسوم والمدد", en: "Fees & timing" }, items: [
            { icon: "truck", label: { ar: "الشحن داخل السعودية", en: "Shipping inside Saudi Arabia" }, value: { ar: "٢٥ ر.س", en: "SAR 25" } },
            { icon: "gift", label: { ar: "مجاني فوق ٣٠٠ ر.س", en: "Free over SAR 300" }, value: { ar: "في كل دول الخليج", en: "Across the Gulf" } },
            { icon: "clock", label: { ar: "التجهيز", en: "Preparation" }, value: { ar: "خلال ٢٤ ساعة", en: "Within 24 hours" } },
            { icon: "globe", label: { ar: "دول الخليج", en: "GCC countries" }, value: { ar: "٣ — ٧ أيام عمل", en: "3 — 7 business days" } }
          ] },
        { kind: "steps", title: { ar: "كيف تتبّع شحنتك؟", en: "How to track your parcel" }, items: [
            { ar: "يصلك رقم الشحنة برسالة نصية بعد خروجها من المستودع.", en: "You get a tracking number by SMS once it leaves the warehouse." },
            { ar: "افتح موقع أو تطبيق شركة الشحن المذكورة في الرسالة.", en: "Open the courier's site or app named in that message." },
            { ar: "ضع الرقم في خانة التتبّع لترى موقع الشحنة لحظياً.", en: "Paste the number into the tracking field to see it live." },
            { ar: "لو توقّفت الشحنة أكثر من يومين، راسلنا ونتابعها بدلاً عنك.", en: "If it stalls for over two days, message us and we'll chase it for you." }
          ] }
      ]
    },

    payments: {
      key: "payments", page: "payments",
      eyebrow: { ar: "الدفع", en: "Payment" },
      title: { ar: "طرق الدفع", en: "Payment" }, titleGold: { ar: "المتاحة", en: "methods" },
      lead: {
        ar: "ادفع كما يريحك: محفظة رقمية، أو بطاقة، أو قسّمها على دفعات بلا فوائد. كل الخيارات تمرّ عبر اتصال مشفّر ولا نحفظ رقم بطاقتك.",
        en: "Pay however suits you: a digital wallet, a card, or split it interest-free. Everything runs over an encrypted connection and we never store your card number."
      },
      sections: [
        { kind: "payments" },
        { kind: "steps", title: { ar: "التقسيط في ٤ خطوات", en: "Installments in 4 steps" }, items: PAYMENT_STEPS },
        { kind: "facts", title: { ar: "أمان الدفع", en: "Payment security" }, items: [
            { icon: "lock", label: { ar: "اتصال مشفّر", en: "Encrypted connection" }, value: { ar: "SSL / TLS 1.3", en: "SSL / TLS 1.3" } },
            { icon: "card", label: { ar: "أرقام البطاقات", en: "Card numbers" }, value: { ar: "لا تُحفظ عندنا", en: "Never stored" } },
            { icon: "shield", label: { ar: "حماية المشتري", en: "Buyer protection" }, value: { ar: "استرجاع كامل عند العيب", en: "Full refund on defects" } },
            { icon: "check", label: { ar: "الفاتورة", en: "Invoice" }, value: { ar: "ضريبة القيمة المضافة مضمّنة", en: "VAT included" } }
          ] }
      ]
    },

    legal: {
      key: "legal", page: "legal",
      eyebrow: { ar: "الشفافية", en: "Transparency" },
      title: { ar: "الامتثال", en: "Legal" }, titleGold: { ar: "القانوني", en: "compliance" },
      lead: {
        ar: "نضع هنا بيانات المتجر الرسمية وسياساته، حتى يطمئن العميل قبل الشراء ويرجع إليها وقت الحاجة. الأرقام ستُضاف فور استخراجها.",
        en: "Here we publish the store's official details and policies, so customers can buy with confidence and come back to them when needed. The numbers will be added as soon as they are issued."
      },
      sections: [
        { kind: "credentials", title: { ar: "بيانات المتجر", en: "Store credentials" }, items: LEGAL.credentials },
        { kind: "policies", title: { ar: "السياسات والوثائق", en: "Policies & documents" }, items: LEGAL.policies },
        { kind: "note", tone: "rights", title: { ar: "حقوقك كعميل", en: "Your rights" }, text: LEGAL.rights }
      ]
    }
  };

  window.ATYAB_INFO_PAGES = INFO_PAGES;
  window.ATYAB_INFO_NOTE = INFO_NOTE;
  window.ATYAB_CARRIERS = CARRIERS;
  window.ATYAB_PAYMENTS = PAYMENT_METHODS;

  window.ATYAB_COLLECTIONS = COLLECTIONS;
  window.ATYAB_INCENSE_COLLECTIONS = INCENSE_COLLECTIONS;
  window.ATYAB_SORTS = SORTS;
  window.ATYAB_SEARCH_TYPES = SEARCH_TYPES;
  window.ATYAB_SEARCH_GENDERS = SEARCH_GENDERS;
  window.ATYAB_PAGES = PAGES;
  window.ATYAB_CONTACT = CONTACT;
  window.ATYAB_LANGUAGES = LANGUAGES;
  window.ATYAB_CURRENCIES = CURRENCIES;
  window.ATYAB_REGIONS = REGIONS;
  window.ATYAB_IMAGE_BASE = IMAGE_BASE;
  window.ATYAB_INCENSE_IMAGE_BASE = INCENSE_IMAGE_BASE;
  window.ATYAB_PLACEHOLDERS = PLACEHOLDERS;
  window.ATYAB_GENDERS = GENDERS;
  window.ATYAB_extraImage = extraImageFor;
  window.ATYAB_byId = function (id) {
    id = Number(id);
    var lists = [window.ATYAB_PERFUMES, window.ATYAB_INCENSE];
    for (var c = 0; c < lists.length; c++) {
      for (var i = 0; i < lists[c].length; i++) {
        if (lists[c][i].id === id) return lists[c][i];
      }
    }
    return null;
  };
})();
