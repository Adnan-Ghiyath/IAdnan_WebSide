/* ============================================================
   أطياب الجاسم — صفحة البحث (مستقلة) + «شجرة البحث»

   الصفحة تقرأ كل منتجات المتجر (العطور + البخور) من src/data.js وتبني
   منها فهرساً على شكل **شجرة بحث** (Suffix Trie — شجرة لواحق):

     • كل كلمة في بيانات المنتج (الاسم + الوصف + النفحات/الطبقات +
       التصنيف + نوع المنتج + الجنس + الحجم) تُدرَج في الشجرة، ومعه كل
       «لواحقها» — أي البحث يطابق أي جزء من الكلمة لا بدايتها فقط
       (كتابة «ليل» تجد «عود الليل» ولو لم تبدأ الكلمة بها).
     • على كل عقدة في الشجرة مجموعة معرّفات (id set) للمنتجات التي
       تحوي النص المكتوب على مسار تلك العقدة.
     • لذلك زمن البحث = عدد حروف ما كتبه المستخدم فقط، لا عدد المنتجات
       (الخطوة تقاطع مجموعات المعرّفات بين كل الكلمات المكتوبة).

   «أ ب» = كل المنتجات التي تحتوي «أ» و«ب» معاً (كما طُلب)، والترتيب
   يفضّل من يبدأ اسمه بالحروف المكتوبة، ثم من ورد في اسمه، ثم بقية الحقول.

   التطبيع العربي قبل الفهرسة: أ إ آ ٱ ← ا، ى ← ي، ة ← ه، ؤ ← و، ئ ← ي،
   وحذف التشكيل والتطويل، وتوحيد الأرقام (٠-٩ ← 0-9)، وحذف علامات الترقيم.
   فيصير البحث متسامحاً: «الورد» و«ورد»، و«مسك ٲبيض» و«مسك أبيض».

   الفلاتر (تُطبَّق على المرشّحين قبل الترتيب):
     النوع : الكل | عطر | عود | بخور   ← window.ATYAB_SEARCH_TYPES (data.js)
     الجنس : الكل | للذكر | للأنثى     ← window.ATYAB_SEARCH_GENDERS
   ملاحظة: فلتر الجنس يخصّ العطور، والمنتجات «مناسب للجنسين» تظهر في
   الفلترين (لأنها تصلح للجميع)، والبخور بلا جنس فلا يظهر معهما.

   النتائج بطاقات مطابقة تماماً لبطاقات صفحة القائمة (نفس .card ونفس
   الرابط #product/<id>)، فالضغط عليها ينتقل لصفحة العرض كما في القائمة.
   ============================================================ */
