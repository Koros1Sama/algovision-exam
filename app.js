/* ==============================================================================
   AlgoVision v2 — Studio Exam Cockpit Controller (Zero Dependencies)
   Original AlgoVision: Eng. Mohammed Al-La'sani
   v2 Cockpit, Active Recall, Telemetry & Exam Edition: Abdulrahman Al-Mikhlafi
   ============================================================================== */
(function () {
  'use strict';

  var DATA = window.ALGO_EXAM_DATA;
  var ENGINES = window.ALGO_ENGINES;
  var SOUND = window.AlgoSound;
  if (!DATA || !ENGINES) return;

  var $ = function (id) { return document.getElementById(id); };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function safeUrl(u) {
    return /^https?:\/\//i.test(String(u || '')) ? u : 'https://t.me/c/2333768205/3662';
  }

  /* ---------------- Toast ---------------- */
  var toastTimer = null;
  function showToast(msg) {
    var el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 2400);
  }

  /* ---------------- 3 Curated Themes (dark / gold / light) ---------------- */
  var THEMES = ['dark', 'gold', 'light'];
  var THEME_META = {
    dark: {
      label: 'داكن',
      svg: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>'
    },
    gold: {
      label: 'ذهبي (الأصل)',
      svg: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>'
    },
    light: {
      label: 'نهاري',
      svg: '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l1.41-1.41M19.07 4.93l1.41-1.41"></path>'
    }
  };

  function applyTheme(t, announce) {
    var theme = THEME_META[t] ? t : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    $('themeIcon').innerHTML = THEME_META[theme].svg;
    $('themeLabel').textContent = THEME_META[theme].label;
    try { localStorage.setItem('algovision_theme', theme); } catch (_) {}
    if (announce) showToast('الثيم الحالي: ' + THEME_META[theme].label);
  }

  $('themeBtn').addEventListener('click', function () {
    var cur = document.documentElement.getAttribute('data-theme') || 'dark';
    var next = THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length];
    applyTheme(next, true);
  });

  /* ---------------- Sound Toggle ---------------- */
  var SOUND_ON_SVG = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>';
  var SOUND_OFF_SVG = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line>';

  function syncSoundBtn() {
    var on = SOUND && SOUND.isEnabled();
    $('soundBtn').setAttribute('aria-pressed', on ? 'true' : 'false');
    $('soundIcon').innerHTML = on ? SOUND_ON_SVG : SOUND_OFF_SVG;
    $('soundLabel').textContent = on ? 'صوت' : 'صامت';
  }

  $('soundBtn').addEventListener('click', function () {
    if (!SOUND) return;
    var on = SOUND.toggle();
    syncSoundBtn();
    showToast(on ? 'تم تفعيل النغمات التفاعلية' : 'تم كتم الصوت');
  });

  /* ---------------- Mastery Storage ---------------- */
  function loadMastered() {
    try {
      var arr = JSON.parse(localStorage.getItem('algovision_mastered') || '[]');
      var map = {};
      if (Array.isArray(arr)) arr.forEach(function (id) { map[id] = true; });
      return map;
    } catch (_) {
      return {};
    }
  }

  function saveMastered(map) {
    try {
      localStorage.setItem('algovision_mastered', JSON.stringify(Object.keys(map).filter(function (k) { return map[k]; })));
    } catch (_) {}
  }

  /* ---------------- State ---------------- */
  var state = {
    view: 'viz',
    chapter: 'all',
    search: '',
    algoId: 'sel',
    steps: [],
    stepIdx: 0,
    timer: null,
    prevVars: {},
    predictMode: false,
    predictAnswered: {},
    streak: 0,
    mastered: loadMastered(),
    cmdIdx: 0,
    opts: {
      selStableDemo: false,
      selArr: null,
      strText: 'NOBODY_NOTICE',
      strPat: 'NOT',
      hanoiN: 3,
      asymCase: 'theta',
      crossCase: 'c1',
      polyX: 5,
      polyMethod: 'compare',
      factN: 4,
      fibN: 5,
      rcntMode: 'count'
    },
    quizAnswers: {}
  };

  function findAlgo(id) {
    for (var i = 0; i < DATA.ALGOS.length; i++) {
      if (DATA.ALGOS[i].id === id) return DATA.ALGOS[i];
    }
    return DATA.ALGOS[0];
  }

  function updateReadinessUI() {
    var count = DATA.ALGOS.filter(function (a) { return Boolean(state.mastered[a.id]); }).length;
    var total = DATA.ALGOS.length;
    $('readinessText').textContent = count + ' / ' + total;
    $('readinessFill').style.width = Math.round((count / total) * 100) + '%';
    var isDone = Boolean(state.mastered[state.algoId]);
    $('masterBtn').classList.toggle('active', isDone);
    $('masterBtn').textContent = isDone ? 'مُتقَن' : 'علّم كمُراجَع';
  }

  function markMastered(id, silent) {
    if (state.mastered[id]) return;
    state.mastered[id] = true;
    saveMastered(state.mastered);
    updateReadinessUI();
    renderCatalog();
    if (!silent) showToast('تم تسجيل "' + findAlgo(id).short + '" كمُتقَن');
  }

  /* ---------------- Drawer & Focus Mode ---------------- */
  function isMobileLayout() {
    return window.innerWidth <= 1080;
  }

  function closeDrawer() {
    document.body.classList.remove('drawer-open');
    $('drawerBackdrop').hidden = true;
  }

  function openMobileDrawer() {
    if (state.view !== 'viz') switchView('viz');
    document.body.classList.add('drawer-open');
    $('drawerBackdrop').hidden = false;
  }

  $('drawerBtn').addEventListener('click', function () {
    if (state.view !== 'viz') switchView('viz');
    if (isMobileLayout()) {
      var open = !document.body.classList.contains('drawer-open');
      document.body.classList.toggle('drawer-open', open);
      $('drawerBackdrop').hidden = !open;
    } else {
      $('appShell').classList.toggle('sidebar-collapsed');
    }
  });

  if ($('mobilePickerBtn')) $('mobilePickerBtn').addEventListener('click', openMobileDrawer);
  if ($('drawerCloseBtn')) $('drawerCloseBtn').addEventListener('click', closeDrawer);
  $('drawerBackdrop').addEventListener('click', closeDrawer);

  function toggleFocus() {
    var on = !document.body.classList.contains('focus-mode');
    document.body.classList.toggle('focus-mode', on);
    $('focusBtn').setAttribute('aria-pressed', on ? 'true' : 'false');
    showToast(on ? 'وضع التركيز مفعّل (اضغط F للعودة)' : 'تم الخروج من وضع التركيز');
  }

  $('focusBtn').addEventListener('click', toggleFocus);

  /* ---------------- URL Hash Deep-Linking ---------------- */
  function syncHash() {
    try {
      var hash = state.view === 'viz' ? '#algo=' + encodeURIComponent(state.algoId) : '#view=' + encodeURIComponent(state.view);
      if (state.view === 'viz' && state.algoId === 'sel' && state.opts.selStableDemo) {
        hash += '&demo=unstable';
      }
      if (window.location.hash !== hash && window.history && window.history.replaceState) {
        window.history.replaceState(null, '', hash);
      }
    } catch (_) {}
  }

  function parseInitialHash() {
    var raw = (window.location.hash || '').replace(/^#/, '');
    var params = {};
    if (raw) {
      raw.split('&').forEach(function (pair) {
        var idx = pair.indexOf('=');
        if (idx > 0) params[decodeURIComponent(pair.slice(0, idx))] = decodeURIComponent(pair.slice(idx + 1));
      });
    }
    return params;
  }

  $('shareBtn').addEventListener('click', function () {
    syncHash();
    var url = window.location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        showToast('تم نسخ رابط هذا المحاكي');
      }, function () {
        showToast('الرابط جاهز في شريط العنوان');
      });
    } else {
      showToast('الرابط جاهز في شريط العنوان');
    }
  });

  /* ---------------- Playback ---------------- */
  function stopPlay() {
    if (state.timer) {
      clearInterval(state.timer);
      state.timer = null;
    }
    $('btnPlay').textContent = 'تشغيل';
  }

  function stepDelay() {
    var spd = Number($('speedRange').value) || 5;
    return Math.max(180, Math.round(1650 - spd * 145));
  }

  function togglePlay() {
    if (state.timer) {
      stopPlay();
      return;
    }
    if (state.stepIdx >= state.steps.length - 1) state.stepIdx = 0;
    $('btnPlay').textContent = 'إيقاف';
    renderStep(true);
    state.timer = setInterval(function () {
      if (state.stepIdx < state.steps.length - 1) {
        state.stepIdx++;
        renderStep(true);
      } else {
        stopPlay();
      }
    }, stepDelay());
  }

  /* ---------------- Views ---------------- */
  function switchView(v) {
    stopPlay();
    closeDrawer();
    state.view = v;
    document.querySelectorAll('.nav-pill').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.view === v);
    });
    ['viz', 'growth', 'recurrences', 'typos', 'quiz'].forEach(function (sec) {
      var el = $('view-' + sec);
      if (el) el.hidden = (sec !== v);
    });
    syncHash();
  }

  document.querySelectorAll('.nav-pill').forEach(function (btn) {
    btn.addEventListener('click', function () {
      switchView(btn.dataset.view);
    });
  });

  /* ---------------- Catalog ---------------- */
  function renderCatalog() {
    var q = state.search.trim().toLowerCase();
    var container = $('algoCatalog');
    var html = '';
    for (var g = 0; g < DATA.GROUPS.length; g++) {
      var grp = DATA.GROUPS[g];
      if (state.chapter !== 'all' && state.chapter !== grp.id) continue;
      var items = DATA.ALGOS.filter(function (a) {
        if (a.group !== grp.id) return false;
        if (!q) return true;
        return (a.name + ' ' + a.short + ' ' + a.ref + ' ' + a.id + ' ' + a.desc).toLowerCase().indexOf(q) >= 0;
      });
      if (!items.length) continue;
      html += '<div><div class="algo-group-label">' + esc(grp.label.split('—')[0].trim()) + '</div><div class="algo-chips">';
      for (var i = 0; i < items.length; i++) {
        var a = items[i];
        var sel = a.id === state.algoId ? 'true' : 'false';
        var done = state.mastered[a.id] ? ' done' : '';
        html += '<button type="button" class="algo-btn" role="tab" aria-selected="' + sel + '" data-algo="' + esc(a.id) + '">' +
          '<span class="algo-btn-left"><i class="master-dot' + done + '"></i><span>' + esc(a.short) + '</span></span>' +
          '<small>' + esc(a.ref.split('..')[0]) + '</small></button>';
      }
      html += '</div></div>';
    }
    container.innerHTML = html || '<div style="color:var(--ink-m);font-size:0.84rem;">لا توجد نتائج مطابقة.</div>';
    container.querySelectorAll('.algo-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        loadAlgo(btn.dataset.algo, false);
        closeDrawer();
      });
    });
  }

  $('searchInput').addEventListener('input', function (e) {
    state.search = e.target.value || '';
    renderCatalog();
  });

  $('chapterFilters').querySelectorAll('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      state.chapter = chip.dataset.ch || 'all';
      $('chapterFilters').querySelectorAll('.chip').forEach(function (c) {
        c.classList.toggle('active', c === chip);
      });
      renderCatalog();
    });
  });

  function startStudyPath() {
    var path = DATA.STUDY_PATH || [];
    var target = path[0] || 'sum';
    for (var i = 0; i < path.length; i++) {
      if (!state.mastered[path[i]]) { target = path[i]; break; }
    }
    switchView('viz');
    loadAlgo(target, false);
    closeDrawer();
    showToast('بدأت مسار ليلة الاختبار من: ' + findAlgo(target).short);
  }

  $('btnStudyPath').addEventListener('click', startStudyPath);
  if ($('mobileStudyPathBtn')) $('mobileStudyPathBtn').addEventListener('click', startStudyPath);

  $('masterBtn').addEventListener('click', function () {
    state.mastered[state.algoId] = !state.mastered[state.algoId];
    saveMastered(state.mastered);
    updateReadinessUI();
    renderCatalog();
  });

  /* ---------------- Predict Mode ---------------- */
  function syncPredictBtn() {
    $('predictBtn').setAttribute('aria-pressed', state.predictMode ? 'true' : 'false');
    var badge = $('streakBadge');
    if (state.predictMode && state.streak > 0) {
      badge.hidden = false;
      badge.textContent = String(state.streak);
    } else {
      badge.hidden = true;
    }
  }

  $('predictBtn').addEventListener('click', function () {
    state.predictMode = !state.predictMode;
    syncPredictBtn();
    showToast(state.predictMode ? 'وضع التوقّع النشط مفعّل: توقّع قبل كشف الخطوة!' : 'تم إيقاف وضع التوقّع');
    renderStep(false);
  });

  /* ---------------- Custom Controls per Algorithm ---------------- */
  function renderCustomBar(id) {
    var bar = $('customBar');
    var h = '';

    if (id === 'sel') {
      h = '<span style="color:var(--ink-m);font-weight:700;">أمثلة:</span>' +
        '<button type="button" class="mini-btn' + (!state.opts.selStableDemo && !state.opts.selArr ? ' active' : '') + '" id="selSlide">[7, 5, 4, 2] السلايد</button>' +
        '<button type="button" class="mini-btn' + (state.opts.selStableDemo ? ' active' : '') + '" id="selUnstable">[4a, 4b, 2] كشف الاستقرار</button>' +
        '<input type="text" id="selInput" placeholder="9,3,7,1,5" style="width:118px;" aria-label="مصفوفة مخصصة">' +
        '<button type="button" class="mini-btn" id="selApply">تطبيق</button>';
    } else if (id === 'mt') {
      var presets = [
        ['NOBODY_NOTICE', 'NOT', 'سبورة #3862 (NOT)'],
        ['10010101101001100101111010', '001011', 'L3-S08 (001011)'],
        ['It is never too late to have a happy childhood.', 'happy', 'L3-S08 (happy)'],
        ['aaaaaaaaah', 'aaah', 'أسوأ حالة (aaah)']
      ];
      h = '<span style="color:var(--ink-m);font-weight:700;">أمثلة:</span>';
      presets.forEach(function (p, i) {
        var act = state.opts.strText === p[0] && state.opts.strPat === p[1] ? ' active' : '';
        h += '<button type="button" class="mini-btn' + act + '" data-mtp="' + i + '">' + esc(p[2]) + '</button>';
      });
      h += '<input type="text" id="mtText" value="' + esc(state.opts.strText) + '" style="width:132px;" aria-label="النص T">' +
        '<input type="text" id="mtPat" value="' + esc(state.opts.strPat) + '" style="width:78px;" aria-label="النمط P">' +
        '<button type="button" class="mini-btn" id="mtApply">مطابقة</button>';
    } else if (id === 'hanoi') {
      h = '<span style="color:var(--ink-m);font-weight:700;">عدد الأقراص n:</span>';
      [1, 2, 3, 4].forEach(function (n) {
        h += '<button type="button" class="mini-btn' + (state.opts.hanoiN === n ? ' active' : '') + '" data-hn="' + n + '">n = ' + n + (n === 3 ? ' (سبورة)' : '') + '</button>';
      });
    } else if (id === 'fact') {
      h = '<span style="color:var(--ink-m);font-weight:700;">قيمة n:</span>';
      [3, 4, 5].forEach(function (n) {
        h += '<button type="button" class="mini-btn' + (state.opts.factN === n ? ' active' : '') + '" data-fn="' + n + '">fact(' + n + ')' + (n === 4 ? ' (السلايد)' : '') + '</button>';
      });
    } else if (id === 'fib') {
      h = '<span style="color:var(--ink-m);font-weight:700;">قيمة n:</span>';
      [4, 5, 6].forEach(function (n) {
        h += '<button type="button" class="mini-btn' + (state.opts.fibN === n ? ' active' : '') + '" data-fbn="' + n + '">fib(' + n + ')</button>';
      });
    } else if (id === 'rcnt') {
      h = '<span style="color:var(--ink-m);font-weight:700;">المثال:</span>' +
        '<button type="button" class="mini-btn' + (state.opts.rcntMode === 'count' ? ' active' : '') + '" data-rc="count">Count (L2-S018)</button>' +
        '<button type="button" class="mini-btn' + (state.opts.rcntMode === 'find' ? ' active' : '') + '" data-rc="find">Find / Search (L2-S017)</button>';
    } else if (id === 'asym') {
      h = '<span style="color:var(--ink-m);font-weight:700;">التعريف:</span>' +
        '<button type="button" class="mini-btn' + (state.opts.asymCase === 'o' ? ' active' : '') + '" data-ac="o">Big-O (L1-S25)</button>' +
        '<button type="button" class="mini-btn' + (state.opts.asymCase === 'omega' ? ' active' : '') + '" data-ac="omega">Big-Omega (L1-S27)</button>' +
        '<button type="button" class="mini-btn' + (state.opts.asymCase === 'theta' ? ' active' : '') + '" data-ac="theta">Big-Theta (L1-S30)</button>';
    } else if (id === 'cross') {
      h = '<span style="color:var(--ink-m);font-weight:700;">المقارنة:</span>' +
        '<button type="button" class="mini-btn' + (state.opts.crossCase === 'c1' ? ' active' : '') + '" data-cc="c1">100n^2 vs 5n^3 (n=20)</button>' +
        '<button type="button" class="mini-btn' + (state.opts.crossCase === 'c2' ? ' active' : '') + '" data-cc="c2">3N vs 0.05N^2 (N=60)</button>';
    } else if (id === 'poly') {
      h = '<span style="color:var(--ink-m);font-weight:700;">الطريقة (5x^3+4x^2+x+3):</span>' +
        '<button type="button" class="mini-btn' + (state.opts.polyMethod === 'naive' ? ' active' : '') + '" data-pm="naive">Naive O(n^2)</button>' +
        '<button type="button" class="mini-btn' + (state.opts.polyMethod === 'compare' ? ' active' : '') + '" data-pm="compare">Improved O(n)</button>' +
        '<button type="button" class="mini-btn' + (state.opts.polyMethod === 'horner' ? ' active' : '') + '" data-pm="horner">Horner O(n)</button>' +
        '<span class="ltr">x =</span><input type="text" id="polyX" value="' + esc(state.opts.polyX) + '" style="width:48px;" aria-label="قيمة x">' +
        '<button type="button" class="mini-btn" id="polyApply">احسب</button>';
    }

    if (!h) {
      bar.hidden = true;
      bar.innerHTML = '';
      return;
    }

    bar.hidden = false;
    bar.innerHTML = h;

    if (id === 'sel') {
      $('selSlide').addEventListener('click', function () {
        state.opts.selStableDemo = false; state.opts.selArr = null; loadAlgo('sel', false);
      });
      $('selUnstable').addEventListener('click', function () {
        state.opts.selStableDemo = true; state.opts.selArr = null; loadAlgo('sel', false);
      });
      $('selApply').addEventListener('click', function () {
        var nums = String($('selInput').value || '').split(/[\s,]+/).map(Number).filter(function (v) { return !isNaN(v); }).slice(0, 8);
        if (nums.length >= 2) {
          state.opts.selStableDemo = false;
          state.opts.selArr = nums;
          loadAlgo('sel', false);
        }
      });
    } else if (id === 'mt') {
      var list = [
        ['NOBODY_NOTICE', 'NOT'],
        ['10010101101001100101111010', '001011'],
        ['It is never too late to have a happy childhood.', 'happy'],
        ['aaaaaaaaah', 'aaah']
      ];
      bar.querySelectorAll('[data-mtp]').forEach(function (b) {
        b.addEventListener('click', function () {
          var p = list[Number(b.dataset.mtp)];
          state.opts.strText = p[0]; state.opts.strPat = p[1]; loadAlgo('mt', false);
        });
      });
      $('mtApply').addEventListener('click', function () {
        var t = $('mtText').value;
        var p = $('mtPat').value;
        if (t && p && p.length <= t.length) {
          state.opts.strText = t.slice(0, 50);
          state.opts.strPat = p.slice(0, 16);
          loadAlgo('mt', false);
        }
      });
    } else if (id === 'hanoi') {
      bar.querySelectorAll('[data-hn]').forEach(function (b) {
        b.addEventListener('click', function () { state.opts.hanoiN = Number(b.dataset.hn); loadAlgo('hanoi', false); });
      });
    } else if (id === 'fact') {
      bar.querySelectorAll('[data-fn]').forEach(function (b) {
        b.addEventListener('click', function () { state.opts.factN = Number(b.dataset.fn); loadAlgo('fact', false); });
      });
    } else if (id === 'fib') {
      bar.querySelectorAll('[data-fbn]').forEach(function (b) {
        b.addEventListener('click', function () { state.opts.fibN = Number(b.dataset.fbn); loadAlgo('fib', false); });
      });
    } else if (id === 'rcnt') {
      bar.querySelectorAll('[data-rc]').forEach(function (b) {
        b.addEventListener('click', function () { state.opts.rcntMode = b.dataset.rc; loadAlgo('rcnt', false); });
      });
    } else if (id === 'asym') {
      bar.querySelectorAll('[data-ac]').forEach(function (b) {
        b.addEventListener('click', function () { state.opts.asymCase = b.dataset.ac; loadAlgo('asym', false); });
      });
    } else if (id === 'cross') {
      bar.querySelectorAll('[data-cc]').forEach(function (b) {
        b.addEventListener('click', function () { state.opts.crossCase = b.dataset.cc; loadAlgo('cross', false); });
      });
    } else if (id === 'poly') {
      bar.querySelectorAll('[data-pm]').forEach(function (b) {
        b.addEventListener('click', function () { state.opts.polyMethod = b.dataset.pm; loadAlgo('poly', false); });
      });
      $('polyApply').addEventListener('click', function () {
        var v = Number($('polyX').value);
        if (!isNaN(v)) { state.opts.polyX = v; loadAlgo('poly', false); }
      });
    }
  }

  /* ---------------- Load & Render Step ---------------- */
  function loadAlgo(id, isRand) {
    stopPlay();
    state.algoId = id;
    state.prevVars = {};
    state.predictAnswered = {};
    var meta = findAlgo(id);
    if (isRand && id === 'sel') {
      state.opts.selStableDemo = false;
      state.opts.selArr = null;
    }

    $('stageTitle').textContent = meta.name;
    $('stageChapter').textContent = meta.chapterBadge;
    $('stageTime').textContent = meta.time;
    $('stageSpace').textContent = meta.space;
    $('stageRefLabel').textContent = meta.ref;
    $('stageSourceLink').href = safeUrl(meta.url);
    $('analogyText').textContent = meta.analogy;
    $('codeRefBadge').textContent = meta.codeRef;
    $('infoDesc').textContent = meta.desc;
    $('btnRand').disabled = !meta.hasRandom;

    $('infoBadges').innerHTML =
      '<span class="badge">' + esc(meta.chapterBadge) + '</span>' +
      '<span class="badge amb ltr">' + esc(meta.time) + '</span>' +
      '<span class="badge ok ltr">Space: ' + esc(meta.space) + '</span>';

    $('eqList').innerHTML = (meta.eq || []).map(function (eq) {
      return '<div>' + esc(eq) + '</div>';
    }).join('');

    $('caveatBox').innerHTML = meta.caveat
      ? '<div class="caveat-box"><strong>تنبيه خطأ / فخ امتحاني:</strong> ' + esc(meta.caveat) + '</div>'
      : '';
    $('tipBox').innerHTML = meta.tip
      ? '<div class="tip-box"><strong>ملاحظة للمراجعة:</strong> ' + esc(meta.tip) + '</div>'
      : '';

    $('codeView').innerHTML = (meta.code || []).map(function (line, i) {
      return '<span data-line="' + i + '">' + esc(line) + '</span>';
    }).join('');

    renderCustomBar(id);

    var engOpts = Object.assign({}, state.opts, { rand: Boolean(isRand) });
    var engine = ENGINES[id];
    state.steps = engine ? engine(engOpts) : [{ l: 0, t: 'لا توجد خطوات لهذا المحاكي.', h: '' }];
    if (!state.steps.length) state.steps = [{ l: 0, t: 'جاهز.', h: '' }];
    state.stepIdx = 0;

    $('stepRange').max = String(Math.max(0, state.steps.length - 1));
    updateReadinessUI();
    renderCatalog();
    syncHash();
    renderStep(false);
  }

  function animateBarsFlip(prevMap) {
    if (!prevMap || !Object.keys(prevMap).length) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    $('stage').querySelectorAll('.bar[data-key]').forEach(function (el) {
      var prevX = prevMap[el.dataset.key];
      if (prevX === undefined) return;
      var dx = prevX - el.getBoundingClientRect().left;
      if (Math.abs(dx) > 1 && typeof el.animate === 'function') {
        el.animate(
          [{ transform: 'translateX(' + dx + 'px)' }, { transform: 'none' }],
          { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
      }
    });
  }

  function renderWatchBar(vars) {
    var wb = $('watchBar');
    if (!vars || !vars.length) {
      wb.innerHTML = '<span style="font-size:0.74rem;color:var(--ink-m);">Live Telemetry Ready</span>';
      return;
    }
    var nextMap = {};
    var h = '<span style="font-size:0.7rem;color:var(--ink-m);font-family:var(--fm);margin-inline-end:4px;">WATCH:</span>';
    for (var i = 0; i < vars.length; i++) {
      var k = String(vars[i][0]);
      var v = String(vars[i][1]);
      nextMap[k] = v;
      var changed = state.prevVars[k] !== undefined && state.prevVars[k] !== v;
      h += '<span class="watch-chip' + (changed ? ' changed' : '') + '"><span>' + esc(k) + '</span>=<strong>' + esc(v) + '</strong></span>';
    }
    state.prevVars = nextMap;
    wb.innerHTML = h;
  }

  function renderPredictPanel(st) {
    var panel = $('predictPanel');
    var key = state.algoId + ':' + state.stepIdx;
    if (!state.predictMode || !st.ask) {
      panel.hidden = true;
      panel.innerHTML = '';
      return false;
    }
    var picked = state.predictAnswered[key];
    var answered = picked !== undefined;
    if (!answered) stopPlay();

    var h = '<div class="predict-title"><span>تحدّي التوقّع: ' + esc(st.ask.prompt) + '</span><span class="badge amb">تدرّب نشط</span></div><div class="predict-opts">';
    st.ask.options.forEach(function (opt, oi) {
      var cls = 'predict-opt';
      if (answered) {
        if (oi === st.ask.ans) cls += ' correct';
        else if (oi === picked && picked !== st.ask.ans) cls += ' wrong';
      }
      h += '<button type="button" class="' + cls + '" data-po="' + oi + '"' + (answered ? ' disabled' : '') + '>' + esc(opt) + '</button>';
    });
    h += '</div>';
    if (answered) {
      h += '<div class="predict-why"><strong>' + (picked === st.ask.ans ? 'إجابة دقيقة: ' : 'توضيح: ') + '</strong>' + esc(st.ask.why) + '</div>';
    }
    panel.innerHTML = h;
    panel.hidden = false;

    panel.querySelectorAll('.predict-opt').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var oi = Number(btn.dataset.po);
        state.predictAnswered[key] = oi;
        if (oi === st.ask.ans) {
          state.streak++;
          if (SOUND) SOUND.play('hit', 0.8);
        } else {
          state.streak = 0;
          if (SOUND) SOUND.play('miss', 0.2);
        }
        syncPredictBtn();
        renderStep(false);
      });
    });

    return !answered;
  }

  function updateNextStationBar() {
    var bar = $('nextStationBar');
    var atEnd = state.steps.length > 1 && state.stepIdx === state.steps.length - 1;
    if (!atEnd) {
      bar.hidden = true;
      return;
    }
    markMastered(state.algoId, false);
    var path = DATA.STUDY_PATH || [];
    var idx = path.indexOf(state.algoId);
    if (idx >= 0 && idx < path.length - 1) {
      var nextMeta = findAlgo(path[idx + 1]);
      $('nextStationText').textContent = 'أنهيت ' + findAlgo(state.algoId).short + ' — المحطة التالية في مسار الاختبار: ' + nextMeta.short;
      $('btnNextStation').textContent = 'انتقل إلى ' + nextMeta.short;
      $('btnNextStation').dataset.next = nextMeta.id;
      bar.hidden = false;
    } else if (idx === path.length - 1) {
      $('nextStationText').textContent = 'أنهيت جميع محطات المحاكاة! اختبر نفسك الآن في الأخطاء السبعة والفخاخ العشرة.';
      $('btnNextStation').textContent = 'افتح اختبار الفخاخ (10)';
      $('btnNextStation').dataset.next = '__quiz__';
      bar.hidden = false;
    } else {
      bar.hidden = true;
    }
  }

  $('btnNextStation').addEventListener('click', function () {
    var nxt = $('btnNextStation').dataset.next;
    if (nxt === '__quiz__') {
      switchView('quiz');
    } else if (nxt) {
      loadAlgo(nxt, false);
    }
  });

  function renderStep(playAudio) {
    var st = state.steps[state.stepIdx] || state.steps[0];
    var prevMap = {};
    $('stage').querySelectorAll('.bar[data-key]').forEach(function (el) {
      prevMap[el.dataset.key] = el.getBoundingClientRect().left;
    });
    $('stage').innerHTML = st.h || '';
    animateBarsFlip(prevMap);
    renderWatchBar(st.vars);

    var waitingPredict = renderPredictPanel(st);
    $('msgBox').innerHTML = waitingPredict
      ? '<span style="color:var(--amb);font-weight:700;">أجب عن سؤال التوقّع أعلاه لكشف شرح هذه الخطوة...</span>'
      : (st.t || '');

    $('stepRange').value = String(state.stepIdx);
    $('stepCounter').textContent = (state.stepIdx + 1) + ' / ' + state.steps.length;
    $('btnPrev').disabled = state.stepIdx <= 0;
    $('btnNext').disabled = state.stepIdx >= state.steps.length - 1;

    $('codeView').querySelectorAll('span').forEach(function (sp) {
      sp.classList.toggle('hl', Number(sp.dataset.line) === st.l);
    });

    var eqs = $('eqList').querySelectorAll('div');
    var ratio = state.steps.length > 1 ? state.stepIdx / (state.steps.length - 1) : 1;
    var reveal = Math.max(1, Math.ceil(ratio * eqs.length));
    eqs.forEach(function (el, idx) {
      el.classList.toggle('on', idx < reveal);
    });

    if (playAudio && SOUND && st.sfx && !waitingPredict) {
      SOUND.play(st.sfx, st.pitch);
    }
    updateNextStationBar();
  }

  $('btnPlay').addEventListener('click', togglePlay);
  $('btnPrev').addEventListener('click', function () {
    stopPlay();
    if (state.stepIdx > 0) { state.stepIdx--; renderStep(true); }
  });
  $('btnNext').addEventListener('click', function () {
    stopPlay();
    if (state.stepIdx < state.steps.length - 1) { state.stepIdx++; renderStep(true); }
  });
  $('btnReset').addEventListener('click', function () {
    stopPlay();
    state.stepIdx = 0;
    state.prevVars = {};
    state.predictAnswered = {};
    renderStep(false);
  });
  $('btnRand').addEventListener('click', function () {
    loadAlgo(state.algoId, true);
  });
  $('stepRange').addEventListener('input', function (e) {
    stopPlay();
    state.stepIdx = Number(e.target.value) || 0;
    renderStep(true);
  });
  $('speedRange').addEventListener('input', function () {
    if (state.timer) { stopPlay(); togglePlay(); }
  });

  /* ---------------- Command Palette (Ctrl+K or /) ---------------- */
  var cmdItems = [];

  function openCmd() {
    $('cmdModal').hidden = false;
    $('cmdInput').value = '';
    state.cmdIdx = 0;
    renderCmdList();
    setTimeout(function () { $('cmdInput').focus(); }, 20);
  }

  function closeCmd() {
    $('cmdModal').hidden = true;
  }

  function renderCmdList() {
    var q = ($('cmdInput').value || '').trim().toLowerCase();
    var all = [];
    DATA.ALGOS.forEach(function (a) {
      all.push({ title: a.name, sub: a.ref + ' · ' + a.time, type: 'algo', id: a.id });
    });
    [
      { title: 'مختبر معدلات النمو والمنحنيات و10x', sub: 'View · L1-S038..S049', type: 'view', id: 'growth' },
      { title: 'جدول العلاقات التكرارية والمجاميع المغلقة', sub: 'View · #3857', type: 'view', id: 'recurrences' },
      { title: 'الأخطاء المطبعية في السلايدات والسبورة (7)', sub: 'View · Corrections', type: 'view', id: 'typos' },
      { title: 'اختبار الفخاخ السريع (10 أسئلة)', sub: 'View · Quiz', type: 'view', id: 'quiz' }
    ].forEach(function (v) { all.push(v); });
    DATA.TYPOS.forEach(function (t) {
      all.push({ title: 'تصحيح خطأ: ' + t.source, sub: t.shown, type: 'view', id: 'typos' });
    });

    cmdItems = all.filter(function (it) {
      if (!q) return true;
      return (it.title + ' ' + it.sub + ' ' + it.id).toLowerCase().indexOf(q) >= 0;
    }).slice(0, 14);

    if (state.cmdIdx >= cmdItems.length) state.cmdIdx = 0;
    $('cmdList').innerHTML = cmdItems.map(function (it, i) {
      return '<button type="button" class="cmd-item' + (i === state.cmdIdx ? ' selected' : '') + '" data-ci="' + i + '">' +
        '<span>' + esc(it.title) + '</span><small class="ltr" style="color:var(--ink-m);font-family:var(--fm);">' + esc(it.sub) + '</small></button>';
    }).join('') || '<div style="padding:12px;color:var(--ink-m);font-size:0.84rem;">لا توجد نتائج.</div>';

    $('cmdList').querySelectorAll('.cmd-item').forEach(function (b) {
      b.addEventListener('click', function () { runCmd(Number(b.dataset.ci)); });
    });
  }

  function runCmd(idx) {
    var item = cmdItems[idx];
    if (!item) return;
    closeCmd();
    if (item.type === 'algo') {
      switchView('viz');
      loadAlgo(item.id, false);
    } else {
      switchView(item.id);
    }
  }

  $('cmdBtn').addEventListener('click', openCmd);
  $('cmdClose').addEventListener('click', closeCmd);
  $('cmdModal').addEventListener('click', function (e) { if (e.target === $('cmdModal')) closeCmd(); });
  $('cmdInput').addEventListener('input', function () { state.cmdIdx = 0; renderCmdList(); });
  $('cmdInput').addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); state.cmdIdx = (state.cmdIdx + 1) % Math.max(1, cmdItems.length); renderCmdList(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); state.cmdIdx = (state.cmdIdx - 1 + Math.max(1, cmdItems.length)) % Math.max(1, cmdItems.length); renderCmdList(); }
    else if (e.key === 'Enter') { e.preventDefault(); runCmd(state.cmdIdx); }
    else if (e.key === 'Escape') { closeCmd(); }
  });

  /* ---------------- Global Keyboard Shortcuts ---------------- */
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if ($('cmdModal').hidden) openCmd(); else closeCmd();
      return;
    }
    if (e.key === 'Escape') {
      closeCmd();
      $('aboutModal').hidden = true;
      closeDrawer();
      return;
    }
    var tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

    if (e.key === '/') { e.preventDefault(); openCmd(); return; }
    if (e.key === 'f' || e.key === 'F') { e.preventDefault(); toggleFocus(); return; }
    if (state.view !== 'viz') return;

    if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); stopPlay(); if (state.stepIdx < state.steps.length - 1) { state.stepIdx++; renderStep(true); } }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); stopPlay(); if (state.stepIdx > 0) { state.stepIdx--; renderStep(true); } }
    else if (e.key === 'r' || e.key === 'R') { stopPlay(); state.stepIdx = 0; state.prevVars = {}; renderStep(false); }
  });

  /* ---------------- View 2: Growth Interactive SVG Chart & Crossovers ---------------- */
  function fact(k) {
    if (k > 18) return Infinity;
    var r = 1;
    for (var i = 2; i <= k; i++) r *= i;
    return r;
  }

  function fmtVal(v) {
    if (!isFinite(v) || v > 1e15) return 'Huge (>10^15)';
    if (v >= 1e9) return (v / 1e9).toFixed(2) + 'B';
    if (v >= 1e6) return (v / 1e6).toFixed(2) + 'M';
    return Math.round(v).toLocaleString('en-US');
  }

  function renderGrowthChart(curN) {
    var W = 680, H = 220, padL = 46, padR = 92, padT = 16, padB = 28;
    var curves = [
      { label: 'O(log n)', color: '#38bdf8', fn: function (x) { return Math.log2(Math.max(1, x)); } },
      { label: 'O(n)', color: '#10b981', fn: function (x) { return x; } },
      { label: 'O(n log n)', color: '#14b8a6', fn: function (x) { return x * Math.log2(Math.max(1, x)); } },
      { label: 'O(n^2)', color: '#f59e0b', fn: function (x) { return x * x; } },
      { label: 'O(n^3)', color: '#fb923c', fn: function (x) { return x * x * x; } },
      { label: 'O(2^n)', color: '#f43f5e', fn: function (x) { return Math.pow(2, x); } }
    ];
    var maxLog = Math.log10(Math.pow(2, 30) + 1); // ~9.03
    var sx = function (n) { return padL + ((n - 1) / 29) * (W - padL - padR); };
    var sy = function (val) {
      var lv = Math.log10(Math.max(1, val) + 1);
      return H - padB - Math.min(1, lv / maxLog) * (H - padT - padB);
    };

    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:740px;height:auto;display:block;margin:0 auto;">';
    // Gridlines
    [0, 2, 4, 6, 8].forEach(function (p) {
      var y = H - padB - (p / maxLog) * (H - padT - padB);
      svg += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="var(--line)" stroke-dasharray="3,4" stroke-width="1"/>';
      svg += '<text x="' + (padL - 6) + '" y="' + (y + 3).toFixed(1) + '" text-anchor="end" fill="var(--ink-m)" font-size="9" font-family="JetBrains Mono">10^' + p + '</text>';
    });
    svg += '<line x1="' + padL + '" y1="' + (H - padB) + '" x2="' + (W - padR) + '" y2="' + (H - padB) + '" stroke="var(--line)" stroke-width="1.5"/>';
    svg += '<line x1="' + padL + '" y1="' + padT + '" x2="' + padL + '" y2="' + (H - padB) + '" stroke="var(--line)" stroke-width="1.5"/>';

    // Current n crosshair
    var cx = sx(curN);
    svg += '<line x1="' + cx.toFixed(1) + '" y1="' + padT + '" x2="' + cx.toFixed(1) + '" y2="' + (H - padB) + '" stroke="var(--acc)" stroke-width="1.6" stroke-dasharray="4,3"/>';
    svg += '<text x="' + cx.toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" fill="var(--acc)" font-size="10.5" font-weight="800" font-family="JetBrains Mono">n=' + curN + '</text>';

    curves.forEach(function (c) {
      var d = '';
      for (var n = 1; n <= 30; n++) {
        d += (n === 1 ? 'M' : 'L') + sx(n).toFixed(1) + ',' + sy(c.fn(n)).toFixed(1);
      }
      svg += '<path d="' + d + '" fill="none" stroke="' + c.color + '" stroke-width="2.2"/>';
      var py = sy(c.fn(curN));
      svg += '<circle cx="' + cx.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="4" fill="' + c.color + '" stroke="var(--sf)" stroke-width="1.5"/>';
      var endY = sy(c.fn(30));
      svg += '<text x="' + (W - padR + 6) + '" y="' + (endY + 3).toFixed(1) + '" fill="' + c.color + '" font-size="10" font-weight="700" font-family="JetBrains Mono">' + c.label + '</text>';
    });
    svg += '</svg>';
    $('growthChartWrap').innerHTML = svg;
  }

  function renderCrossoverCharts() {
    function makePlot(title, maxX, crossX, crossY, fnA, fnB, lblA, lblB) {
      var W = 250, H = 135, padL = 28, padR = 14, padT = 20, padB = 22;
      var maxY = Math.max(fnA(maxX), fnB(maxX));
      var sx = function (x) { return padL + (x / maxX) * (W - padL - padR); };
      var sy = function (y) { return H - padB - (y / maxY) * (H - padT - padB); };
      var pA = '', pB = '';
      for (var i = 0; i <= 25; i++) {
        var x = (i / 25) * maxX;
        pA += (i === 0 ? 'M' : 'L') + sx(x).toFixed(1) + ',' + sy(fnA(x)).toFixed(1);
        pB += (i === 0 ? 'M' : 'L') + sx(x).toFixed(1) + ',' + sy(fnB(x)).toFixed(1);
      }
      var cx = sx(crossX), cy = sy(crossY);
      return '<div class="crossover-card"><svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;display:block;">' +
        '<text x="' + (W / 2) + '" y="12" text-anchor="middle" fill="var(--ink)" font-size="10" font-weight="800" font-family="JetBrains Mono">' + title + '</text>' +
        '<line x1="' + padL + '" y1="' + (H - padB) + '" x2="' + (W - padR) + '" y2="' + (H - padB) + '" stroke="var(--line)"/>' +
        '<line x1="' + padL + '" y1="' + padT + '" x2="' + padL + '" y2="' + (H - padB) + '" stroke="var(--line)"/>' +
        '<line x1="' + cx.toFixed(1) + '" y1="' + padT + '" x2="' + cx.toFixed(1) + '" y2="' + (H - padB) + '" stroke="var(--ok)" stroke-dasharray="3,3"/>' +
        '<path d="' + pA + '" fill="none" stroke="var(--acc)" stroke-width="2.2"/>' +
        '<path d="' + pB + '" fill="none" stroke="var(--bad)" stroke-width="2.2"/>' +
        '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="4.5" fill="var(--ok)" stroke="var(--sf)" stroke-width="1.5"/>' +
        '<text x="' + (cx + 4).toFixed(1) + '" y="' + (cy - 6).toFixed(1) + '" fill="var(--ok)" font-size="9.5" font-weight="800" font-family="JetBrains Mono">n=' + crossX + '</text>' +
        '<text x="' + (W - padR) + '" y="' + (H - 5) + '" text-anchor="end" fill="var(--ink-m)" font-size="8.5" font-family="JetBrains Mono">' + lblA + ' vs ' + lblB + '</text>' +
        '</svg></div>';
    }
    $('crossoverChartsWrap').innerHTML =
      makePlot('L1-S034: 100n^2 vs 5n^3', 28, 20, 40000, function (n) { return 100 * n * n; }, function (n) { return 5 * n * n * n; }, '100n^2', '5n^3') +
      makePlot('L1-S035: 3N vs 0.05N^2', 85, 60, 180, function (n) { return 3 * n; }, function (n) { return 0.05 * n * n; }, '3N', '0.05N^2');
  }

  function renderGrowth() {
    var n = Number($('growthRange').value) || 12;
    $('growthNVal').textContent = String(n);
    renderGrowthChart(n);
    var classes = [
      { label: 'O(1)', fn: function () { return 1; }, dbl: 'يبقى ثابتاً (1x)' },
      { label: 'O(log2 n)', fn: function (x) { return Math.log2(Math.max(1, x)); }, dbl: '+1 خطوة فقط' },
      { label: 'O(n)', fn: function (x) { return x; }, dbl: 'يتضاعف 2x' },
      { label: 'O(n log2 n)', fn: function (x) { return x * Math.log2(Math.max(1, x)); }, dbl: 'أكثر قليلاً من 2x' },
      { label: 'O(n^2)', fn: function (x) { return x * x; }, dbl: 'يتضاعف 4x' },
      { label: 'O(n^3)', fn: function (x) { return x * x * x; }, dbl: 'يتضاعف 8x' },
      { label: 'O(2^n)', fn: function (x) { return Math.pow(2, x); }, dbl: 'يتربّع (2^n * 2^n)' },
      { label: 'O(n!)', fn: fact, dbl: 'انفجار كارثي' }
    ];
    var h = '<thead><tr><th>الرتبة</th><th>القيمة عند n=' + n + '</th><th>المقياس النسبي (Log)</th><th>أثر مضاعفة n -&gt; 2n</th></tr></thead><tbody>';
    classes.forEach(function (c) {
      var val = c.fn(n);
      var pct = isFinite(val) ? Math.min(100, Math.max(4, Math.log10(Math.max(1, val)) * 9)) : 100;
      var col = pct > 75 ? 'var(--bad)' : (pct > 45 ? 'var(--amb)' : 'var(--acc)');
      h += '<tr><td class="ltr"><strong>' + c.label + '</strong></td><td class="ltr">' + fmtVal(val) + '</td>' +
        '<td style="width:32%;"><div class="meter" style="width:' + pct.toFixed(0) + '%;background:' + col + ';"></div></td>' +
        '<td>' + esc(c.dbl) + '</td></tr>';
    });
    $('growthTable').innerHTML = h + '</tbody>';
  }

  function renderMachine() {
    var K = Number($('speedupRange').value) || 10;
    $('speedupVal').textContent = K + 'x';
    var rows = [
      ['O(n)', K + ' * N'],
      ['O(n^2)', 'sqrt(' + K + ') * N = ' + Math.sqrt(K).toFixed(2) + ' * N'],
      ['O(n^3)', 'cbrt(' + K + ') * N = ' + Math.cbrt(K).toFixed(2) + ' * N'],
      ['O(2^n)', 'N + log2(' + K + ') = N + ' + Math.log2(K).toFixed(2)]
    ];
    var h = '<thead><tr><th>التعقيد</th><th>أكبر حجم مدخل جديد</th></tr></thead><tbody>';
    rows.forEach(function (r, i) {
      h += '<tr class="' + (i === 3 ? 'row-bad' : (i === 0 ? 'row-ok' : '')) + '"><td class="ltr"><strong>' + r[0] + '</strong></td><td class="ltr">' + esc(r[1]) + '</td></tr>';
    });
    $('machineTable').innerHTML = h + '</tbody>';
  }

  $('growthRange').addEventListener('input', renderGrowth);
  $('btnDoubleN').addEventListener('click', function () {
    var cur = Number($('growthRange').value) || 12;
    $('growthRange').value = String(Math.min(30, cur * 2));
    renderGrowth();
  });
  $('speedupRange').addEventListener('input', renderMachine);

  /* ---------------- View 4: Typos ---------------- */
  function renderTypos() {
    var h = '<thead><tr><th>الموضع</th><th>ما طُبع / كُتب خطأً</th><th>التصحيح الموثّق</th><th>المصدر</th></tr></thead><tbody>';
    DATA.TYPOS.forEach(function (t) {
      h += '<tr><td><strong>' + esc(t.source) + '</strong></td>' +
        '<td class="ltr" style="color:var(--bad);">' + esc(t.shown) + '</td>' +
        '<td>' + esc(t.fix) + '</td>' +
        '<td><a class="src-link" href="' + safeUrl(t.url) + '" target="_blank" rel="noopener noreferrer">رابط</a></td></tr>';
    });
    $('typosTable').innerHTML = h + '</tbody>';
  }

  /* ---------------- View 5: Quick Trap Quiz ---------------- */
  function renderQuiz() {
    var body = $('quizBody');
    var h = '';
    var score = 0;
    DATA.QUIZ.forEach(function (q, qi) {
      var picked = state.quizAnswers[qi];
      var answered = picked !== undefined;
      if (answered && picked === q.ans) score++;
      h += '<div class="quiz-card">' +
        '<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
        '<strong>س' + (qi + 1) + ': ' + esc(q.q) + '</strong>' +
        '<span class="badge ltr">' + esc(q.ref) + '</span></div>' +
        '<div class="quiz-opts">';
      q.options.forEach(function (opt, oi) {
        var cls = 'quiz-opt';
        if (answered) {
          if (oi === q.ans) cls += ' correct';
          else if (oi === picked && picked !== q.ans) cls += ' wrong';
        }
        h += '<button type="button" class="' + cls + '" data-q="' + qi + '" data-o="' + oi + '"' + (answered ? ' disabled' : '') + '>' + esc(opt) + '</button>';
      });
      h += '</div>';
      if (answered) {
        h += '<div class="quiz-why"><strong>' + (picked === q.ans ? 'إجابة صحيحة: ' : 'إجابة غير صحيحة: ') + '</strong>' + esc(q.why) + '</div>';
      }
      h += '</div>';
    });
    body.innerHTML = h;
    $('quizScore').textContent = 'النتيجة: ' + score + ' / ' + DATA.QUIZ.length;
    body.querySelectorAll('.quiz-opt').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var qi = Number(btn.dataset.q);
        var oi = Number(btn.dataset.o);
        if (state.quizAnswers[qi] === undefined) {
          state.quizAnswers[qi] = oi;
          if (SOUND) SOUND.play(oi === DATA.QUIZ[qi].ans ? 'hit' : 'miss', 0.7);
          renderQuiz();
        }
      });
    });
  }

  $('btnResetQuiz').addEventListener('click', function () {
    state.quizAnswers = {};
    renderQuiz();
  });

  /* ---------------- About Modal & Printable Cheat Sheet ---------------- */
  function renderAboutSources() {
    $('sourcesList').innerHTML = (DATA.SOURCES || []).map(function (s) {
      return '<a class="source-item" href="' + safeUrl(s.url) + '" target="_blank" rel="noopener noreferrer"><strong>' + esc(s.label) + '</strong><small class="ltr">' + esc(s.file) + '</small></a>';
    }).join('');
  }

  function buildPrintSheet() {
    var typosRows = DATA.TYPOS.map(function (t) {
      return '<tr><td><strong>' + esc(t.source) + '</strong></td><td class="ltr">' + esc(t.shown) + '</td><td>' + esc(t.fix) + '</td></tr>';
    }).join('');
    var algosRows = DATA.ALGOS.map(function (a) {
      return '<tr><td>' + esc(a.short) + '</td><td class="ltr">' + esc(a.ref) + '</td><td class="ltr">' + esc(a.time) + '</td><td class="ltr">' + esc(a.space) + '</td></tr>';
    }).join('');

    $('printSheet').innerHTML =
      '<div class="ps-header"><div><h1>ورقة المراجعة السريعة — الخوارزميات والتحليل (د. هبة المروعي)</h1>' +
      '<div>اختبار النظري · 20 ديسمبر 2026 · النطاق: Ch2–Ch4 (حتى Brute Force &amp; Exhaustive Search)</div></div>' +
      '<div style="text-align:end;font-size:8.5pt;"><strong>AlgoVision</strong><br>م. محمد اللعساني × عبدالرحمن المخلافي</div></div>' +

      '<div class="ps-grid">' +
      '<div class="ps-box"><h2>نقاط التقاطع وجهاز أسرع 10x (L1)</h2>' +
      '<table class="ps-tbl"><thead><tr><th>المقارنة / التعقيد</th><th>النتيجة الحاسمة</th></tr></thead><tbody>' +
      '<tr><td class="ltr">100n^2 vs 5n^3</td><td class="ltr">n = 20 (40,000) · 100n^2 wins</td></tr>' +
      '<tr><td class="ltr">3N vs 0.05N^2</td><td class="ltr">N = 60 (180) · 3N wins</td></tr>' +
      '<tr><td class="ltr">Sum(A, N) L1-S017</td><td class="ltr">f(N) = 5N + 3 -> Theta(N)</td></tr>' +
      '<tr><td class="ltr">10x Machine: n / n^2 / 2^n</td><td class="ltr">10N / 3.16N / N + 3.32</td></tr>' +
      '</tbody></table></div>' +

      '<div class="ps-box"><h2>العلاقات التكرارية والمجاميع (#3857 + L2-S004)</h2>' +
      '<table class="ps-tbl"><thead><tr><th>العلاقة / المجموع</th><th>الحل / الرتبة</th></tr></thead><tbody>' +
      '<tr><td class="ltr">T(n) = T(n-1) + 1</td><td class="ltr">O(n) · Factorial (#3790)</td></tr>' +
      '<tr><td class="ltr">M(n) = 2M(n-1) + 1, M(1)=1</td><td class="ltr">2^n - 1 -> Theta(2^n) · Hanoi</td></tr>' +
      '<tr><td class="ltr">T(n) = T(n-1) + T(n-2) + c</td><td class="ltr">O(2^n) · Fib Rec vs O(n) Iter</td></tr>' +
      '<tr><td class="ltr">Sum_{i=1..n} i / Sum_{k=0..n-1} 2^k</td><td class="ltr">n(n+1)/2  |  2^n - 1</td></tr>' +
      '</tbody></table></div></div>' +

      '<div class="ps-box" style="margin-bottom:10px;"><h2>البحث الشامل وأمثلة السلايدات الحرفية (L3)</h2>' +
      '<table class="ps-tbl"><thead><tr><th>المسألة / المثال</th><th>التعقيد</th><th>الحل الدقيق المعتمد</th></tr></thead><tbody>' +
      '<tr><td>Selection Sort [7,5,4,2]</td><td class="ltr">Theta(n^2), Theta(1)</td><td>[2,5,4,7] -> [2,4,5,7] (6 مقارنات، غير مستقر)</td></tr>' +
      '<tr><td>String Match (NOT / 001011 / happy)</td><td class="ltr">O(nm)</td><td>NOT عند 7 (#3862) · 001011 عند 15 · happy عند 31</td></tr>' +
      '<tr><td>Polynomial 5x^3+4x^2+x+3 @ x=5</td><td class="ltr">O(n^2) / O(n)</td><td>733 · الساذجة 10 ضربات · المحسّنة 6 (2n) · هورنر 3 (n)</td></tr>' +
      '<tr><td>TSP (4 مدن a,b,c,d)</td><td class="ltr">Theta((n-1)!)</td><td>6 جولات · الأمثل a->b->c->d->a = 17</td></tr>' +
      '<tr><td>0/1 Knapsack (W = 16)</td><td class="ltr">Theta(2^n)</td><td>16 مجموعة · الأمثل {2, 3} بوزن 15 وقيمة $80</td></tr>' +
      '<tr><td>Assignment (4x4)</td><td class="ltr">Theta(n!)</td><td>24 تبديل · الأمثل (2,1,3,4) = 13 · Hungarian O(n^3)</td></tr>' +
      '</tbody></table></div>' +

      '<div class="ps-box" style="margin-bottom:10px;"><h2>تصحيح الأخطاء المطبعية السبعة في السلايدات والسبورة</h2>' +
      '<table class="ps-tbl"><thead><tr><th>الموضع</th><th>الخطأ المطبوع</th><th>التصحيح</th></tr></thead><tbody>' + typosRows + '</tbody></table></div>' +

      '<div class="ps-box"><h2>ملخص الـ 20 موضوعاً الداخلة بالاختبار</h2>' +
      '<table class="ps-tbl"><thead><tr><th>الموضوع</th><th>المرجع</th><th>الوقت</th><th>المساحة</th></tr></thead><tbody>' + algosRows + '</tbody></table></div>' +

      '<div class="ps-foot">فكرة وتصميم AlgoVision الأصلي: المهندس محمد اللعساني · التطوير ونسخة الاختبار: عبدالرحمن المخلافي</div>';
  }

  function triggerPrint() {
    buildPrintSheet();
    window.print();
  }

  $('printBtn').addEventListener('click', triggerPrint);
  $('btnPrintFromAbout').addEventListener('click', function () {
    $('aboutModal').hidden = true;
    triggerPrint();
  });

  $('aboutBtn').addEventListener('click', function () { $('aboutModal').hidden = false; });
  $('aboutClose').addEventListener('click', function () { $('aboutModal').hidden = true; });
  $('aboutModal').addEventListener('click', function (e) { if (e.target === $('aboutModal')) $('aboutModal').hidden = true; });

  $('btnResetProgress').addEventListener('click', function () {
    state.mastered = {};
    state.streak = 0;
    saveMastered(state.mastered);
    updateReadinessUI();
    syncPredictBtn();
    renderCatalog();
    showToast('تم تصفير سجل الإتقان');
  });

  /* ---------------- Boot ---------------- */
  var initParams = parseInitialHash();
  var savedTheme = 'dark';
  try { savedTheme = localStorage.getItem('algovision_theme') || 'dark'; } catch (_) {}
  applyTheme(initParams.theme && THEME_META[initParams.theme] ? initParams.theme : savedTheme, false);
  syncSoundBtn();
  syncPredictBtn();
  renderAboutSources();
  renderCrossoverCharts();
  renderGrowth();
  renderMachine();
  renderTypos();
  renderQuiz();

  if (initParams.demo === 'unstable') state.opts.selStableDemo = true;
  if (initParams.view && ['viz', 'growth', 'recurrences', 'typos', 'quiz'].indexOf(initParams.view) >= 0) {
    loadAlgo('sel', false);
    switchView(initParams.view);
  } else if (initParams.algo && ENGINES[initParams.algo]) {
    loadAlgo(initParams.algo, false);
  } else {
    loadAlgo('sel', false);
  }
})();
