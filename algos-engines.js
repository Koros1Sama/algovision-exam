/* ==============================================================================
   AlgoVision — Step Engines for All 20 Exam Visualizers
   Dr. Heba Al-Marwai Theory Exam (2026-12-20)
   Original AlgoVision: Eng. Mohammed Al-La'sani
   Exam Edition & Refinements: Abdulrahman Al-Mikhlafi
   Pure JS · Zero Dependencies · XSS-safe esc() · Zero Emojis · Western Digits
   ============================================================================== */
(function () {
  'use strict';

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function randInt(lo, hi) {
    return lo + Math.floor(Math.random() * (hi - lo + 1));
  }

  function randArr(len, lo, hi) {
    var out = [];
    for (var i = 0; i < len; i++) out.push(randInt(lo, hi));
    return out;
  }

  function barsHtml(arr, classes, labels) {
    var maxVal = 1;
    for (var k = 0; k < arr.length; k++) {
      var v = typeof arr[k] === 'object' ? arr[k].v : arr[k];
      if (v > maxVal) maxVal = v;
    }
    var h = '<div class="bars">';
    for (var i = 0; i < arr.length; i++) {
      var val = typeof arr[i] === 'object' ? arr[i].v : arr[i];
      var lbl = typeof arr[i] === 'object' ? arr[i].l : String(val);
      var pct = Math.max(24, Math.round((val / maxVal) * 168));
      var cls = (classes && classes[i]) ? ' ' + classes[i] : '';
      var sub = (labels && labels[i] !== undefined) ? labels[i] : '[' + i + ']';
      var key = typeof arr[i] === 'object' && arr[i].k ? arr[i].k : (lbl + '_' + i);
      h += '<div class="bar' + cls + '" data-key="' + esc(key) + '" style="height:' + pct + 'px"><b>' + esc(lbl) + '</b><small>' + esc(sub) + '</small></div>';
    }
    h += '</div>';
    return h;
  }

  function cellsHtml(items, opts) {
    opts = opts || {};
    var idxRow = '';
    var valRow = '';
    for (var i = 0; i < items.length; i++) {
      var cls = (opts.cls && opts.cls[i]) ? ' ' + opts.cls[i] : '';
      var idx = opts.startIdx !== undefined ? opts.startIdx + i : i;
      idxRow += '<div class="cell idx">' + idx + '</div>';
      valRow += '<div class="cell' + cls + '">' + esc(items[i]) + '</div>';
    }
    return '<div class="ltr"><div class="row">' + idxRow + '</div><div class="row">' + valRow + '</div></div>';
  }

  function perms(arr) {
    if (arr.length <= 1) return [arr.slice()];
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var rest = arr.slice(0, i).concat(arr.slice(i + 1));
      var sub = perms(rest);
      for (var j = 0; j < sub.length; j++) out.push([arr[i]].concat(sub[j]));
    }
    return out;
  }

  /* ==========================================================================
     1. seq — Sequential Search (L1-S014)
     ========================================================================== */
  function engineSeq(opts) {
    var A = (opts && opts.rand) ? randArr(6, 10, 95) : [34, 12, 78, 45, 91, 23];
    var K = (opts && opts.rand) ? A[randInt(0, A.length - 1)] : 45;
    if (opts && opts.rand && Math.random() < 0.25) K = 99;
    var steps = [];
    steps.push({
      l: 1,
      t: 'نبحث عن المفتاح <span class="step-code">K = ' + K + '</span> داخل مصفوفة طولها n = ' + A.length + '. نبدأ المؤشر i = 0.',
      h: cellsHtml(A, { cls: {} }) + '<div class="why-line ltr">Target K = ' + K + ' · Comparisons = 0</div>',
      vars: [['K', K], ['i', 0], ['n', A.length], ['cmp', 0]],
      sfx: 'compare'
    });
    var comps = 0;
    for (var i = 0; i < A.length; i++) {
      comps++;
      var eq = A[i] === K;
      var cls = {};
      for (var p = 0; p < i; p++) cls[p] = 'bad';
      cls[i] = eq ? 'ok' : 'cur';
      steps.push({
        l: 2,
        t: 'مقارنة رقم ' + comps + ': هل <span class="step-code">A[' + i + '] = ' + A[i] + '</span> يساوي ' + K + '؟ ' + (eq ? 'نعم! تطابق.' : 'لا، نتقدّم للخانة التالية.'),
        h: cellsHtml(A, { cls: cls }) + '<div class="why-line ltr">i = ' + i + ' · K = ' + K + ' · Comparisons = ' + comps + '</div>',
        vars: [['K', K], ['i', i], ['A[i]', A[i]], ['cmp', comps]],
        sfx: eq ? 'hit' : 'compare',
        pitch: i / A.length,
        ask: (i === 0 || eq) ? {
          prompt: 'عند i = ' + i + ': هل A[' + i + '] (' + A[i] + ') يطابق المفتاح K = ' + K + '؟',
          options: ['نعم، نتوقف ونرجع الفهرس ' + i, 'لا، نستمر إلى i = ' + (i + 1)],
          ans: eq ? 0 : 1,
          why: eq ? 'تطابقت القيمة مع K فيتوقف البحث فوراً ويرجع ' + i + '.' : 'القيمة لا تساوي K فنزيد المؤشر i بواحد.'
        } : null
      });
      if (eq) {
        steps.push({
          l: 4,
          t: 'وجدنا المفتاح عند الفهرس <span class="step-code">' + i + '</span> بعد ' + comps + ' مقارنة. (أفضل حالة = 1، المتوسطة = (n+1)/2، الأسوأ = ' + A.length + ').',
          h: cellsHtml(A, { cls: cls }) + '<div class="badge ok">Return ' + i + ' · Comparisons: ' + comps + '</div>',
          vars: [['return', i], ['cmp', comps], ['status', 'FOUND']],
          sfx: 'done'
        });
        return steps;
      }
      steps.push({
        l: 3,
        t: 'زيادة المؤشر: <span class="step-code">i = ' + (i + 1) + '</span>.',
        h: cellsHtml(A, { cls: cls }) + '<div class="why-line ltr">Next index: ' + (i + 1) + ' · Comparisons = ' + comps + '</div>',
        vars: [['K', K], ['i', i + 1], ['cmp', comps]],
        sfx: 'miss'
      });
    }
    var failCls = {};
    for (var f = 0; f < A.length; f++) failCls[f] = 'bad';
    steps.push({
      l: 5,
      t: 'انتهت المصفوفة دون إيجاد K = ' + K + '. هذه أسوأ حالة: ' + comps + ' مقارنة = n.',
      h: cellsHtml(A, { cls: failCls }) + '<div class="badge bad">Return -1 · Worst Case: ' + comps + ' comparisons</div>',
      vars: [['return', -1], ['cmp', comps], ['status', 'WORST']],
      sfx: 'err'
    });
    return steps;
  }

  /* ==========================================================================
     2. sum — Exact Step Count f(N) = 5N + 3 (L1-S017)
     ========================================================================== */
  function engineSum() {
    var A = [4, 7, 2, 9];
    var N = A.length;
    var steps = [];
    var s = 0;
    var condN = 0, bodyN = 0, incN = 0, retDone = 0;

    function tbl(active, curSteps) {
      var rows = [
        ['1: s = 0 (once)', curSteps >= 1 ? '1 / 1' : '0 / 1', active === 0 ? 'row-amb' : ''],
        ['2: i = 0 (once)', curSteps >= 2 ? '1 / 1' : '0 / 1', active === 1 ? 'row-amb' : ''],
        ['3: i < N (per iter)', condN + ' / ' + N, active === 2 ? 'row-amb' : ''],
        ['5,6,7: A[i], +, = (3/iter)', (bodyN * 3) + ' / ' + (3 * N), active === 4 ? 'row-amb' : ''],
        ['4: i++ (per iter)', incN + ' / ' + N, active === 3 ? 'row-amb' : ''],
        ['8: return s (once)', retDone + ' / 1', active === 5 ? 'row-ok' : '']
      ];
      var t = '<table class="data-tbl ltr" style="max-width:460px;"><thead><tr><th>Step (L1-S017)</th><th>Count (N=' + N + ')</th></tr></thead><tbody>';
      for (var r = 0; r < rows.length; r++) {
        t += '<tr class="' + rows[r][2] + '"><td><code>' + esc(rows[r][0]) + '</code></td><td>' + esc(rows[r][1]) + '</td></tr>';
      }
      t += '<tr class="row-ok"><td><strong>Exact Slide Formula</strong></td><td><strong>5N + 3 = ' + (5 * N + 3) + '</strong></td></tr>';
      t += '</tbody></table>';
      t += '<div class="badge" style="margin-top:6px;">الخطوات المنفّذة حتى الآن: ' + curSteps + ' من ' + (5 * N + 3) + '</div>';
      return t;
    }

    steps.push({ l: 0, t: 'الخطوة 1 (مرة واحدة): تهيئة المجموع <span class="step-code">s = 0</span>.', h: cellsHtml(A) + tbl(0, 1), vars: [['N', N], ['s', 0], ['steps', '1/23']], sfx: 'compare' });
    steps.push({ l: 1, t: 'الخطوة 2 (مرة واحدة): تهيئة العدّاد <span class="step-code">i = 0</span>.', h: cellsHtml(A, { cls: { 0: 'cur' } }) + tbl(1, 2), vars: [['N', N], ['i', 0], ['s', 0], ['steps', '2/23']], sfx: 'compare' });
    var count = 2;
    for (var i = 0; i < N; i++) {
      condN++;
      count += 1;
      var cls = {};
      for (var p = 0; p < i; p++) cls[p] = 'ok';
      cls[i] = 'cur';
      steps.push({ l: 1, t: 'الخطوة 3: فحص الشرط <span class="step-code">' + i + ' &lt; ' + N + '</span> (صحيح).', h: cellsHtml(A, { cls: cls }) + tbl(2, count), vars: [['i', i], ['s', s], ['steps', count + '/23']], sfx: 'compare', pitch: count / 23 });
      s += A[i];
      bodyN++;
      count += 3;
      steps.push({ l: 2, t: 'الخطوات 5 و6 و7 (A[i], +, =): <span class="step-code">s = ' + (s - A[i]) + ' + ' + A[i] + ' = ' + s + '</span> (+3 عمليات).', h: cellsHtml(A, { cls: cls }) + tbl(4, count), vars: [['i', i], ['A[i]', A[i]], ['s', s], ['steps', count + '/23']], sfx: 'hit', pitch: count / 23 });
      incN++;
      count += 1;
      steps.push({ l: 1, t: 'الخطوة 4: زيادة العدّاد <span class="step-code">i++ -> ' + (i + 1) + '</span>.', h: cellsHtml(A, { cls: cls }) + tbl(3, count), vars: [['i', i + 1], ['s', s], ['steps', count + '/23']], sfx: 'compare', pitch: count / 23 });
    }
    retDone = 1;
    count += 1;
    var doneCls = {};
    for (var d = 0; d < N; d++) doneCls[d] = 'ok';
    steps.push({
      l: 3,
      t: 'الخطوة 8 (مرة واحدة): <span class="step-code">return ' + s + '</span>. الإجمالي الدقيق كما في L1-S017: f(' + N + ') = 5(' + N + ') + 3 = ' + (5 * N + 3) + ' -> Theta(N).',
      h: cellsHtml(A, { cls: doneCls }) + tbl(5, count),
      vars: [['return', s], ['formula', '5N+3'], ['steps', count + '/23']],
      sfx: 'done'
    });
    return steps;
  }

  /* ==========================================================================
     3. asym — Big-O / Big-Omega / Big-Theta (L1-S025..S030)
     ========================================================================== */
  function engineAsym(opts) {
    var mode = (opts && opts.asymCase) || 'theta';
    var cfg = {
      o: {
        title: 'Big-O (L1-S025): f(n) = 2n + 10 <= 3n  (c = 3, n0 = 10)',
        l: 0,
        maxN: 15,
        f: function (n) { return 2 * n + 10; },
        hi: function (n) { return 3 * n; },
        lo: null,
        n0: 10,
        note: 'مثال الشريحة L1-S025 حرفياً: 2n + 10 <= cn => n >= 10/(c-2). باختيار c = 3 نجد n0 = 10.'
      },
      omega: {
        title: 'Big-Omega (L1-S027): f(n) = 40 sin(n) + 4n^2 >= 3n^2  (c = 3, n0 = 7)',
        l: 1,
        maxN: 12,
        f: function (n) { return Math.round(40 * Math.sin(n) + 4 * n * n); },
        hi: null,
        lo: function (n) { return 3 * n * n; },
        n0: 7,
        note: 'تنبيه L1-S027: طُبعت ∈ O(N^2) خطأً والصواب ∈ Ω(N^2). نختار n0 = 7 لأن 7^2 = 49 >= 40 فتتحقق المتباينة لكل قيمة ممكنة لـ sin(n).'
      },
      theta: {
        title: 'Big-Theta (L1-S030): 3n^2 <= 40 sin(n) + 4n^2 <= 5n^2  (c2 = 3, c1 = 5, n0 = 7)',
        l: 2,
        maxN: 12,
        f: function (n) { return Math.round(40 * Math.sin(n) + 4 * n * n); },
        hi: function (n) { return 5 * n * n; },
        lo: function (n) { return 3 * n * n; },
        n0: 7,
        note: 'تنبيه L1-S030: عكست الشريحة c1 وc2. الصحيح: c2 = 3 (الحد الأدنى) وc1 = 5 (الحد الأعلى) عند n0 = 7.'
      }
    }[mode];
    var maxN = cfg.maxN;

    var maxY = 1;
    for (var m = 1; m <= maxN; m++) {
      maxY = Math.max(maxY, cfg.f(m), cfg.hi ? cfg.hi(m) : 0, cfg.lo ? cfg.lo(m) : 0);
    }

    function drawPlot(curN) {
      var W = 460, H = 220, padL = 44, padR = 16, padT = 18, padB = 30;
      var sx = function (n) { return padL + ((n - 1) / (maxN - 1)) * (W - padL - padR); };
      var sy = function (y) { return H - padB - (y / maxY) * (H - padT - padB); };
      var pathOf = function (fn) {
        var d = '';
        for (var k = 1; k <= maxN; k++) d += (k === 1 ? 'M' : 'L') + sx(k).toFixed(1) + ',' + sy(fn(k)).toFixed(1);
        return d;
      };
      var svg = '<svg class="svg-stage" viewBox="0 0 ' + W + ' ' + H + '">';
      svg += '<line x1="' + padL + '" y1="' + (H - padB) + '" x2="' + (W - padR) + '" y2="' + (H - padB) + '" stroke="var(--line)" stroke-width="1.5"/>';
      svg += '<line x1="' + padL + '" y1="' + padT + '" x2="' + padL + '" y2="' + (H - padB) + '" stroke="var(--line)" stroke-width="1.5"/>';
      var x0 = sx(cfg.n0);
      svg += '<line x1="' + x0.toFixed(1) + '" y1="' + padT + '" x2="' + x0.toFixed(1) + '" y2="' + (H - padB) + '" stroke="var(--ok)" stroke-dasharray="5,4" stroke-width="1.5"/>';
      svg += '<text x="' + (x0 + 4).toFixed(1) + '" y="' + (padT + 11) + '" fill="var(--ok)" font-size="11" font-family="JetBrains Mono">n0=' + cfg.n0 + '</text>';
      if (cfg.hi) svg += '<path d="' + pathOf(cfg.hi) + '" fill="none" stroke="var(--amb)" stroke-width="2" stroke-dasharray="6,3"/>';
      if (cfg.lo) svg += '<path d="' + pathOf(cfg.lo) + '" fill="none" stroke="var(--bad)" stroke-width="2" stroke-dasharray="6,3"/>';
      svg += '<path d="' + pathOf(cfg.f) + '" fill="none" stroke="var(--acc)" stroke-width="2.6"/>';
      svg += '<circle cx="' + sx(curN).toFixed(1) + '" cy="' + sy(cfg.f(curN)).toFixed(1) + '" r="5" fill="var(--acc)" stroke="var(--sf)" stroke-width="2"/>';
      svg += '<text x="' + (W / 2) + '" y="' + (H - 8) + '" text-anchor="middle" fill="var(--ink-m)" font-size="11">n = 1 .. ' + maxN + '</text>';
      svg += '</svg>';
      return svg;
    }

    var steps = [];
    for (var n = 1; n <= maxN; n++) {
      var fv = cfg.f(n);
      var hv = cfg.hi ? cfg.hi(n) : null;
      var lv = cfg.lo ? cfg.lo(n) : null;
      var okLo = lv === null || fv >= lv;
      var okHi = hv === null || fv <= hv;
      var both = okLo && okHi;
      var summary = 'f(' + n + ') = ' + fv;
      if (lv !== null) summary += ' | lower = ' + lv;
      if (hv !== null) summary += ' | upper = ' + hv;
      var extra = '';
      if (n === cfg.n0) extra = ' هذه نقطة الضمان الرسمية n0 = ' + cfg.n0 + '.';
      else if (mode !== 'o' && n === 6 && both) extra = ' (تحققت هنا مصادفة لأن sin(6) ≈ -0.28، لكن الضمان الرياضي العام يبدأ من n0 = 7 حيث n^2 >= 40).';
      var vList = [['n', n], ['f(n)', fv]];
      if (lv !== null) vList.push(['lower', lv]);
      if (hv !== null) vList.push(['upper', hv]);
      vList.push(['valid', both ? 'YES' : 'NO']);
      steps.push({
        l: cfg.l,
        t: 'عند <span class="step-code">n = ' + n + '</span>: ' + summary + ' — ' + (both ? 'المتباينة متحققة.' : 'غير متحققة بعد (قبل n0 = ' + cfg.n0 + ').') + extra,
        h: drawPlot(n) + '<div class="badge ' + (both ? 'ok' : 'bad') + ' ltr">' + esc(cfg.title) + '</div><div class="why-line">' + esc(cfg.note) + '</div>',
        vars: vList,
        sfx: n === cfg.n0 ? 'done' : (both ? 'hit' : 'miss'),
        pitch: n / maxN
      });
    }
    return steps;
  }

  /* ==========================================================================
     4. cross — Crossover Points (L1-S034..S035)
     ========================================================================== */
  function engineCross(opts) {
    var mode = (opts && opts.crossCase) || 'c1';
    var cfg = mode === 'c2'
      ? {
          nameA: '3N', nameB: '0.05N^2',
          fnA: function (n) { return 3 * n; },
          fnB: function (n) { return 0.05 * n * n; },
          ns: [10, 20, 40, 50, 60, 70, 80, 100],
          cross: 60,
          ref: 'L1-S035'
        }
      : {
          nameA: '100n^2', nameB: '5n^3',
          fnA: function (n) { return 100 * n * n; },
          fnB: function (n) { return 5 * n * n * n; },
          ns: [5, 10, 15, 18, 20, 22, 25, 30],
          cross: 20,
          ref: 'L1-S034'
        };

    var steps = [];
    for (var idx = 0; idx < cfg.ns.length; idx++) {
      var n = cfg.ns[idx];
      var tbl = '<table class="data-tbl ltr" style="max-width:480px;"><thead><tr><th>n</th><th>' + cfg.nameA + '</th><th>' + cfg.nameB + '</th><th>Winner</th></tr></thead><tbody>';
      for (var k = 0; k <= idx; k++) {
        var nk = cfg.ns[k];
        var a = Math.round(cfg.fnA(nk));
        var b = Math.round(cfg.fnB(nk));
        var win = a === b ? 'TIE (Crossover!)' : (a < b ? cfg.nameA : cfg.nameB);
        var cls = nk === cfg.cross ? 'row-ok' : (k === idx ? 'row-amb' : '');
        tbl += '<tr class="' + cls + '"><td>' + nk + '</td><td>' + a.toLocaleString('en-US') + '</td><td>' + b.toLocaleString('en-US') + '</td><td>' + win + '</td></tr>';
      }
      tbl += '</tbody></table>';
      var va = Math.round(cfg.fnA(n));
      var vb = Math.round(cfg.fnB(n));
      var msg = n === cfg.cross
        ? 'نقطة التقاطع (' + cfg.ref + ') عند <span class="step-code">n = ' + n + '</span>: كلا الدالتين يساوي ' + va.toLocaleString('en-US') + ' تماماً!'
        : (va < vb
          ? 'عند <span class="step-code">n = ' + n + '</span> (بعد التقاطع): تفوّقت الدالة الأقل رتبة ' + cfg.nameA + ' للأبد.'
          : 'عند <span class="step-code">n = ' + n + '</span> (قبل التقاطع): تبدو ' + cfg.nameB + ' أصغر مؤقتاً بسبب الثابت الأصغر فقط!');
      steps.push({
        l: mode === 'c2' ? 1 : 0,
        t: msg,
        h: tbl,
        vars: [['n', n], [cfg.nameA, va.toLocaleString('en-US')], [cfg.nameB, vb.toLocaleString('en-US')], ['status', n === cfg.cross ? 'CROSSOVER' : (va < vb ? cfg.nameA + ' wins' : cfg.nameB + ' leads')]],
        sfx: n === cfg.cross ? 'done' : 'compare',
        pitch: idx / cfg.ns.length
      });
    }
    return steps;
  }

  /* ==========================================================================
     5. loops — Loop Analysis Rules (L1-S041..S048)
     ========================================================================== */
  function engineLoops() {
    var steps = [];
    var cases = [
      { l: 0, title: 'حلقة ثابتة — Product Rule (L1-S042)', code: 'for (j = 0; j < 100; j++)', res: 'O(100) -> O(1)', note: 'مهما تغيّر حجم المدخل N، تدور الحلقة 100 مرة ثابتة فتُبسّط إلى O(1).', grid: 'const' },
      { l: 1, title: 'حلقة while تناقصية (L1-S043)', code: 'while (!done) { res *= n; n--; if (n<=1) done=true; }', res: 'N iterations -> O(N)', note: 'مثال الشريحة L1-S043 حرفياً: ينقص n بـ 1 في كل دورة حتى 1، فيكون التعقيد خطياً O(N).', grid: 'lin' },
      { l: 2, title: 'حلقتان مستقلتان (L1-S044)', code: 'for j=0..N-1: for k=N..1', res: 'N * N = O(N^2)', note: 'كل صفّ فيه N خلية، ولنا N صفوف => مصفوفة مربعة كاملة 4×4 = 16 خطوة.', grid: 'sq' },
      { l: 3, title: 'حلقتان تابعتان — غاوس (L1-S045)', code: 'for j=0..N-1: for k=0..j-1', res: 'N(N-1)/2 = O(N^2)', note: 'عدد الخطوات 0 + 1 + 2 + 3 = مثلث نصف المربع، ويبقى من الرتبة التربيعية O(N^2).', grid: 'tri' },
      { l: 4, title: 'تسلسل جمل — Sum Rule (L1-S046)', code: 'Nested O(N^2) + Single O(N) + printf O(1)', res: 'O(N^2) + O(N) + O(1) = O(N^2)', note: 'قاعدة الجمع: نأخذ الحد المسيطر الأكبر فقط وهو O(N^2).', grid: 'seq' },
      { l: 5, title: 'الجمل الشرطية if/else — Max Rule (L1-S048)', code: 'if (cond) O(N); else O(N^2);', res: 'max(O(N), O(N^2)) = O(N^2)', note: 'نحلل بأسوأ حالة بين الفرعين، فنختار الأكبر وهو O(N^2).', grid: 'cond' },
      { l: 6, title: 'نمط إضافي: حلقة القسمة على 2', code: 'while (k > 1) k = k / 2', res: 'floor(log2 N) = O(log N)', note: 'إذا كان N = 16: القيم 16 -> 8 -> 4 -> 2 -> 1 (4 خطوات فقط = log2(16)).', grid: 'log' }
    ];
    for (var i = 0; i < cases.length; i++) {
      var c = cases[i];
      var vis = '';
      if (c.grid === 'const') {
        vis = '<div class="row">';
        for (var a = 0; a < 10; a++) vis += '<div class="cell amb">10</div>';
        vis += '</div><div class="why-line">10 مجموعات × 10 دورات = 100 ثابتة مهما كان N</div>';
      } else if (c.grid === 'lin') {
        vis = cellsHtml([5, 4, 3, 2, 1], { cls: { 0: 'cur', 1: 'cur', 2: 'cur', 3: 'cur', 4: 'ok' } });
      } else if (c.grid === 'sq' || c.grid === 'tri') {
        vis = '<div class="mat-grid" style="grid-template-columns:repeat(4,40px);">';
        for (var r = 0; r < 4; r++) {
          for (var col = 0; col < 4; col++) {
            var on = c.grid === 'sq' || col < r;
            vis += '<div class="mat-cell' + (on ? ' acc' : '') + '">' + (on ? 'x' : '.') + '</div>';
          }
        }
        vis += '</div>';
      } else if (c.grid === 'seq') {
        vis = '<div class="poly-terms"><div class="poly-term active"><strong>O(N^2)</strong><small>Dominant</small></div><span class="poly-plus">+</span><div class="poly-term"><strong>O(N)</strong><small>Lower</small></div><span class="poly-plus">+</span><div class="poly-term"><strong>O(1)</strong><small>Const</small></div><span class="poly-plus">=</span><div class="poly-term done"><strong>O(N^2)</strong><small>Sum Rule</small></div></div>';
      } else if (c.grid === 'cond') {
        vis = '<div class="poly-terms"><div class="poly-term"><strong>if: O(N)</strong><small>Branch 1</small></div><span class="poly-plus">vs</span><div class="poly-term active"><strong>else: O(N^2)</strong><small>Worst Branch</small></div><span class="poly-plus">=&gt;</span><div class="poly-term done"><strong>O(N^2)</strong><small>max()</small></div></div>';
      } else {
        vis = cellsHtml([16, 8, 4, 2, 1], { cls: { 0: 'cur', 1: 'cur', 2: 'cur', 3: 'cur', 4: 'ok' } });
      }
      steps.push({
        l: c.l,
        t: '<strong>' + c.title + '</strong>: <span class="step-code">' + esc(c.code) + '</span> تعطي <span class="step-code">' + esc(c.res) + '</span>.',
        h: vis + '<div class="badge ok ltr">' + esc(c.res) + '</div><div class="why-line">' + esc(c.note) + '</div>',
        vars: [['rule', (i + 1) + '/' + cases.length], ['class', c.res.split('=').pop().trim()]],
        sfx: 'compare',
        pitch: i / cases.length
      });
    }
    return steps;
  }

  /* ==========================================================================
     6. max — MaxElement (L2-S005)
     ========================================================================== */
  function engineMax(opts) {
    var A = (opts && opts.rand) ? randArr(6, 12, 96) : [28, 74, 41, 93, 55, 62];
    var steps = [];
    var mx = A[0], mxIdx = 0, comps = 0;
    steps.push({
      l: 1,
      t: 'نفترض أن أول عنصر هو الأكبر: <span class="step-code">maxval = A[0] = ' + mx + '</span>.',
      h: barsHtml(A, { 0: 'min' }) + '<div class="why-line ltr">Comparisons = 0 / ' + (A.length - 1) + '</div>',
      vars: [['maxval', mx], ['idx', 0], ['cmp', '0/' + (A.length - 1)]],
      sfx: 'compare'
    });
    for (var i = 1; i < A.length; i++) {
      comps++;
      var cls = {};
      cls[mxIdx] = 'min';
      cls[i] = 'cur';
      var beat = A[i] > mx;
      steps.push({
        l: 3,
        t: 'مقارنة ' + comps + ': هل <span class="step-code">A[' + i + '] (' + A[i] + ') &gt; maxval (' + mx + ')</span>؟ ' + (beat ? 'نعم! نحدّث maxval.' : 'لا، يبقى كما هو.'),
        h: barsHtml(A, cls) + '<div class="why-line ltr">maxval = ' + mx + ' · Comparisons = ' + comps + ' / ' + (A.length - 1) + '</div>',
        vars: [['i', i], ['A[i]', A[i]], ['maxval', mx], ['cmp', comps + '/' + (A.length - 1)]],
        sfx: 'compare',
        pitch: A[i] / 100,
        ask: (i <= 3) ? {
          prompt: 'عند مقارنة A[' + i + '] = ' + A[i] + ' مع maxval = ' + mx + '، ماذا يحدث؟',
          options: ['نحدّث maxval إلى ' + A[i], 'يبقى maxval = ' + mx + ' دون تغيير'],
          ans: beat ? 0 : 1,
          why: beat ? A[i] + ' أكبر من ' + mx + ' فيصبح هو الأكبر الجديد.' : A[i] + ' ليس أكبر من ' + mx + ' فيبقى maxval كما هو.'
        } : null
      });
      if (beat) {
        mx = A[i];
        mxIdx = i;
        var cls2 = {};
        cls2[mxIdx] = 'min';
        steps.push({
          l: 4,
          t: 'تحديث: <span class="step-code">maxval = ' + mx + '</span> عند الفهرس ' + mxIdx + '.',
          h: barsHtml(A, cls2) + '<div class="why-line ltr">maxval = ' + mx + ' · Comparisons = ' + comps + ' / ' + (A.length - 1) + '</div>',
          vars: [['i', i], ['maxval', mx], ['maxIdx', mxIdx], ['cmp', comps + '/' + (A.length - 1)]],
          sfx: 'hit',
          pitch: mx / 100
        });
      }
    }
    var fcls = {};
    fcls[mxIdx] = 'ok';
    steps.push({
      l: 5,
      t: 'أكبر عنصر هو <span class="step-code">' + mx + '</span>. عدد المقارنات = ' + comps + ' = n - 1 دائماً (Theta(n)).',
      h: barsHtml(A, fcls) + '<div class="badge ok">Return ' + mx + ' · C(n) = n - 1 = ' + comps + '</div>',
      vars: [['return', mx], ['cmp', comps], ['order', 'Theta(n)']],
      sfx: 'done'
    });
    return steps;
  }

  /* ==========================================================================
     7. uniq — UniqueElements (L2-S006)
     ========================================================================== */
  function engineUniq(opts) {
    var A = (opts && opts.rand) ? randArr(5, 1, 9) : [14, 27, 9, 42, 18];
    var steps = [];
    var comps = 0;
    steps.push({
      l: 0,
      t: 'نفحص تفرّد عناصر المصفوفة بمقارنة كل زوج (i, j) حيث i &lt; j.',
      h: cellsHtml(A) + '<div class="why-line ltr">Worst case pairs = n(n-1)/2 = ' + (A.length * (A.length - 1) / 2) + '</div>',
      vars: [['n', A.length], ['maxPairs', A.length * (A.length - 1) / 2], ['cmp', 0]],
      sfx: 'compare'
    });
    for (var i = 0; i <= A.length - 2; i++) {
      for (var j = i + 1; j < A.length; j++) {
        comps++;
        var dup = A[i] === A[j];
        var cls = {};
        cls[i] = dup ? 'bad' : 'amb';
        cls[j] = dup ? 'bad' : 'cur';
        steps.push({
          l: 3,
          t: 'مقارنة ' + comps + ': <span class="step-code">A[' + i + '] (' + A[i] + ') == A[' + j + '] (' + A[j] + ')</span>؟ ' + (dup ? 'متطابقان! توقف فوري وإرجاع false.' : 'مختلفان.'),
          h: cellsHtml(A, { cls: cls }) + '<div class="why-line ltr">Comparisons = ' + comps + '</div>',
          vars: [['i', i], ['j', j], ['pair', A[i] + ' vs ' + A[j]], ['cmp', comps]],
          sfx: dup ? 'err' : 'compare',
          pitch: comps / 10,
          ask: (comps === 1 || dup) ? {
            prompt: 'مقارنة A[' + i + '] (' + A[i] + ') مع A[' + j + '] (' + A[j] + '): ما النتيجة؟',
            options: ['متطابقان -> إرجاع false فوراً', 'مختلفان -> نكمل الفحص'],
            ans: dup ? 0 : 1,
            why: dup ? 'وجود عنصرين متساويين يكفي لإثبات عدم التفرّد وإرجاع false فوراً.' : 'العنصران مختلفان فننتقل للزوج التالي.'
          } : null
        });
        if (dup) {
          steps.push({
            l: 3,
            t: 'إرجاع <span class="step-code">false</span> مبكراً بعد ' + comps + ' مقارنة. (أفضل حالة عندما يتطابق A[0] وA[1]: Ω(1)).',
            h: cellsHtml(A, { cls: cls }) + '<div class="badge bad">Return false · Duplicate found</div>',
            vars: [['return', 'false'], ['cmp', comps]],
            sfx: 'err'
          });
          return steps;
        }
      }
    }
    var okCls = {};
    for (var k = 0; k < A.length; k++) okCls[k] = 'ok';
    steps.push({
      l: 4,
      t: 'كل العناصر فريدة! هذه أسوأ حالة: <span class="step-code">' + comps + ' = n(n-1)/2</span> مقارنة ∈ Theta(n^2).',
      h: cellsHtml(A, { cls: okCls }) + '<div class="badge ok">Return true · Worst Case: ' + comps + ' comparisons</div>',
      vars: [['return', 'true'], ['cmp', comps], ['case', 'WORST']],
      sfx: 'done'
    });
    return steps;
  }

  /* ==========================================================================
     8. mat — Matrix Multiplication 2x2 (L2-S007)
     ========================================================================== */
  function engineMat() {
    var A = [[1, 2], [3, 4]];
    var B = [[5, 6], [7, 8]];
    var C = [[0, 0], [0, 0]];
    var steps = [];
    var mults = 0;

    var doneCells = {};

    function grid(M, title, mode, hiR, hiC, okAll) {
      var h = '<div style="text-align:center;"><div style="font-size:0.78rem;color:var(--ink-m);margin-bottom:4px;font-weight:700;">' + title + '</div>';
      h += '<div class="mat-grid" style="grid-template-columns:repeat(2,42px);">';
      for (var r = 0; r < 2; r++) {
        for (var c = 0; c < 2; c++) {
          var cls = '';
          if (okAll) cls = ' ok';
          else if (mode === 'A') {
            if (hiR === r && hiC === c) cls = ' cur';
            else if (hiR === r) cls = ' acc';
          } else if (mode === 'B') {
            if (hiR === r && hiC === c) cls = ' cur';
            else if (hiC === c) cls = ' acc';
          } else {
            if (hiR === r && hiC === c) cls = ' cur';
            else if (doneCells[r + ',' + c]) cls = ' ok';
          }
          h += '<div class="mat-cell' + cls + '">' + M[r][c] + '</div>';
        }
      }
      return h + '</div></div>';
    }

    function wrap(aR, aC, bR, bC, cR, cC, done) {
      return '<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:center;direction:ltr;">' +
        grid(A, 'A (row ' + (aR >= 0 ? aR : '-') + ')', 'A', aR, aC, false) + '<strong>×</strong>' +
        grid(B, 'B (col ' + (bC >= 0 ? bC : '-') + ')', 'B', bR, bC, false) + '<strong>=</strong>' +
        grid(C, 'C', 'C', cR, cC, done) + '</div>' +
        '<div class="why-line ltr">Multiplications so far: ' + mults + ' / 8 (n^3 for n = 2)</div>';
    }

    steps.push({ l: 0, t: 'ضرب مصفوفتين مربعتين 2×2: نتوقع <span class="step-code">n^3 = 8</span> عمليات ضرب. (تذكّر تصحيح L2-S007: الدليل الأوسط j وليس i).', h: wrap(-1, -1, -1, -1, -1, -1, false), vars: [['n', 2], ['mults', '0/8']], sfx: 'compare' });
    for (var i = 0; i < 2; i++) {
      for (var j = 0; j < 2; j++) {
        C[i][j] = 0;
        for (var k = 0; k < 2; k++) {
          mults++;
          var prod = A[i][k] * B[k][j];
          C[i][j] += prod;
          steps.push({
            l: 5,
            t: 'حساب <span class="step-code">C[' + i + ',' + j + '] += A[' + i + ',' + k + '] * B[' + k + ',' + j + '] = ' + A[i][k] + ' * ' + B[k][j] + ' = ' + prod + '</span> => المجموع ' + C[i][j] + '.',
            h: wrap(i, k, k, j, i, j, false),
            vars: [['i', i], ['j', j], ['k', k], ['C[i,j]', C[i][j]], ['mults', mults + '/8']],
            sfx: 'compare',
            pitch: mults / 8
          });
        }
        doneCells[i + ',' + j] = true;
      }
    }
    steps.push({ l: 6, t: 'اكتمل الضرب: 8 عمليات ضرب = 2^3. للعام n×n يكون التعقيد <span class="step-code">Theta(n^3)</span>.', h: wrap(-1, -1, -1, -1, -1, -1, true), vars: [['mults', '8/8'], ['order', 'Theta(n^3)']], sfx: 'done' });
    return steps;
  }

  /* ==========================================================================
     9. fact — Factorial & Call Stack (L2-S013..S015)
     ========================================================================== */
  function engineFact(opts) {
    var N = (opts && opts.factN) ? opts.factN : 4;
    var steps = [];
    var stack = [];
    var iterSeq = [];
    var prod = 1;
    for (var iv = N; iv >= 1; iv--) {
      prod *= iv;
      iterSeq.push({ i: iv, res: prod });
    }
    var stepNo = 0;

    function drawStk(note) {
      var itDone = Math.min(stepNo, N);
      var curRes = itDone === 0 ? 1 : iterSeq[itDone - 1].res;
      var curI = itDone === 0 ? N : iterSeq[itDone - 1].i;
      var h = '<div class="rv-wrap">';
      h += '<div class="rv-pane"><h4>العودية — Call Stack (O(n) space)</h4><div class="call-stk">';
      for (var s = 0; s < stack.length; s++) {
        var f = stack[s];
        var cls = f.done ? ' done' : (s === stack.length - 1 ? ' top' : '');
        h += '<div class="frame' + cls + '">' + esc(f.lbl) + '</div>';
      }
      h += '</div><div class="why-line ltr">Frames in memory: ' + stack.length + '</div></div>';
      h += '<div class="rv-pane"><h4>الحلقة التكرارية L2-S021 (O(1) space)</h4>';
      h += '<div class="row ltr" style="margin:14px 0 8px;">';
      for (var j = 0; j < N; j++) {
        var cCls = j < itDone ? ' ok' : (j === itDone ? ' amb' : '');
        h += '<div class="cell' + cCls + '" style="min-width:44px;font-size:0.78rem;">' + (j < itDone ? iterSeq[j].res : '·') + '</div>';
      }
      h += '</div>';
      h += '<div class="badge ' + (itDone >= N ? 'ok' : 'amb') + ' ltr">' + (itDone >= N ? 'Done in ' + N + ' steps! res = ' + curRes : 'i = ' + curI + ' · res = ' + curRes) + '</div>';
      h += '<div class="why-line">متغيّران فقط (i, res) بلا مكدس استدعاء!</div></div></div>';
      h += '<div class="why-line ltr">' + esc(note) + '</div>';
      return h;
    }

    for (var k = N; k >= 1; k--) {
      stepNo++;
      stack.push({ lbl: 'fact(' + k + ') = ' + k + ' * fact(' + (k - 1) + ')', done: false });
      steps.push({
        l: 2,
        t: 'استدعاء <span class="step-code">fact(' + k + ')</span> يُدفع للمكدس، بينما الحلقة التكرارية تحسب مباشرة بمتغيّر واحد.',
        h: drawStk('Depth = ' + stack.length + ' · Waiting...'),
        vars: [['n', k], ['stackDepth', stack.length], ['loopStep', Math.min(stepNo, N) + '/' + N]],
        sfx: 'compare',
        pitch: stack.length / (N + 1)
      });
    }
    stepNo++;
    stack.push({ lbl: 'fact(0) -> return 1', done: true });
    steps.push({
      l: 1,
      t: 'وصلت العودية حالة الأساس <span class="step-code">fact(0) = 1</span> (إجمالي الاستدعاءات ' + (N + 1) + ')، فيما الحلقة التكرارية أنهت الحساب بالفعل!',
      h: drawStk('Base case reached! Total calls = ' + (N + 1)),
      vars: [['n', 0], ['stackDepth', stack.length], ['return', 1]],
      sfx: 'hit'
    });
    var acc = 1;
    stack.pop();
    for (var u = 1; u <= N; u++) {
      var prev = acc;
      acc *= u;
      stack[stack.length - 1] = { lbl: 'fact(' + u + ') = ' + u + ' * ' + prev + ' = ' + acc, done: true };
      steps.push({
        l: 2,
        t: 'تفريغ المكدس: <span class="step-code">fact(' + u + ') = ' + u + ' * ' + prev + ' = ' + acc + '</span> (ضربة رقم ' + u + ').',
        h: drawStk('Unwinding · Multiplications = ' + u + ' / ' + N),
        vars: [['unwinding', 'fact(' + u + ')'], ['result', acc], ['mults', u + '/' + N]],
        sfx: 'swap',
        pitch: u / N
      });
      if (u < N) stack.pop();
    }
    steps.push({
      l: 7,
      t: 'النتيجة النهائية: <span class="step-code">fact(' + N + ') = ' + acc + '</span>. العودية احتاجت ' + (N + 1) + ' استدعاءً بذاكرة O(n)، والتكرارية بذاكرة O(1)!',
      h: drawStk('Done: ' + N + '! = ' + acc + ' · Recursion O(n) vs Iteration O(1) space'),
      vars: [['result', acc], ['calls', N + 1], ['mults', N]],
      sfx: 'done'
    });
    return steps;
  }

  /* ==========================================================================
     10. rcnt — Recursive Count (L2-S018) & Recursive Find (L2-S017)
     ========================================================================== */
  function engineRcnt(opts) {
    var mode = (opts && opts.rcntMode) || 'count';
    var steps = [];
    var stack = [];

    if (mode === 'find') {
      var farr = [1, 2, 3, 4, 5, 6, 7];
      var ftarget = 4;
      function viewFind(idx, found) {
        var cls = {};
        for (var i = 0; i < farr.length; i++) {
          if (i < idx) cls[i] = 'bad';
          else if (i === idx) cls[i] = found ? 'ok' : 'cur';
        }
        var s = '<div class="rv-wrap"><div class="rv-pane"><h4>L2-S017: Search(arr, index, ' + ftarget + ')</h4>' + cellsHtml(farr, { cls: cls }) + '<div class="why-line">يتوقف فوراً عند أول تطابق (خلافاً لـ Count)</div></div>';
        s += '<div class="rv-pane"><h4>المكدس (Search)</h4><div class="call-stk">';
        for (var k = 0; k < stack.length; k++) {
          s += '<div class="frame' + (stack[k].done ? ' done' : (k === stack.length - 1 ? ' top' : '')) + '">' + esc(stack[k].lbl) + '</div>';
        }
        return s + '</div></div></div>';
      }
      for (var fi = 0; fi < farr.length; fi++) {
        var hitF = farr[fi] === ftarget;
        stack.push({ lbl: 'Search(idx=' + fi + ') arr=' + farr[fi] + (hitF ? ' -> return ' + fi : ''), done: hitF });
        steps.push({
          l: 8,
          t: hitF
            ? 'تطابق! <span class="step-code">arr[' + fi + '] == ' + ftarget + '</span> -> تتوقف الدالة فوراً وتُرجع الفهرس ' + fi + '.'
            : 'فحص <span class="step-code">arr[' + fi + '] = ' + farr[fi] + ' != ' + ftarget + '</span> -> نستدعي Search(idx=' + (fi + 1) + ').',
          h: viewFind(fi, hitF),
          vars: [['index', fi], ['arr[idx]', farr[fi]], ['target', ftarget], ['depth', stack.length]],
          sfx: hitF ? 'done' : 'compare',
          pitch: fi / farr.length
        });
        if (hitF) return steps;
      }
      return steps;
    }

    var arr = [5, 3, 5, 8, 5];
    var target = 5;

    function viewCount(idx, phase, totalText) {
      var cls = {};
      for (var i = 0; i < arr.length; i++) {
        if (phase === 'unwind') cls[i] = arr[i] === target ? 'ok' : '';
        else if (i < idx) cls[i] = arr[i] === target ? 'amb' : '';
        else if (i === idx) cls[i] = arr[i] === target ? 'amb' : 'cur';
      }
      var s = '<div class="rv-wrap"><div class="rv-pane"><h4>L2-S018: المصفوفة (target = ' + target + ')</h4>' + cellsHtml(arr, { cls: cls }) + '<div class="why-line">' + esc(totalText) + '</div></div>';
      s += '<div class="rv-pane"><h4>المكدس (countNumber)</h4><div class="call-stk">';
      for (var k = 0; k < stack.length; k++) {
        s += '<div class="frame' + (stack[k].done ? ' done' : (k === stack.length - 1 ? ' top' : '')) + '">' + esc(stack[k].lbl) + '</div>';
      }
      return s + '</div></div></div>';
    }

    for (var i = 0; i < arr.length; i++) {
      var hit = arr[i] === target;
      stack.push({ lbl: 'start=' + i + ': local result=' + (hit ? 1 : 0) + ' + wait...', done: false });
      steps.push({
        l: hit ? 4 : 5,
        t: 'نزول: <span class="step-code">arr[' + i + '] = ' + arr[i] + '</span> -> المتغيّر المحلي result = ' + (hit ? 1 : 0) + '، ثم نستدعي الباقي قبل الجمع.',
        h: viewCount(i, 'down', 'مرحلة النزول: كل إطار يحفظ local result الخاص به فقط'),
        vars: [['start', i], ['arr[start]', arr[i]], ['local', hit ? 1 : 0], ['depth', stack.length]],
        sfx: hit ? 'hit' : 'compare',
        pitch: i / arr.length
      });
    }
    stack.push({ lbl: 'start=5 == end -> return 0', done: true });
    steps.push({
      l: 3,
      t: 'حالة الأساس <span class="step-code">start == end</span>: تُرجع 0، والآن يبدأ الجمع الفعلي أثناء الرجوع.',
      h: viewCount(arr.length, 'down', 'Base case returns 0 — يبدأ التجميع الآن'),
      vars: [['start', 5], ['end', 5], ['return', 0]],
      sfx: 'hit'
    });
    var acc = 0;
    stack.pop();
    for (var j = arr.length - 1; j >= 0; j--) {
      var loc = arr[j] === target ? 1 : 0;
      acc += loc;
      stack[stack.length - 1] = { lbl: 'start=' + j + ': ' + loc + ' + ' + (acc - loc) + ' -> return ' + acc, done: true };
      steps.push({
        l: 6,
        t: 'رجوع من start=' + j + ': <span class="step-code">result = ' + loc + ' + ' + (acc - loc) + ' = ' + acc + '</span>.',
        h: viewCount(arr.length, 'unwind', 'النتيجة المتراكمة أثناء الرجوع: ' + acc),
        vars: [['unwinding', 'start=' + j], ['local', loc], ['accum', acc]],
        sfx: j === 0 ? 'done' : 'swap',
        pitch: (arr.length - j) / arr.length
      });
      if (j > 0) stack.pop();
    }
    return steps;
  }

  /* ==========================================================================
     11. hanoi — Towers of Hanoi (L2-S022..S023, #3841)
     ========================================================================== */
  function engineHanoi(opts) {
    var N = (opts && opts.hanoiN) ? opts.hanoiN : 3;
    var pegs = { A: [], B: [], C: [] };
    for (var d = N; d >= 1; d--) pegs.A.push(d);
    var colors = ['#38bdf8', '#14b8a6', '#f59e0b', '#f43f5e'];
    var steps = [];
    var moveCount = 0;

    function clonePegs() {
      return { A: pegs.A.slice(), B: pegs.B.slice(), C: pegs.C.slice() };
    }

    function draw(snap, highlight) {
      var h = '<div class="pegs">';
      var names = ['A', 'B', 'C'];
      var sub = { A: 'المصدر (src)', B: 'المساعد (aux)', C: 'الهدف (dst)' };
      for (var p = 0; p < 3; p++) {
        var nm = names[p];
        h += '<div class="peg"><div class="stack-box">';
        for (var i = 0; i < snap[nm].length; i++) {
          var dk = snap[nm][i];
          var w = 40 + dk * 22;
          var bg = colors[(dk - 1) % colors.length];
          h += '<div class="disc" style="width:' + w + 'px;background:' + bg + (highlight === dk ? ';outline:2px solid var(--ink);' : '') + '">D' + dk + '</div>';
        }
        h += '</div><div class="peg-lbl">' + nm + ' · ' + sub[nm] + '</div></div>';
      }
      return h + '</div><div class="badge ok ltr">Moves: ' + moveCount + ' / ' + (Math.pow(2, N) - 1) + ' (= 2^' + N + ' - 1)</div>';
    }

    var totalMoves = Math.pow(2, N) - 1;
    steps.push({
      l: 0,
      t: 'أبراج هانوي لـ <span class="step-code">n = ' + N + '</span> أقراص. الحل المغلق: 2^' + N + ' - 1 = ' + totalMoves + ' حركة.',
      h: draw(clonePegs(), 0),
      vars: [['n', N], ['moves', '0/' + totalMoves], ['formula', '2^n - 1']],
      sfx: 'compare',
      ask: {
        prompt: 'كم عدد الحركات الدقيقة المطلوبة لنقل ' + N + ' أقراص في أبراج هانوي؟',
        options: [String(Math.pow(2, N - 1)) + ' حركة (2^(n-1))', String(totalMoves) + ' حركة (2^n - 1)', String(Math.pow(2, N)) + ' حركة (2^n)'],
        ans: 1,
        why: 'الصيغة المغلقة هي M(n) = 2^n - 1 (وليس 2^(n-1) كما ورد خطأً على السبورة #3841).'
      }
    });

    function solve(n, src, dst, aux) {
      if (n === 1) {
        var dk = pegs[src].pop();
        pegs[dst].push(dk);
        moveCount++;
        steps.push({
          l: 1,
          t: 'حالة الأساس (حركة ' + moveCount + '): نقل القرص D' + dk + ' من <span class="step-code">' + src + ' -> ' + dst + '</span>.',
          h: draw(clonePegs(), dk),
          vars: [['disk', 'D' + dk], ['move', src + '->' + dst], ['count', moveCount + '/' + totalMoves]],
          sfx: moveCount === totalMoves ? 'done' : 'swap',
          pitch: moveCount / totalMoves
        });
        return;
      }
      solve(n - 1, src, aux, dst);
      var mid = pegs[src].pop();
      pegs[dst].push(mid);
      moveCount++;
      steps.push({
        l: 3,
        t: 'حركة ' + moveCount + ': نقل القرص D' + mid + ' من <span class="step-code">' + src + ' -> ' + dst + '</span>.',
        h: draw(clonePegs(), mid),
        vars: [['disk', 'D' + mid], ['move', src + '->' + dst], ['count', moveCount + '/' + totalMoves]],
        sfx: moveCount === totalMoves ? 'done' : 'swap',
        pitch: moveCount / totalMoves
      });
      solve(n - 1, aux, dst, src);
    }

    solve(N, 'A', 'C', 'B');
    return steps;
  }

  /* ==========================================================================
     12. fib — Naive Recursive O(2^n) vs Iterative O(n) (L2-S026..S028)
     ========================================================================== */
  function engineFib(opts) {
    var N = (opts && opts.fibN) ? opts.fibN : 5;
    var steps = [];
    var seq = [0, 1];
    for (var s = 2; s <= N; s++) seq.push(seq[s - 1] + seq[s - 2]);

    // Build full recursion tree with clean inorder x-coordinates
    var nodes = [];
    var edges = [];
    var leafX = 0;
    var maxDepth = 0;

    function build(k, depth, parentId) {
      var id = nodes.length;
      if (depth > maxDepth) maxDepth = depth;
      var node = { id: id, k: k, depth: depth, x: 0, dup: false };
      nodes.push(node);
      if (parentId >= 0) edges.push([parentId, id]);
      if (k <= 1) {
        node.x = leafX++;
      } else {
        var l = build(k - 1, depth + 1, id);
        var r = build(k - 2, depth + 1, id);
        node.x = (nodes[l].x + nodes[r].x) / 2;
      }
      return id;
    }

    build(N, 0, -1);
    var seen = {};
    var dupTotal = 0;
    for (var u = 0; u < nodes.length; u++) {
      if (seen[nodes[u].k]) { nodes[u].dup = true; dupTotal++; }
      seen[nodes[u].k] = true;
    }

    function drawTree(upTo, curId) {
      var W = 440, H = Math.max(150, (maxDepth + 1) * 38 + 20);
      var spanX = Math.max(1, leafX - 1);
      var sx = function (x) { return 26 + (x / spanX) * (W - 52); };
      var sy = function (d) { return 20 + d * 36; };
      var rad = N >= 6 ? 10 : 13;
      var svg = '<svg class="svg-stage" viewBox="0 0 ' + W + ' ' + H + '" style="max-width:460px;">';
      for (var e = 0; e < edges.length; e++) {
        var p = edges[e][0], c = edges[e][1];
        if (c > upTo) continue;
        svg += '<line x1="' + sx(nodes[p].x).toFixed(1) + '" y1="' + sy(nodes[p].depth) + '" x2="' + sx(nodes[c].x).toFixed(1) + '" y2="' + sy(nodes[c].depth) + '" stroke="' + (nodes[c].dup ? 'var(--bad)' : 'var(--line)') + '" stroke-width="1.6"/>';
      }
      for (var i = 0; i <= upTo; i++) {
        var nd = nodes[i];
        var fill = i === curId ? 'var(--amb)' : (nd.dup ? 'var(--bad)' : 'var(--acc)');
        var txt = i === curId ? '#0f172a' : '#ffffff';
        svg += '<circle cx="' + sx(nd.x).toFixed(1) + '" cy="' + sy(nd.depth) + '" r="' + rad + '" fill="' + fill + '" stroke="var(--sf)" stroke-width="1.5"/>';
        svg += '<text x="' + sx(nd.x).toFixed(1) + '" y="' + (sy(nd.depth) + 4) + '" text-anchor="middle" fill="' + txt + '" font-size="' + (N >= 6 ? 8.5 : 10) + '" font-weight="800" font-family="JetBrains Mono">f' + nd.k + '</text>';
      }
      return svg + '</svg>';
    }

    function drawPane(upTo, curId) {
      var callsNow = upTo + 1;
      var dupNow = 0;
      for (var d = 0; d <= upTo; d++) if (nodes[d].dup) dupNow++;
      var iterStepsNeeded = Math.max(1, N - 1);
      var iterDone = Math.min(iterStepsNeeded, callsNow);
      var iterIdx = Math.min(N, iterDone + 1);
      var finished = callsNow >= iterStepsNeeded;

      var h = '<div class="rv-wrap">';
      h += '<div class="rv-pane" style="max-width:480px;flex:1.5;"><h4>شجرة العودية الساذجة — O(2^n)</h4>' + drawTree(upTo, curId);
      h += '<div class="why-line">الاستدعاءات: ' + callsNow + ' / ' + nodes.length + ' (المكررة بالأحمر: ' + dupNow + ')</div></div>';
      h += '<div class="rv-pane" style="max-width:240px;"><h4>الحلقة التكرارية — O(n)</h4>';
      h += '<div style="font-size:1.35rem;font-weight:800;font-family:JetBrains Mono;color:var(--ok);padding:14px 0 8px;">F(' + iterIdx + ') = ' + seq[iterIdx] + '</div>';
      h += '<div class="badge ' + (finished ? 'ok' : 'amb') + '">' + (finished ? 'انتهت في ' + iterStepsNeeded + ' خطوات!' : 'دورة ' + iterDone + ' من ' + iterStepsNeeded) + '</div>';
      h += '<div class="why-line">' + (finished ? 'توقفت الحلقة وتنتظر العودية لتنهي شجرتها!' : 'تحسب كل قيمة مرة واحدة بذاكرة O(1)') + '</div></div></div>';
      return h;
    }

    for (var idx = 0; idx < nodes.length; idx++) {
      var nd = nodes[idx];
      steps.push({
        l: nd.k <= 1 ? 1 : 2,
        t: 'استدعاء #' + (idx + 1) + ': <span class="step-code">fibRec(' + nd.k + ')</span>' + (nd.dup ? ' — <strong>إعادة حساب مكررة (بالأحمر)!</strong>' : ' (أول حساب).'),
        h: drawPane(idx, idx),
        vars: [['call', 'fib(' + nd.k + ')'], ['calls', (idx + 1) + '/' + nodes.length], ['dup', nd.dup ? 'YES' : 'NO'], ['iterIters', Math.min(N - 1, idx + 1) + '/' + (N - 1)]],
        sfx: nd.dup ? 'miss' : 'compare',
        pitch: nd.k / N
      });
    }
    steps.push({
      l: 7,
      t: 'النتيجة: <span class="step-code">fib(' + N + ') = ' + seq[N] + '</span>. العودية استهلكت <strong>' + nodes.length + '</strong> استدعاءً (' + dupTotal + ' مكررة) مقابل <strong>' + (N - 1) + '</strong> دورة تكرارية فقط!',
      h: drawPane(nodes.length - 1, -1),
      vars: [['fib(' + N + ')', seq[N]], ['recCalls', nodes.length], ['repeated', dupTotal], ['iterLoops', N - 1]],
      sfx: 'done'
    });
    return steps;
  }

  /* ==========================================================================
     13. inf — Infinite Recursion & Stack Overflow (L2-S024)
     ========================================================================== */
  function engineInf() {
    var steps = [];
    var frames = [];
    for (var i = 1; i <= 7; i++) {
      var err = i === 7;
      frames.push(err ? 'STACK OVERFLOW — Memory Full!' : 'bad(3) -> calls bad(3)  [#' + i + ']');
      var h = '<div class="rv-wrap"><div class="rv-pane"><h4>مكدس التنفيذ (نمو لا نهائي!)</h4><div class="call-stk">';
      for (var k = 0; k < frames.length; k++) {
        var cls = k === 6 ? ' err' : (k === frames.length - 1 ? ' top' : '');
        h += '<div class="frame' + cls + '">' + esc(frames[k]) + '</div>';
      }
      h += '</div></div></div>';
      steps.push({
        l: 2,
        t: err
          ? 'انهار البرنامج بخطأ <span class="step-code">Stack Overflow</span>! لأن bad(n) لم تصغّر n نحو حالة الأساس n == 0.'
          : 'الاستدعاء رقم ' + i + ': <span class="step-code">bad(3)</span> تستدعي نفسها بنفس القيمة 3 دون تصغير المشكلة!',
        h: h,
        vars: [['n', 3], ['depth', i], ['status', err ? 'OVERFLOW' : 'LOOPING']],
        sfx: err ? 'err' : 'miss'
      });
    }
    return steps;
  }

  /* ==========================================================================
     14. sel — Selection Sort (L3-S004..S005)
     ========================================================================== */
  function engineSel(opts) {
    var raw = null;
    if (opts && opts.selStableDemo) {
      raw = [{ v: 4, l: '4a', k: '4a' }, { v: 4, l: '4b', k: '4b' }, { v: 2, l: '2', k: '2' }];
    } else if (opts && opts.selArr && opts.selArr.length >= 2) {
      raw = opts.selArr.map(function (x, i) { return { v: x, l: String(x), k: 'u' + i + '_' + x }; });
    } else if (opts && opts.rand) {
      raw = randArr(5, 10, 90).map(function (x, i) { return { v: x, l: String(x), k: 'r' + i + '_' + x }; });
    } else {
      raw = [{ v: 7, l: '7', k: 'k0' }, { v: 5, l: '5', k: 'k1' }, { v: 4, l: '4', k: 'k2' }, { v: 2, l: '2', k: 'k3' }];
    }

    var A = raw.map(function (o) { return { v: o.v, l: o.l, k: o.k }; });
    var n = A.length;
    var comps = 0, swaps = 0;
    var steps = [];

    function state(cls, note) {
      return barsHtml(A, cls) + '<div class="why-line ltr">Comparisons: ' + comps + ' / ' + (n * (n - 1) / 2) + ' · Swaps: ' + swaps + (note ? ' · ' + note : '') + '</div>';
    }

    var maxV = Math.max.apply(null, A.map(function (o) { return o.v; })) || 1;
    steps.push({
      l: 0,
      t: 'بداية Selection Sort على <span class="step-code">[' + A.map(function (x) { return x.l; }).join(', ') + ']</span>. إجمالي المقارنات الثابت: n(n-1)/2 = ' + (n * (n - 1) / 2) + '.',
      h: state({}),
      vars: [['n', n], ['cmp', '0/' + (n * (n - 1) / 2)], ['swaps', 0]],
      sfx: 'compare'
    });

    for (var i = 0; i <= n - 2; i++) {
      var min = i;
      var clsInit = {};
      for (var s = 0; s < i; s++) clsInit[s] = 'ok';
      clsInit[min] = 'min';
      steps.push({
        l: 2,
        t: 'الجولة i = ' + i + ': نفترض الأصغر مبدئياً عند <span class="step-code">min = ' + i + ' (' + A[min].l + ')</span>.',
        h: state(clsInit),
        vars: [['i', i], ['min', i + ' (' + A[min].l + ')'], ['cmp', comps], ['swaps', swaps]],
        sfx: 'compare',
        pitch: A[min].v / maxV
      });
      for (var j = i + 1; j < n; j++) {
        comps++;
        var cls = {};
        for (var s2 = 0; s2 < i; s2++) cls[s2] = 'ok';
        cls[min] = 'min';
        cls[j] = 'cur';
        var smaller = A[j].v < A[min].v;
        steps.push({
          l: 4,
          t: 'مقارنة: هل <span class="step-code">' + A[j].l + ' &lt; ' + A[min].l + '</span>؟ ' + (smaller ? 'نعم! نحدّث min إلى الفهرس ' + j + '.' : 'لا.'),
          h: state(cls),
          vars: [['i', i], ['j', j], ['A[j]', A[j].l], ['A[min]', A[min].l], ['cmp', comps]],
          sfx: 'compare',
          pitch: A[j].v / maxV,
          ask: (i <= 1 && (j === i + 1 || smaller)) ? {
            prompt: 'نقارن A[' + j + '] (' + A[j].l + ') مع A[min] (' + A[min].l + '): هل نحدّث min؟',
            options: ['نعم، يصبح min = ' + j, 'لا، يبقى min = ' + min],
            ans: smaller ? 0 : 1,
            why: smaller ? 'لأن ' + A[j].v + ' < ' + A[min].v + ' فنحدّث الفهرس الأصغر إلى ' + j + '.' : 'لأن ' + A[j].v + ' ليس أصغر من ' + A[min].v + ' (انتبه لشرط < الصارم).'
          } : null
        });
        if (smaller) {
          min = j;
          var clsUpd = {};
          for (var s2u = 0; s2u < i; s2u++) clsUpd[s2u] = 'ok';
          clsUpd[min] = 'min';
          steps.push({
            l: 4,
            t: 'تحديث المرشّح الأصغر: <span class="step-code">min = ' + min + ' (' + A[min].l + ')</span>.',
            h: state(clsUpd),
            vars: [['i', i], ['min', min + ' (' + A[min].l + ')'], ['cmp', comps], ['swaps', swaps]],
            sfx: 'hit',
            pitch: A[min].v / maxV
          });
        }
      }
      if (min !== i) {
        var tmp = A[i];
        A[i] = A[min];
        A[min] = tmp;
        swaps++;
      }
      var clsAfter = {};
      for (var s3 = 0; s3 <= i; s3++) clsAfter[s3] = 'ok';
      steps.push({
        l: 5,
        t: min !== i
          ? 'تبديل الفهرس ' + i + ' مع الأصغر (' + min + '). المصفوفة الآن: <span class="step-code">[' + A.map(function (x) { return x.l; }).join(', ') + ']</span>.'
          : 'لا حاجة للتبديل: العنصر ' + A[i].l + ' في مكانه الصحيح.',
        h: state(clsAfter, opts && opts.selStableDemo && i === 0 ? '4a jumped past 4b -> UNSTABLE!' : ''),
        vars: [['i', i], ['swapped', min !== i ? i + '<->' + min : 'none'], ['swaps', swaps], ['cmp', comps]],
        sfx: min !== i ? 'swap' : 'hit',
        pitch: A[i].v / maxV
      });
    }

    var allOk = {};
    for (var z = 0; z < n; z++) allOk[z] = 'ok';
    var stabMsg = (opts && opts.selStableDemo)
      ? ' لاحظ النتيجة: <strong>[2, 4b, 4a]</strong>! انعكس ترتيب العنصرين المتساويين — هذا يثبت أن Selection Sort <strong>غير مستقر (UNSTABLE)</strong> عكس ما طُبع في L3-S005.'
      : ' اكتمل الترتيب بـ ' + comps + ' مقارنة (Theta(n^2)) و' + swaps + ' تبديلات فقط.';
    steps.push({
      l: 5,
      t: 'انتهى الترتيب: <span class="step-code">[' + A.map(function (x) { return x.l; }).join(', ') + ']</span>.' + stabMsg,
      h: state(allOk),
      vars: [['status', 'SORTED'], ['cmp', comps], ['swaps', swaps]],
      sfx: 'done'
    });
    return steps;
  }

  /* ==========================================================================
     15. mt — Brute-Force String Matching (L3-S006..S009, #3862)
     ========================================================================== */
  function engineMt(opts) {
    var T = (opts && opts.strText) ? String(opts.strText) : 'NOBODY_NOTICE';
    var P = (opts && opts.strPat) ? String(opts.strPat) : 'NOT';
    if (P.length > T.length || P.length === 0) {
      T = 'NOBODY_NOTICE';
      P = 'NOT';
    }
    var n = T.length, m = P.length;
    var steps = [];
    var comps = 0;

    function draw(shift, jCur, status) {
      var ti = '', tv = '', pv = '';
      for (var i = 0; i < n; i++) {
        ti += '<div class="cell idx">' + i + '</div>';
        var tc = '';
        if (shift >= 0 && i >= shift && i < shift + m) {
          var pj = i - shift;
          if (status === 'match') tc = ' ok';
          else if (pj < jCur) tc = ' ok';
          else if (pj === jCur) tc = (status === 'bad' ? ' bad' : ' cur');
        }
        tv += '<div class="cell' + tc + '">' + esc(T[i]) + '</div>';
        if (shift >= 0 && i >= shift && i < shift + m) {
          var pp = i - shift;
          var pc = ' p';
          if (status === 'match') pc = ' ok';
          else if (pp < jCur) pc = ' ok';
          else if (pp === jCur) pc = (status === 'bad' ? ' bad' : ' amb');
          pv += '<div class="cell' + pc + '">' + esc(P[pp]) + '</div>';
        } else {
          pv += '<div class="cell e"></div>';
        }
      }
      return '<div class="ltr" style="overflow-x:auto;max-width:100%;width:100%;"><div class="row row-scroll">' + ti + '</div><div class="row row-scroll">' + tv + '</div><div class="row row-scroll">' + pv + '</div></div>' +
        '<div class="why-line ltr">Alignment i = ' + Math.max(0, shift) + ' / ' + (n - m) + ' · Comparisons = ' + comps + '</div>';
    }

    steps.push({
      l: 0,
      t: 'مطابقة النمط <span class="step-code">P = "' + esc(P) + '"</span> (m=' + m + ') داخل النص <span class="step-code">T = "' + esc(T) + '"</span> (n=' + n + '). عدد الإزاحات الممكنة: n-m+1 = ' + (n - m + 1) + '.',
      h: draw(-1, -1, ''),
      vars: [['n', n], ['m', m], ['shifts', n - m + 1], ['cmp', 0]],
      sfx: 'compare'
    });

    for (var i = 0; i <= n - m; i++) {
      var j = 0;
      while (j < m) {
        comps++;
        var ok = P[j] === T[i + j];
        if (!ok) {
          steps.push({
            l: 3,
            t: 'إزاحة i = ' + i + '، j = ' + j + ': <span class="step-code">P[' + j + '] (' + esc(P[j]) + ') != T[' + (i + j) + '] (' + esc(T[i + j]) + ')</span> — عدم تطابق، نزيح النمط خانة لليمين.',
            h: draw(i, j, 'bad'),
            vars: [['i', i], ['j', j], ['pair', P[j] + '!=' + T[i + j]], ['cmp', comps]],
            sfx: 'miss',
            ask: (i === 0 && j >= 1) ? {
              prompt: 'بعد فشل التطابق عند i = ' + i + ', j = ' + j + '، ماذا تفعل خوارزمية Brute Force؟',
              options: ['ترجع -1 فوراً', 'تزيح النمط إلى i = ' + (i + 1) + ' وتعيد j = 0', 'تقفز بمقدار m خانات'],
              ans: 1,
              why: 'في Brute Force نزيح النمط خانة واحدة فقط (i+1) ونعيد j إلى 0؛ وتذكّر أن return -1 خارج حلقة for!'
            } : null
          });
          break;
        }
        steps.push({
          l: 4,
          t: 'إزاحة i = ' + i + '، j = ' + j + ': <span class="step-code">"' + esc(P[j]) + '" == "' + esc(T[i + j]) + '"</span> — تطابق حرف!',
          h: draw(i, j, 'ok'),
          vars: [['i', i], ['j', j], ['pair', P[j] + '==' + T[i + j]], ['cmp', comps]],
          sfx: 'hit',
          pitch: (j + 1) / m
        });
        j++;
      }
      if (j === m) {
        steps.push({
          l: 5,
          t: 'نجاح! تطابق النمط كاملاً عند الفهرس <span class="step-code">i = ' + i + '</span> بعد ' + comps + ' مقارنة.',
          h: draw(i, m, 'match'),
          vars: [['return', i], ['cmp', comps], ['status', 'MATCH']],
          sfx: 'done'
        });
        return steps;
      }
    }

    steps.push({
      l: 6,
      t: 'انتهت جميع الإزاحات دون تطابق. الخروج من حلقة for ثم <span class="step-code">return -1</span> بعد ' + comps + ' مقارنة.',
      h: draw(-1, -1, ''),
      vars: [['return', -1], ['cmp', comps], ['status', 'NOT FOUND']],
      sfx: 'err'
    });
    return steps;
  }

  /* ==========================================================================
     16. poly — Polynomial Evaluation (L3-S010..S011, #3859)
     ========================================================================== */
  function enginePoly(opts) {
    // 5x^3 + 4x^2 + x + 3  -> coeffs[i] is coeff of x^i: [3, 1, 4, 5]
    var coeffs = [3, 1, 4, 5];
    var x = (opts && opts.polyX !== undefined && !isNaN(opts.polyX)) ? Number(opts.polyX) : 5;
    var method = (opts && opts.polyMethod) || 'compare';
    var n = coeffs.length - 1;
    var steps = [];

    function termCards(activePow, doneMap, valsMap) {
      var labels = ['5x^3', '4x^2', '1x', '3'];
      var pows = [3, 2, 1, 0];
      var h = '<div class="poly-terms">';
      for (var t = 0; t < pows.length; t++) {
        var pw = pows[t];
        var cls = activePow === pw ? ' active' : (doneMap[pw] ? ' done' : '');
        var sub = valsMap[pw] !== undefined ? '= ' + valsMap[pw] : ('a[' + pw + ']=' + coeffs[pw]);
        h += '<div class="poly-term' + cls + '"><strong>' + labels[t] + '</strong><small>' + esc(sub) + '</small></div>';
        if (t < pows.length - 1) h += '<span class="poly-plus">+</span>';
      }
      return h + '</div>';
    }

    function banner(p, mults, extra, activePow, doneMap, valsMap) {
      return termCards(activePow, doneMap || {}, valsMap || {}) +
        '<div class="badge ok ltr" style="font-size:0.95rem;">p(' + x + ') = ' + p + ' · Multiplications = ' + mults + '</div>' +
        '<div class="why-line ltr">p(x) = 5x^3 + 4x^2 + x + 3  @  x = ' + x + (extra ? '  |  ' + extra : '') + '</div>';
    }

    if (method === 'naive') {
      var p = 0, mults = 0, dN = {}, vN = {};
      steps.push({ l: 1, t: 'الطريقة الساذجة (O(n^2)): نحسب x^i من الصفر لكل حد.', h: banner(0, 0, 'Naive', -1, dN, vN), vars: [['method', 'Naive'], ['x', x], ['p', 0], ['mults', 0]], sfx: 'compare' });
      for (var i = n; i >= 0; i--) {
        var pw = 1;
        for (var j = 1; j <= i; j++) { pw *= x; mults++; }
        mults++;
        var term = coeffs[i] * pw;
        p += term;
        vN[i] = term;
        steps.push({ l: 3, t: 'الحد x^' + i + ': power = ' + pw + '، نضيف <span class="step-code">' + coeffs[i] + ' * ' + pw + ' = ' + term + '</span> => p = ' + p + '.', h: banner(p, mults, 'Naive: i=' + i, i, dN, vN), vars: [['i', i], ['power', pw], ['p', p], ['mults', mults]], sfx: 'compare', pitch: (n - i) / n });
        dN[i] = true;
      }
      steps.push({ l: 3, t: 'الناتج = <span class="step-code">' + p + '</span> بـ ' + mults + ' عملية ضرب (الرتبة Theta(n^2)).', h: banner(p, mults, 'Done (Naive)', -1, dN, vN), vars: [['p(' + x + ')', p], ['mults', mults], ['order', 'Theta(n^2)']], sfx: 'done' });
    } else if (method === 'horner') {
      var ph = coeffs[n], mh = 0, dH = { 3: true }, vH = { 3: 'p=' + ph };
      steps.push({
        l: 7,
        t: 'قاعدة هورنر (Horner O(n)): نبدأ بأعلى معامل <span class="step-code">p = ' + ph + '</span>.',
        h: banner(ph, 0, 'Horner', 3, dH, vH),
        vars: [['method', 'Horner'], ['x', x], ['p', ph], ['mults', 0]],
        sfx: 'compare',
        ask: {
          prompt: 'كم عملية ضرب تحتاجها قاعدة هورنر لكثيرة حدود من الدرجة n = 3؟',
          options: ['3 ضربات (n)', '6 ضربات (2n)', '10 ضربات ((n+1)(n+2)/2)'],
          ans: 0,
          why: 'هورنر تحتاج n عملية ضرب فقط (3 للدرجة الثالثة)، بينما المحسّنة تحتاج 2n والساذجة تحتاج 10.'
        }
      });
      for (var h = n - 1; h >= 0; h--) {
        ph = ph * x + coeffs[h];
        mh++;
        vH[h] = 'p=' + ph;
        steps.push({ l: 7, t: 'خطوة هورنر: <span class="step-code">p = p * ' + x + ' + ' + coeffs[h] + ' = ' + ph + '</span> (ضربة واحدة فقط!).', h: banner(ph, mh, 'Horner: i=' + h, h, dH, vH), vars: [['i', h], ['a[i]', coeffs[h]], ['p', ph], ['mults', mh]], sfx: 'hit', pitch: mh / n });
        dH[h] = true;
      }
      steps.push({ l: 7, t: 'الناتج = <span class="step-code">' + ph + '</span> بـ <strong>' + mh + '</strong> ضربات فقط (= n) — الأفضل عملياً!', h: banner(ph, mh, 'Done (Horner)', -1, dH, vH), vars: [['p(' + x + ')', ph], ['mults', mh], ['order', 'Theta(n)']], sfx: 'done' });
    } else {
      // Improved Right-to-Left (L3-S011)
      var pi = coeffs[0], pw2 = 1, mi = 0, dI = { 0: true }, vI = { 0: coeffs[0] };
      steps.push({
        l: 5,
        t: 'الطريقة المحسّنة من اليمين لليسار (L3-S011): <span class="step-code">p = a[0] = ' + pi + '</span> وpower = 1.',
        h: banner(pi, 0, 'Improved O(n)', 0, dI, vI),
        vars: [['method', 'Improved'], ['x', x], ['power', 1], ['p', pi], ['mults', 0]],
        sfx: 'compare',
        ask: {
          prompt: 'كم عملية ضرب تحتاجها الطريقة المحسّنة من اليمين لليسار (L3-S011) لدرجة n = 3؟',
          options: ['3 ضربات (n)', '6 ضربات (2n)', '10 ضربات'],
          ans: 1,
          why: 'في كل دورة تنفّذ ضربتين: power *= x و a[i] * power، فالإجمالي 2n = 6 ضربات (وكلتاهما Theta(n)).'
        }
      });
      for (var k = 1; k <= n; k++) {
        pw2 *= x;
        mi += 2;
        var tVal = coeffs[k] * pw2;
        pi += tVal;
        vI[k] = tVal;
        steps.push({ l: 6, t: 'i = ' + k + ': نحدّث <span class="step-code">power = ' + pw2 + '</span> ثم نضيف <span class="step-code">' + coeffs[k] + ' * ' + pw2 + ' = ' + tVal + '</span> => p = ' + pi + '.', h: banner(pi, mi, 'Improved: i=' + k, k, dI, vI), vars: [['i', k], ['power', pw2], ['p', pi], ['mults', mi]], sfx: 'hit', pitch: k / n });
        dI[k] = true;
      }
      steps.push({ l: 6, t: 'الناتج = <span class="step-code">' + pi + '</span> بـ <strong>' + mi + '</strong> ضربات (= 2n). هورنر يحقّقها بـ ' + n + ' ضربات، والساذجة بـ 10 ضربات!', h: banner(pi, mi, 'Board #3859: 733 for x=5', -1, dI, vI), vars: [['p(' + x + ')', pi], ['mults', mi], ['order', 'Theta(n)']], sfx: 'done' });
    }
    return steps;
  }

  /* ==========================================================================
     17. cp — Closest-Pair Problem (L3-S012..S013)
     ========================================================================== */
  function engineCp(opts) {
    var pts = (opts && opts.rand)
      ? [0, 1, 2, 3, 4].map(function () { return [randInt(15, 85), randInt(15, 85)]; })
      : [[18, 28], [46, 22], [75, 36], [52, 31], [28, 72]];
    var n = pts.length;
    var steps = [];
    var bestD = Infinity, bestPair = null, checked = 0;

    function draw(ci, cj) {
      var W = 400, H = 220;
      var sx = function (x) { return 24 + (x / 100) * (W - 48); };
      var sy = function (y) { return 20 + ((100 - y) / 100) * (H - 40); };
      var svg = '<svg class="svg-stage" viewBox="0 0 ' + W + ' ' + H + '" style="max-width:410px;">';
      svg += '<rect x="12" y="10" width="' + (W - 24) + '" height="' + (H - 20) + '" rx="8" fill="var(--sf)" stroke="var(--line)"/>';
      if (bestPair) {
        svg += '<line x1="' + sx(pts[bestPair[0]][0]) + '" y1="' + sy(pts[bestPair[0]][1]) + '" x2="' + sx(pts[bestPair[1]][0]) + '" y2="' + sy(pts[bestPair[1]][1]) + '" stroke="var(--ok)" stroke-width="3"/>';
      }
      if (ci >= 0 && cj >= 0) {
        svg += '<line x1="' + sx(pts[ci][0]) + '" y1="' + sy(pts[ci][1]) + '" x2="' + sx(pts[cj][0]) + '" y2="' + sy(pts[cj][1]) + '" stroke="var(--amb)" stroke-width="2" stroke-dasharray="5,4"/>';
      }
      for (var k = 0; k < n; k++) {
        var fill = (bestPair && (k === bestPair[0] || k === bestPair[1])) ? 'var(--ok)' : (k === ci || k === cj ? 'var(--amb)' : 'var(--acc)');
        svg += '<circle cx="' + sx(pts[k][0]) + '" cy="' + sy(pts[k][1]) + '" r="8" fill="' + fill + '" stroke="var(--sf)" stroke-width="2"/>';
        svg += '<text x="' + (sx(pts[k][0]) + 11) + '" y="' + (sy(pts[k][1]) + 4) + '" fill="var(--ink)" font-size="11" font-family="JetBrains Mono">P' + (k + 1) + '</text>';
      }
      return svg + '</svg><div class="why-line ltr">Pairs checked: ' + checked + ' / ' + (n * (n - 1) / 2) + ' · dmin = ' + (bestD === Infinity ? 'inf' : bestD.toFixed(2)) + '</div>';
    }

    steps.push({ l: 1, t: 'نبدأ بـ <span class="step-code">dmin = infinity</span>. نفحص جميع الأزواج n(n-1)/2 = ' + (n * (n - 1) / 2) + ' زوجاً.', h: draw(-1, -1), vars: [['n', n], ['pairs', '0/' + (n * (n - 1) / 2)], ['dmin', 'inf']], sfx: 'compare' });
    for (var i = 0; i < n - 1; i++) {
      for (var j = i + 1; j < n; j++) {
        checked++;
        var dx = pts[i][0] - pts[j][0];
        var dy = pts[i][1] - pts[j][1];
        var d = Math.sqrt(dx * dx + dy * dy);
        var better = d < bestD;
        if (better) { bestD = d; bestPair = [i, j]; }
        steps.push({
          l: 5,
          t: 'الزوج <span class="step-code">(P' + (i + 1) + ', P' + (j + 1) + ')</span>: المسافة d = ' + d.toFixed(2) + (better ? ' — <strong>أقرب زوج حتى الآن!</strong>' : ' (ليست أصغر من dmin).'),
          h: draw(i, j),
          vars: [['pair', 'P' + (i + 1) + '-P' + (j + 1)], ['d', d.toFixed(1)], ['dmin', bestD.toFixed(1)], ['checked', checked + '/' + (n * (n - 1) / 2)]],
          sfx: better ? 'hit' : 'compare',
          pitch: checked / (n * (n - 1) / 2)
        });
      }
    }
    steps.push({
      l: 6,
      t: 'أقرب نقطتين: <span class="step-code">(P' + (bestPair[0] + 1) + ', P' + (bestPair[1] + 1) + ')</span> بمسافة dmin = ' + bestD.toFixed(2) + '. التعقيد Theta(n^2).',
      h: draw(-1, -1),
      vars: [['best', 'P' + (bestPair[0] + 1) + '-P' + (bestPair[1] + 1)], ['dmin', bestD.toFixed(2)], ['order', 'Theta(n^2)']],
      sfx: 'done'
    });
    return steps;
  }

  /* ==========================================================================
     18. tsp — Traveling Salesman Problem (L3-S016..S017)
     ========================================================================== */
  function engineTsp() {
    var coords = { a: [75, 45], b: [255, 45], c: [255, 165], d: [75, 165] };
    var W = {
      ab: 2, ba: 2, ac: 8, ca: 8, ad: 5, da: 5,
      bc: 3, cb: 3, bd: 4, db: 4, cd: 7, dc: 7
    };
    var tours = perms(['b', 'c', 'd']).map(function (p) { return ['a'].concat(p, ['a']); });
    var bestCost = Infinity, bestTours = [];
    var steps = [];

    function tourCost(t) {
      var sum = 0;
      for (var i = 0; i < t.length - 1; i++) sum += W[t[i] + t[i + 1]];
      return sum;
    }

    function draw(activeTour, isFinal) {
      var svg = '<svg class="svg-stage" viewBox="0 0 330 210" style="max-width:340px;">';
      var edges = [['a','b'],['a','c'],['a','d'],['b','c'],['b','d'],['c','d']];
      var activeEdges = {};
      if (activeTour) {
        for (var k = 0; k < activeTour.length - 1; k++) {
          var key = activeTour[k] < activeTour[k + 1] ? activeTour[k] + activeTour[k + 1] : activeTour[k + 1] + activeTour[k];
          activeEdges[key] = true;
        }
      }
      for (var e = 0; e < edges.length; e++) {
        var u = edges[e][0], v = edges[e][1], ek = u + v;
        var p1 = coords[u], p2 = coords[v];
        var on = activeEdges[ek];
        var col = on ? (isFinal ? 'var(--ok)' : 'var(--amb)') : 'var(--line)';
        svg += '<line x1="' + p1[0] + '" y1="' + p1[1] + '" x2="' + p2[0] + '" y2="' + p2[1] + '" stroke="' + col + '" stroke-width="' + (on ? 4 : 1.5) + '"/>';
        var mx = (p1[0] + p2[0]) / 2 + (ek === 'ac' ? -14 : (ek === 'bd' ? 14 : 0));
        var my = (p1[1] + p2[1]) / 2 - 6;
        svg += '<text x="' + mx + '" y="' + my + '" text-anchor="middle" fill="' + (on ? 'var(--ink)' : 'var(--ink-m)') + '" font-size="12" font-weight="700" font-family="JetBrains Mono">' + W[ek] + '</text>';
      }
      ['a','b','c','d'].forEach(function (c) {
        var pt = coords[c];
        svg += '<circle cx="' + pt[0] + '" cy="' + pt[1] + '" r="16" fill="' + (c === 'a' ? 'var(--acc)' : 'var(--sf2)') + '" stroke="var(--acc)" stroke-width="2"/>';
        svg += '<text x="' + pt[0] + '" y="' + (pt[1] + 5) + '" text-anchor="middle" fill="' + (c === 'a' ? '#ffffff' : 'var(--ink)') + '" font-size="13" font-weight="800" font-family="JetBrains Mono">' + c + '</text>';
      });
      return svg + '</svg>';
    }

    steps.push({
      l: 1,
      t: 'نثبّت نقطة البداية عند المدينة <span class="step-code">a</span>. عدد الجولات الممكنة: (n-1)! = 3! = 6 جولات (مثال السلايد L3-S016).',
      h: draw(null, false),
      vars: [['cities', 4], ['start', 'a'], ['tours', '0/6'], ['bestCost', 'inf']],
      sfx: 'compare',
      ask: {
        prompt: 'بعد تثبيت مدينة البداية a في مسألة TSP لـ 4 مدن، كم عدد الجولات (التباديل) التي يفحصها البحث الشامل؟',
        options: ['4! = 24 جولة', '(4-1)! = 6 جولات', '2^4 = 16 جولة'],
        ans: 1,
        why: 'تثبيت البداية يحصر التباديل في المدن المتبقية (n-1)! = 3! = 6 جولات (وللرسم غير الموجّه 3 جولات مميزة).'
      }
    });

    for (var i = 0; i < tours.length; i++) {
      var t = tours[i];
      var cost = tourCost(t);
      var prevBest = bestCost;
      var beat = cost < bestCost;
      if (beat) { bestCost = cost; bestTours = [t.join('->')]; }
      else if (cost === bestCost) bestTours.push(t.join('->'));
      var parts = [];
      for (var s = 0; s < t.length - 1; s++) parts.push(W[t[s] + t[s + 1]]);
      steps.push({
        l: 3,
        t: 'جولة ' + (i + 1) + '/6: <span class="step-code">' + t.join(' -> ') + '</span> = ' + parts.join(' + ') + ' = <strong>' + cost + '</strong>' + (cost === bestCost ? ' (أفضل تكلفة حتى الآن!)' : ''),
        h: draw(t, false) + '<div class="why-line ltr">Best so far: ' + bestCost + '</div>',
        vars: [['tour', (i + 1) + '/6'], ['cost', cost], ['bestCost', bestCost]],
        sfx: beat ? 'hit' : 'compare',
        pitch: i / 6,
        ask: (i === 1 || i === 5) ? {
          prompt: 'الجولة ' + t.join('->') + ' تكلفتها ' + cost + ' مقابل أفضل تكلفة سابقة (' + prevBest + '): هل هي أفضل أو مساوية؟',
          options: ['أفضل / مساوية لأقل تكلفة', 'أغلى من الأفضل الحالي'],
          ans: cost <= prevBest ? 0 : 1,
          why: cost <= prevBest ? 'هذه الجولة تساوي أقل تكلفة (' + cost + ') وهي عكس الجولة المثلى في الرسم غير الموجّه.' : 'التكلفة ' + cost + ' أكبر من ' + prevBest + ' فنحتفظ بالأفضل السابق.'
        } : null
      });
    }

    steps.push({
      l: 5,
      t: 'الحل الأمثل (L3-S017): <span class="step-code">' + bestTours.join('  |  ') + '</span> بتكلفة <strong>' + bestCost + '</strong>. التعقيد: Theta((n-1)!).',
      h: draw(['a','b','c','d','a'], true),
      vars: [['optimal', bestCost], ['order', 'Theta((n-1)!)']],
      sfx: 'done'
    });
    return steps;
  }

  /* ==========================================================================
     19. knap — 0/1 Knapsack W=16 (L3-S018..S019)
     ========================================================================== */
  function engineKnap() {
    var items = [
      { id: 1, w: 2, v: 20 },
      { id: 2, w: 5, v: 30 },
      { id: 3, w: 10, v: 50 },
      { id: 4, w: 5, v: 10 }
    ];
    var Wcap = 16;
    var bestV = -1, bestMask = 0;
    var rows = [];
    for (var mask = 0; mask < 16; mask++) {
      var w = 0, v = 0, pick = [];
      for (var b = 0; b < 4; b++) {
        if (mask & (1 << (3 - b))) {
          w += items[b].w; v += items[b].v; pick.push(items[b].id);
        }
      }
      var feas = w <= Wcap;
      if (feas && v > bestV) { bestV = v; bestMask = mask; }
      rows.push({ mask: mask, bits: mask.toString(2).padStart(4, '0'), pick: pick.length ? '{' + pick.join(',') + '}' : '{}', w: w, v: v, feas: feas });
    }

    var steps = [];
    var runBestVal = -1, runBestMask = -1;
    for (var idx = 0; idx < rows.length; idx++) {
      var cur = rows[idx];
      var isNewBest = cur.feas && cur.v > runBestVal;
      if (isNewBest) { runBestVal = cur.v; runBestMask = cur.mask; }
      var tbl = '<table class="data-tbl ltr" style="max-width:480px;font-size:0.78rem;"><thead><tr><th>Bits</th><th>Subset</th><th>Weight</th><th>Value</th><th>Status</th></tr></thead><tbody>';
      var start = Math.max(0, idx - 6);
      for (var r = start; r <= idx; r++) {
        var rw = rows[r];
        var cls = !rw.feas ? 'row-bad' : (rw.mask === runBestMask ? 'row-amb' : '');
        var stLbl = !rw.feas ? 'OVER >16' : (rw.mask === runBestMask ? 'BEST SO FAR' : 'OK');
        tbl += '<tr class="' + cls + '"><td><code>' + rw.bits + '</code></td><td>' + rw.pick + '</td><td>' + rw.w + '</td><td>$' + rw.v + '</td><td>' + stLbl + '</td></tr>';
      }
      tbl += '</tbody></table><div class="why-line">تم فحص ' + (idx + 1) + ' من أصل 16 مجموعة جزئية (2^4) · أفضل قيمة حتى الآن: $' + Math.max(0, runBestVal) + '</div>';
      steps.push({
        l: 3,
        t: 'المجموعة <span class="step-code">' + cur.bits + ' = ' + cur.pick + '</span>: الوزن ' + cur.w + '، القيمة $' + cur.v + ' — ' + (!cur.feas ? '<strong>غير ممكنة (> 16)!</strong>' : (isNewBest ? '<strong>أفضل حل حتى الآن!</strong>' : 'ممكنة.')),
        h: tbl,
        vars: [['subset', cur.pick], ['weight', cur.w + '/16'], ['value', '$' + cur.v], ['bestSoFar', '$' + Math.max(0, runBestVal)]],
        sfx: !cur.feas ? 'miss' : (isNewBest ? 'hit' : 'compare'),
        pitch: idx / 16,
        ask: (idx === 6 || idx === 14) ? {
          prompt: 'المجموعة ' + cur.pick + ' وزنها ' + cur.w + ' وقيمتها $' + cur.v + ' (السعة W = 16): ما حالتها؟',
          options: ['ممكنة وتحدّث أفضل قيمة', 'غير ممكنة (تتجاوز السعة 16)'],
          ans: cur.feas ? 0 : 1,
          why: cur.feas ? 'وزنها ' + cur.w + ' <= 16 وقيمتها $' + cur.v + ' أعلى من كل ما سبق.' : 'وزنها ' + cur.w + ' > 16 فتُرفض فوراً مهما كانت قيمتها.'
        } : null
      });
    }
    var summary = '<table class="data-tbl ltr" style="max-width:500px;font-size:0.78rem;"><thead><tr><th>Subset</th><th>Weight</th><th>Value</th><th>Result</th></tr></thead><tbody>';
    rows.forEach(function (rw) {
      var c = !rw.feas ? 'row-bad' : (rw.mask === bestMask ? 'row-ok' : '');
      summary += '<tr class="' + c + '"><td>' + rw.pick + '</td><td>' + rw.w + '</td><td>$' + rw.v + '</td><td>' + (!rw.feas ? 'Infeasible' : (rw.mask === bestMask ? 'OPTIMAL' : 'Feasible')) + '</td></tr>';
    });
    summary += '</tbody></table>';
    steps.push({
      l: 5,
      t: 'انتهى البحث الشامل (16 مجموعة = 2^4). الحل الأمثل (L3-S019): <span class="step-code">{2, 3}</span> بوزن 15 وقيمة <strong>$80</strong>. التعقيد Theta(2^n).',
      h: summary,
      vars: [['optimal', '{2, 3}'], ['weight', '15/16'], ['value', '$80'], ['order', 'Theta(2^n)']],
      sfx: 'done'
    });
    return steps;
  }

  /* ==========================================================================
     20. asgn — Assignment Problem 4x4 (L3-S020..S021)
     ========================================================================== */
  function engineAsgn() {
    var C = [
      [9, 2, 7, 8],
      [6, 4, 3, 7],
      [5, 8, 1, 8],
      [7, 6, 9, 4]
    ];
    var all = perms([0, 1, 2, 3]);
    var bestCost = Infinity, bestPerm = null;
    var steps = [];

    function drawMat(p, final) {
      var h = '<div class="mat-grid" style="grid-template-columns:56px repeat(4,42px);">';
      h += '<div class="mat-cell hd"></div><div class="mat-cell hd">J1</div><div class="mat-cell hd">J2</div><div class="mat-cell hd">J3</div><div class="mat-cell hd">J4</div>';
      for (var r = 0; r < 4; r++) {
        h += '<div class="mat-cell hd">P' + r + '</div>';
        for (var c = 0; c < 4; c++) {
          var sel = p && p[r] === c;
          h += '<div class="mat-cell' + (sel ? (final ? ' ok' : ' cur') : '') + '">' + C[r][c] + '</div>';
        }
      }
      return h + '</div><div class="why-line ltr">Best so far: ' + (bestPerm ? '(' + bestPerm.map(function (x) { return x + 1; }).join(',') + ') = ' + bestCost : '-') + '</div>';
    }

    steps.push({
      l: 1,
      t: 'مسألة التخصيص 4×4 (L3-S020): عدد التباديل الكامل <span class="step-code">4! = 24</span> تبديلاً.',
      h: drawMat(null, false),
      vars: [['n', 4], ['perms', '0/24'], ['bestCost', 'inf']],
      sfx: 'compare',
      ask: {
        prompt: 'كم عدد التباديل الكلي لمسألة التخصيص n×n عند n = 4 وما تعقيد البحث الشامل لها؟',
        options: ['4! = 24 وتكلفة Theta(n!)', '(4-1)! = 6 وتكلفة Theta((n-1)!)', '2^4 = 16 وتكلفة Theta(2^n)'],
        ans: 0,
        why: 'في Assignment نجرّب كل التباديل الكاملة للوظائف n! = 24 (وبديلها الأسرع Hungarian O(n^3)).'
      }
    });

    for (var i = 0; i < all.length; i++) {
      var p = all[i];
      var cost = 0, parts = [];
      for (var r = 0; r < 4; r++) { cost += C[r][p[r]]; parts.push(C[r][p[r]]); }
      var improved = cost < bestCost;
      if (improved) { bestCost = cost; bestPerm = p.slice(); }
      var p1 = '(' + p.map(function (x) { return x + 1; }).join(', ') + ')';
      steps.push({
        l: 3,
        t: 'تبديل ' + (i + 1) + '/24: <span class="step-code">' + p1 + '</span> = ' + parts.join(' + ') + ' = <strong>' + cost + '</strong>' + (improved ? ' — <strong>أقل تكلفة حتى الآن!</strong>' : ''),
        h: drawMat(p, false),
        vars: [['perm', (i + 1) + '/24'], ['assign', p1], ['cost', cost], ['bestCost', bestCost]],
        sfx: improved ? 'hit' : 'compare',
        pitch: i / 24
      });
    }

    steps.push({
      l: 5,
      t: 'الحل الأمثل (L3-S021): <span class="step-code">(2, 1, 3, 4) = 2 + 6 + 1 + 4 = 13</span>. التعقيد Theta(n!)، والبديل الأسرع: Hungarian Method O(n^3).',
      h: drawMat(bestPerm, true),
      vars: [['optimal', '(2,1,3,4)'], ['minCost', 13], ['faster', 'Hungarian O(n^3)']],
      sfx: 'done'
    });
    return steps;
  }

  window.ALGO_ENGINES = {
    seq: engineSeq,
    sum: engineSum,
    asym: engineAsym,
    cross: engineCross,
    loops: engineLoops,
    max: engineMax,
    uniq: engineUniq,
    mat: engineMat,
    fact: engineFact,
    rcnt: engineRcnt,
    hanoi: engineHanoi,
    fib: engineFib,
    inf: engineInf,
    sel: engineSel,
    mt: engineMt,
    poly: enginePoly,
    cp: engineCp,
    tsp: engineTsp,
    knap: engineKnap,
    asgn: engineAsgn
  };
})();