(function () {
  "use strict";

  var view = document.getElementById("searchView");
  if (!view) return;

  var formEl = document.getElementById("searchForm");
  var inputEl = document.getElementById("searchInput");
  var clearBtn = document.getElementById("searchClear");
  var typeWrap = document.getElementById("searchTypeChips");
  var genderWrap = document.getElementById("searchGenderChips");
  var statusEl = document.getElementById("searchStatus");
  var suggestEl = document.getElementById("searchSuggest");
  var hintEl = document.getElementById("searchHint");
  var gridEl = document.getElementById("searchGrid");
  var emptyEl = document.getElementById("searchEmpty");
  var resetBtn = document.getElementById("searchReset");

  /* حالة الصفحة تبقى محفوظة أثناء التنقّل (فتعود لنتائجك بعد مشاهدة عطر) */
  var state = { q: "", type: "", gender: "" };
  var index = null;
  var debounceTimer = null;

  /* كلمات جاهزة للعرض في حالة «لا نتائج» وفي شاشة البداية */
  var POPULAR = ["عود", "مسك", "ورد", "زعفران", "عنبر", "بخور", "ياسمين", "فانيليا"];

  /* ------------------------------------------------------------
     1) تطبيع النص العربي
     ------------------------------------------------------------ */
  var DIACRITICS = /[\u064B-\u0652\u0670\u0640\u06D6-\u06ED\u08F0-\u08F2]/;
  var DIGITS = /[\u0660-\u0669\u06F0-\u06F9]/;

  /* تحويل حرف واحد ← حرف واحد (بلا حذف) — يُستخدم أيضاً لتظليل أحرف البحث
     داخل النص الأصلي مع الحفاظ على مواضع الحروف */
  function foldChar(ch) {
    switch (ch) {
      case "\u0622": case "\u0623": case "\u0625": case "\u0627": case "\u0671": return "\u0627"; /* آ أ إ ا ٱ */
      case "\u0649": return "\u064A";   /* ى → ي */
      case "\u0629": return "\u0647";   /* ة → ه */
      case "\u0624": return "\u0648";   /* ؤ → و */
      case "\u0626": return "\u064A";   /* ئ → ي */
      case "\u0643": return "\u0643";
      default: return ch.toLowerCase();
    }
  }

  /* تطبيع كامل (يحذف التشكيل والترقيم) — للفهرسة والبحث */
  function fold(text) {
    var raw = String(text == null ? "" : text);
    var out = "";
    for (var i = 0; i < raw.length; i++) {
      var ch = raw.charAt(i);
      if (DIACRITICS.test(ch)) continue;
      if (DIGITS.test(ch)) { out += String(ch.charCodeAt(0) & 0xf); continue; }
      if (ch === " " || /\s/.test(ch)) { out += " "; continue; }
      if (/[\u0621-\u064Aa-zA-Z0-9]/.test(ch)) { out += foldChar(ch); continue; }
      out += " "; /* أي ترقيم/رمز ← مسافة (فاصل كلمات) */
    }
    return out.replace(/\s+/g, " ").trim();
  }

  function words(text) {
    var f = fold(text);
    return f ? f.split(" ") : [];
  }

  /* ------------------------------------------------------------
     2) شجرة البحث (Suffix Trie)
     ------------------------------------------------------------ */
  function newNode() { return { kids: Object.create(null), ids: null }; }

  /* إدراج كل لواحق الكلمة: يصير أي جزء من الكلمة قابلاً للمطابقة */
  function insertWord(root, word, id) {
    for (var start = 0; start < word.length; start++) {
      var node = root;
      for (var i = start; i < word.length; i++) {
        var ch = word.charAt(i);
        var next = node.kids[ch];
        if (!next) { next = newNode(); node.kids[ch] = next; }
        node = next;
        if (!node.ids) node.ids = Object.create(null);
        node.ids[id] = 1;
      }
    }
  }

  function lookup(root, token) {
    var node = root;
    for (var i = 0; i < token.length; i++) {
      node = node.kids[token.charAt(i)];
      if (!node) return null;
    }
    return node.ids;
  }

  /* ------------------------------------------------------------
     3) بناء الفهرس من بيانات المنتجات
     ------------------------------------------------------------ */
  function typeLabelOf(p) {
    var types = window.ATYAB_SEARCH_TYPES || [];
    for (var i = 0; i < types.length; i++) if (types[i].key === p.searchType) return types[i].label;
    return "عطر";
  }

  function collectionLabelOf(p, cat) {
    var list = (cat && cat.collections) || [];
    for (var i = 0; i < list.length; i++) if (list[i].key === p.collection) return list[i].label;
    return (cat && cat.collectionFallback) || "";
  }

  function recordFor(p, cat) {
    var notes = p.notes || {};
    var typeLabel = typeLabelOf(p);
    var metaLabel = p.kindLabel || p.genderLabel || "";
    var collectionLabel = collectionLabelOf(p, cat);
    var rest = [
      p.desc, p.kindLabel, p.genderLabel, typeLabel, collectionLabel, p.size,
      notes.top, notes.heart, notes.base, p.story
    ].filter(Boolean).join(" ");

    return {
      p: p,
      type: p.searchType || "perfume",
      typeLabel: typeLabel,
      metaLabel: metaLabel,
      collectionLabel: collectionLabel,
      nameFold: fold(p.name),
      nameWords: words(p.name),
      restFold: fold(rest)
    };
  }

  function buildIndex() {
    var root = newNode();
    var records = [];
    var catalogs = window.ATYAB_CATALOG_LIST || [];
    catalogs.forEach(function (cat) {
      (cat.items || []).forEach(function (p) {
        var rec = recordFor(p, cat);
        var id = records.length;
        records.push(rec);
        var seen = Object.create(null);
        rec.nameWords.concat(words(rec.restFold)).forEach(function (w) {
          if (!w || seen[w]) return;
          seen[w] = 1;
          insertWord(root, w, id);
        });
      });
    });
    index = { root: root, records: records };
    return index;
  }

  function ensureIndex() { return index || buildIndex(); }

  /* ------------------------------------------------------------
     4) البحث: تصفية بالفلاتر + تقاطع مجموعات الشجرة + ترتيب بالأولوية
     ------------------------------------------------------------ */
  function matchesFilters(rec) {
    if (state.type && rec.type !== state.type) return false;
    if (state.gender) {
      /* البخور بلا جنس مناسَب → لا يظهر عند اختيار جنس */
      if (rec.p.kindLabel) return false;
      return rec.p.gender === state.gender || rec.p.gender === "unisex";
    }
    return true;
  }

  function hasWordStart(list, token) {
    for (var i = 0; i < list.length; i++) if (list[i].indexOf(token) === 0) return true;
    return false;
  }

  function scoreOf(rec, tokens, phrase) {
    var score = 0;
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      if (rec.nameFold === t) score += 260;
      else if (hasWordStart(rec.nameWords, t)) score += 130;
      else if (rec.nameFold.indexOf(t) !== -1) score += 48;
      else score += 8;
    }
    if (phrase) {
      if (rec.nameFold === phrase) score += 420;
      else if (rec.nameFold.indexOf(phrase) !== -1) score += 170;
      else if (rec.restFold.indexOf(phrase) !== -1) score += 34;
    }
    /* كسر التعادل: الأكثر مبيعاً ثم الأعلى تقييماً */
    score += Math.min(rec.p.sales || 0, 1500) / 150;
    score += (rec.p.rating || 0) / 10;
    return score;
  }

  function passAll() { return true; }

  function run(query, ignoreFilters) {
    var idx = ensureIndex();
    var tokens = words(query);
    var phrase = tokens.join(" ");
    var pass = ignoreFilters ? passAll : matchesFilters;
    var pool = idx.records.filter(pass);

    if (!tokens.length) {
      /* بلا كتابة: نعرض المرشّحين حسب الفلاتر مرتّبين بالمبيع */
      var browse = pool.slice().sort(function (a, b) {
        return (b.p.sales || 0) - (a.p.sales || 0) || (b.p.rating || 0) - (a.p.rating || 0);
      });
      return { tokens: [], records: browse, query: "", filtered: !!state.type || !!state.gender };
    }

    /* تقاطع نتائج الشجرة: نبدأ بأصغر مجموعة (أسرع) */
    var sets = [];
    for (var i = 0; i < tokens.length; i++) {
      var set = lookup(idx.root, tokens[i]);
      if (!set) return { tokens: tokens, records: [], query: query };
      sets.push(set);
    }
    sets.sort(function (a, b) { return Object.keys(a).length - Object.keys(b).length; });

    var hits = [];
    var first = sets[0];
    for (var key in first) {
      var ok = true;
      for (var s = 1; s < sets.length; s++) if (!sets[s][key]) { ok = false; break; }
      if (ok) hits.push(idx.records[Number(key)]);
    }

    var list = hits.filter(pass).sort(function (a, b) {
      var d = scoreOf(b, tokens, phrase) - scoreOf(a, tokens, phrase);
      if (d) return d;
      return (b.p.sales || 0) - (a.p.sales || 0) || (b.p.rating || 0) - (a.p.rating || 0);
    });

    return { tokens: tokens, records: list, query: query, filtered: !!state.type || !!state.gender };
  }

  /* اقتراحات عند صفر نتائج: كل كلمة على حدة مع عدد ما تطابقه */
  function suggestionsFor(query) {
    var idx = ensureIndex();
    var out = [];
    words(query).forEach(function (t) {
      var set = lookup(idx.root, t);
      if (!set) return;
      var n = 0;
      for (var key in set) if (matchesFilters(idx.records[Number(key)])) n++;
      if (n) out.push({ token: t, count: n });
    });
    return out;
  }

  /* ------------------------------------------------------------
     5) تظليل أحرف البحث داخل النص الأصلي
     ------------------------------------------------------------ */
  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function mark(text, tokens) {
    var raw = String(text == null ? "" : text);
    if (!raw || !tokens.length) return esc(raw);

    /* نخريط النص مع خريطة مواضع: كل حرف مُطبَّع يعرف موضعه في النص الأصلي */
    var flat = "";
    var map = [];
    for (var i = 0; i < raw.length; i++) {
      var ch = raw.charAt(i);
      if (DIACRITICS.test(ch)) continue;
      var f = /\s/.test(ch) ? " " : foldChar(ch);
      for (var k = 0; k < f.length; k++) { flat += f[k]; map.push(i); }
    }

    var ranges = [];
    tokens.forEach(function (t) {
      if (!t) return;
      var from = 0;
      var at;
      while ((at = flat.indexOf(t, from)) !== -1) {
        ranges.push([at, at + t.length]);
        from = at + t.length;
      }
    });
    if (!ranges.length) return esc(raw);

    ranges.sort(function (a, b) { return a[0] - b[0]; });
    var merged = [];
    ranges.forEach(function (r) {
      var last = merged[merged.length - 1];
      if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
      else merged.push([r[0], r[1]]);
    });

    var html = "";
    var cursor = 0;
    merged.slice(0, 24).forEach(function (r) {
      var s = map[r[0]];
      var e = r[1] >= map.length ? raw.length : map[r[1]];
      if (s > cursor) html += esc(raw.slice(cursor, s));
      html += '<mark class="sc-mark">' + esc(raw.slice(s, e)) + '</mark>';
      cursor = e;
    });
    if (cursor < raw.length) html += esc(raw.slice(cursor));
    return html;
  }

  /* ------------------------------------------------------------
     6) الرسم
     ------------------------------------------------------------ */
  function chipHtml(item, active) {
    return '<button class="sc-chip" type="button" data-key="' + esc(item.key) + '" aria-pressed="' +
      (active ? "true" : "false") + '">' + esc(item.label) + "</button>";
  }

  function renderChips() {
    if (typeWrap) {
      var types = [{ key: "", label: "الكل" }].concat(window.ATYAB_SEARCH_TYPES || []);
      typeWrap.innerHTML = types.map(function (t) { return chipHtml(t, state.type === t.key); }).join("");
    }
    if (genderWrap) {
      var genders = [{ key: "", label: "الكل" }].concat(window.ATYAB_SEARCH_GENDERS || []);
      genderWrap.innerHTML = genders.map(function (g) { return chipHtml(g, state.gender === g.key); }).join("");
    }
  }

  function syncChips(root) {
    if (!root) return;
    Array.prototype.slice.call(root.querySelectorAll(".sc-chip")).forEach(function (chip) {
      var on;
      if (root === typeWrap) on = state.type === chip.getAttribute("data-key");
      else on = state.gender === chip.getAttribute("data-key");
      chip.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  /* عدّ النتائج بالعربية الصحيحة: نتيجة واحدة / نتيجتان / 5 نتائج / 12 نتيجة */
  function countLabel(n) {
    if (n === 0) return "لا نتائج";
    if (n === 1) return "نتيجة واحدة";
    if (n === 2) return "نتيجتان";
    if (n <= 10) return n + " نتائج";
    return n + " نتيجة";
  }

  function filtersLabel() {
    var bits = [];
    if (state.type) {
      var types = window.ATYAB_SEARCH_TYPES || [];
      for (var i = 0; i < types.length; i++) if (types[i].key === state.type) bits.push(types[i].label);
    }
    if (state.gender) {
      var genders = window.ATYAB_SEARCH_GENDERS || [];
      for (var j = 0; j < genders.length; j++) if (genders[j].key === state.gender) bits.push(genders[j].label);
    }
    return bits.length ? " — " + bits.join(" · ") : "";
  }

  function cardFor(rec, tokens) {
    var p = rec.p;
    var tags = '<span class="sc-tag">' + esc(rec.typeLabel) + "</span>";
    var meta = rec.metaLabel ? '<span class="sc-meta-dot" aria-hidden="true"></span>' + esc(rec.metaLabel) : "";
    return window.AtyabCatalog.card(p, {
      tag: tags,
      meta: meta,
      name: mark(p.name, tokens),
      desc: mark(p.desc, tokens)
    });
  }

  function suggestionChips(list, title) {
    return '<p class="sc-suggest-title">' + esc(title) + "</p>" +
      '<div class="sc-chips sc-suggest-chips">' +
      list.map(function (s) {
        return '<button class="sc-chip sc-chip-quiet" type="button" data-q="' + esc(s.token) + '">' +
          esc(s.token) + (s.count ? ' <b>' + s.count + "</b>" : "") + "</button>";
      }).join("") + "</div>";
  }

  function render() {
    var res = run(state.q);
    var list = res.records;
    var hasQuery = !!res.tokens.length;

    if (clearBtn) clearBtn.hidden = !state.q;

    /* البطاقات */
    gridEl.innerHTML = list.map(function (rec) { return cardFor(rec, res.tokens); }).join("");
    if (window.AtyabCatalog && window.AtyabCatalog.hydrate) window.AtyabCatalog.hydrate(gridEl);

    var startScreen = !hasQuery && !res.filtered;

    /* شاشة البداية: لا كتابة ولا فلتر → تلميح + عمليات بحث شائعة */
    if (hintEl) {
      hintEl.hidden = !startScreen;
      if (startScreen) {
        hintEl.innerHTML = suggestionChips(POPULAR.map(function (k) { return { token: k, count: 0 }; }),
          "عمليات بحث شائعة — اكتب حرفاً واحداً وسنعرض كل ما يطابقه:");
      }
    }

    /* شريط الحالة */
    if (statusEl) {
      if (hasQuery) {
        statusEl.innerHTML = countLabel(list.length) + ' لـ «<b>' + esc(state.q.trim()) + "</b>»" + esc(filtersLabel());
      } else if (res.filtered) {
        statusEl.innerHTML = countLabel(list.length) + " بعد الفلاتر" + esc(filtersLabel());
      } else {
        statusEl.textContent = "الأكثر طلباً الآن:";
      }
    }

    /* لا نتائج: اقتراحات على كل كلمة */
    if (emptyEl) {
      var noHits = hasQuery && !list.length;
      emptyEl.hidden = !noHits;
      if (noHits) {
        var sugg = suggestionsFor(state.q);
        /* هل المشكلة في الفلاتر وحدها؟ (نفس الكلمة لها نتائج لو رُفعت الفلاتر) */
        var blockedByFilters = res.filtered && run(state.q, true).records.length > 0;
        if (blockedByFilters) {
          emptyEl.innerHTML =
            '<div class="sc-empty-inner">' +
              '<h3>لا نتائج لكلمة «' + esc(state.q.trim()) + "» مع هذه الفلاتر</h3>" +
              "<p>كلمة «" + esc(state.q.trim()) + "» لها نتائج فعلاً، لكن الفلاتر المختارة (" +
                esc(filtersLabel().replace(/^ — /, "")) + ") تستثنيها كلها. أزل الفلاتر لتظهر." +
              "</p>" +
              '<button class="sc-chip sc-chip-gold" type="button" id="searchEmptyFilters">إزالة الفلاتر</button>' +
              '<button class="sc-chip sc-chip-quiet" type="button" id="searchEmptyReset">إظهار كل المنتجات</button>' +
            "</div>";
        } else {
          emptyEl.innerHTML =
            '<div class="sc-empty-inner">' +
              '<h3>لا يوجد ما يطابق «' + esc(state.q.trim()) + "»</h3>" +
              "<p>تأكّد من كتابة الجزء الصحيح من الاسم، أو جرّب كلمة واحدة من الآتي:</p>" +
              (sugg.length ? suggestionChips(sugg, "كلمات موجودة في بيانات المنتجات:") : "") +
              '<button class="sc-chip sc-chip-gold" type="button" id="searchEmptyReset">إزالة الفلاتر وإظهار كل المنتجات</button>' +
            "</div>";
        }
      }
    }

    /* درجة/نتيجة للقارئ الشاشي */
    if (resetBtn) resetBtn.hidden = !(state.q || state.type || state.gender);
  }

  /* ------------------------------------------------------------
     7) التفاعل
     ------------------------------------------------------------ */
  function setQuery(value, focus) {
    state.q = String(value == null ? "" : value);
    if (inputEl && inputEl.value !== state.q) inputEl.value = state.q;
    render();
    if (focus && inputEl) inputEl.focus();
  }

  function scheduleRender() {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(function () { debounceTimer = null; render(); }, 70);
  }

  if (inputEl) {
    inputEl.addEventListener("input", function () {
      state.q = inputEl.value;
      scheduleRender();
    });
    /* الزر الصغير الأصلي في input[type=search] */
    inputEl.addEventListener("search", function () { setQuery(inputEl.value); });
    inputEl.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && inputEl.value) { e.stopPropagation(); setQuery("", true); }
    });
  }

  if (formEl) {
    formEl.addEventListener("submit", function (e) {
      e.preventDefault();
      if (debounceTimer) { clearTimeout(debounceTimer); debounceTimer = null; }
      if (inputEl) state.q = inputEl.value;
      render();
    });
  }

  if (clearBtn) clearBtn.addEventListener("click", function () { setQuery("", true); });

  if (typeWrap) {
    typeWrap.addEventListener("click", function (e) {
      var chip = e.target.closest ? e.target.closest(".sc-chip") : null;
      if (!chip) return;
      state.type = chip.getAttribute("data-key");
      syncChips(typeWrap);
      render();
    });
  }

  if (genderWrap) {
    genderWrap.addEventListener("click", function (e) {
      var chip = e.target.closest ? e.target.closest(".sc-chip") : null;
      if (!chip) return;
      state.gender = chip.getAttribute("data-key");
      syncChips(genderWrap);
      render();
    });
  }

  function resetAll() {
    state.type = "";
    state.gender = "";
    syncChips(typeWrap);
    syncChips(genderWrap);
    setQuery("", true);
  }

  /* إزالة الفلاتر وحدها مع الإبقاء على الكلمة المكتوبة */
  function clearFilters(focus) {
    state.type = "";
    state.gender = "";
    syncChips(typeWrap);
    syncChips(genderWrap);
    render();
    if (focus && inputEl) inputEl.focus();
  }
  if (resetBtn) resetBtn.addEventListener("click", resetAll);

  /* الاقتراحات (في شاشة البداية وفي حالة «لا نتائج») — تفويض واحد */
  if (view) {
    view.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest("[data-q], #searchEmptyReset, #searchEmptyFilters") : null;
      if (!btn) return;
      if (btn.id === "searchEmptyReset") { resetAll(); return; }
      if (btn.id === "searchEmptyFilters") { clearFilters(true); return; }
      setQuery(btn.getAttribute("data-q"), true);
    });
  }

  /* نتائج البحث: زر القلب يبقى يعمل كما في صفحة القائمة */
  gridEl.addEventListener("click", function (e) {
    var wishBtn = e.target.closest ? e.target.closest(".wish-btn") : null;
    if (!wishBtn) return;
    e.preventDefault();
    var id = Number(wishBtn.getAttribute("data-wish"));
    var on = window.Atyab.wishlist.toggle(id);
    wishBtn.setAttribute("aria-pressed", on ? "true" : "false");
    wishBtn.classList.remove("is-pop");
    void wishBtn.offsetWidth;
    wishBtn.classList.add("is-pop");
    window.Atyab.toast(on ? "أُضيف إلى المفضلة" : "أُزيل من المفضلة");
  });

  document.addEventListener("atyab:wishlist", function () {
    Array.prototype.slice.call(gridEl.querySelectorAll(".wish-btn")).forEach(function (btn) {
      btn.setAttribute("aria-pressed", window.Atyab.wishlist.has(btn.getAttribute("data-wish")) ? "true" : "false");
    });
  });

  /* تغيير العملة (أو اللغة فيتغيّر رمزها) → تُحدَّث أسعار النتائج فوراً */
  var lastMoney = window.Atyab.money.code() + "|" + window.Atyab.money.symbol();
  function syncPrices() {
    var now = window.Atyab.money.code() + "|" + window.Atyab.money.symbol();
    if (now === lastMoney) return;
    lastMoney = now;
    render();
  }
  document.addEventListener("atyab:profile", syncPrices);
  document.addEventListener("atyab:lang", syncPrices);

  /* ------------------------------------------------------------
     8) الربط بالموجّه: الصفحة تُرسم عند دخول #search فقط
     ------------------------------------------------------------ */
  var searchBtn = document.getElementById("searchBtn");
  var entered = false;

  function onRoute(route) {
    var on = route && route.name === "search";
    if (searchBtn) {
      searchBtn.classList.toggle("is-active", !!on);
      if (on) searchBtn.setAttribute("aria-current", "page");
      else searchBtn.removeAttribute("aria-current");
    }
    if (!on) return;
    document.title = "أطياب الجاسم — البحث";
    renderChips();
    render();
    if (!entered) {
      entered = true;
      if (inputEl) inputEl.focus({ preventScroll: true });
    }
  }

  if (window.AtyabRouter) {
    window.AtyabRouter.onChange(onRoute);
    onRoute(window.AtyabRouter.current());
  } else {
    renderChips();
    render();
  }

  window.AtyabSearch = {
    query: function () { return state.q; },
    filters: function () { return { type: state.type, gender: state.gender }; },
    search: function (q) { return run(q).records.map(function (r) { return r.p; }); },
    setQuery: setQuery,
    reset: resetAll,
    focus: function () { if (inputEl) inputEl.focus(); }
  };
})();
