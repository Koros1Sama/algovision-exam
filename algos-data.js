/* ==============================================================================
   AlgoVision — Exam Data (Dr. Heba Al-Marwai · Theory Scope · 2026-12-20)
   Original AlgoVision: Eng. Mohammed Al-La'sani
   Exam Edition & Refinements: Abdulrahman Al-Mikhlafi
   Scope: Ch2 (L1) + Ch3 (L2) + Ch4 Brute Force & Exhaustive Search (L3)
   Zero Emojis · Western Digits 0-9 Only · Verified Telegram Links
   ============================================================================== */
(function () {
  'use strict';

  var TG = 'https://t.me/c/2333768205/3662';

  window.ALGO_EXAM_DATA = {
    CREDITS: {
      original: 'المهندس محمد اللعساني',
      enhanced: 'عبدالرحمن المخلافي',
      examDate: '20 ديسمبر 2026 · الساعة 8:00 صباحاً · المدرج',
      scope: 'Ch2 (التحليل والنمو) + Ch3 (التكرار والعودية) + Ch4 (Brute Force & Exhaustive Search)'
    },

    STUDY_PATH: [
      'sum', 'asym', 'cross', 'loops', 'fact', 'hanoi', 'fib', 'sel', 'mt', 'poly', 'tsp', 'knap', 'asgn'
    ],

    SOURCES: [
      { label: 'توبك المادة الرسمي (3.2)', file: 'CS25 · Topic 3662', url: TG },
      { label: 'الفصل الثاني (L1 · 49 شريحة)', file: 'Lecture 2 (1).ppt', url: TG + '/3685' },
      { label: 'الفصل الثالث (L2 · 28 شريحة)', file: 'Lecture 3.pptx', url: TG + '/3792' },
      { label: 'الفصل الرابع (L3 · 22 شريحة)', file: 'Lecture 4 (2).ppt', url: TG + '/3886' },
      { label: 'سبورة المضروب (T(n)=T(n-1)+1)', file: 'رسالة #3790', url: TG + '/3790' },
      { label: 'سبورة هانوي (M(n)=2M(n-1)+1)', file: 'ألبوم #3841', url: TG + '/3841' },
      { label: 'جدول العلاقات التكرارية السريعة', file: 'رسالة #3857', url: TG + '/3857' },
      { label: 'سبورة Brute Force (Selection/NOT/Poly)', file: 'ألبوم #3859', url: TG + '/3859' },
      { label: 'ملخص اللجنة م6 (String Match)', file: 'رسالة #3885', url: TG + '/3885' },
      { label: 'إشعار نطاق وموعد الاختبار', file: 'رسالة #3888', url: TG + '/3888' }
    ],

    GROUPS: [
      { id: 'L1', label: 'Ch2 · L1 (Lecture 2 (1).ppt) — أساسيات التحليل والنمو التقاربي' },
      { id: 'L2', label: 'Ch3 · L2 (Lecture 3.pptx) — التكرار مقابل العودية والعلاقات' },
      { id: 'L3b', label: 'Ch4 · L3 (Lecture 4 (2).ppt) — القوة الغاشمة (Brute Force)' },
      { id: 'L3e', label: 'Ch4 · L3 (Lecture 4 (2).ppt) — البحث الشامل (Exhaustive Search)' }
    ],

    ALGOS: [
      /* ==================== L1: Chapter 2 (5) ==================== */
      {
        id: 'seq',
        group: 'L1',
        name: 'Sequential Search (البحث الخطي)',
        short: 'Seq Search',
        chapterBadge: 'L1 · Ch2',
        time: 'Theta(n)',
        space: 'Theta(1)',
        ref: 'L1-S014',
        codeRef: 'L1-S014',
        url: TG + '/3685',
        hasRandom: true,
        analogy: 'البحث عن مفتاح في صف من الصناديق المغلقة واحداً تلو الآخر من البداية حتى تجده أو تنتهي الصناديق.',
        desc: 'يفحص العناصر بالتسلسل. عند افتراض وجود المفتاح K داخل المصفوفة، تكون أفضل حالة مقارنة واحدة، والمتوسطة (n+1)/2، والأسوأ n مقارنة.',
        code: [
          'ALGORITHM SequentialSearch(A[0..n-1], K)',
          '  i <- 0',
          '  while i < n and A[i] != K do',
          '    i <- i + 1',
          '  if i < n return i',
          '  else return -1'
        ],
        eq: [
          'Best Case: C_best(n) = 1  -> Omega(1)',
          'Avg Case (K in A): C_avg(n) = (n + 1) / 2  -> Theta(n)',
          'Worst Case: C_worst(n) = n  -> O(n)'
        ],
        tip: 'انتبه في الاختبار للشرط: صيغة المتوسط (n+1)/2 تفترض أن العنصر موجود فعلاً في المصفوفة باحتمال متساوٍ لكل موقع.'
      },
      {
        id: 'sum',
        group: 'L1',
        name: 'Sum(A, N) — العدّ الدقيق 5N + 3',
        short: 'Sum 5N+3',
        chapterBadge: 'L1 · Ch2',
        time: 'Theta(N)',
        space: 'Theta(1)',
        ref: 'L1-S017',
        codeRef: 'L1-S015..S018',
        url: TG + '/3685',
        analogy: 'عدّ كل خطوة بدقة كما يفعل عدّاد الكهرباء قبل حذف الثوابت في التحليل التقاربي.',
        desc: 'تشتق الدكتورة عدّ العمليات الدقيق لخوارزمية جمع عناصر المصفوفة وتصل إلى f(N) = 5N + 3، ثم تثبت أن الحد المسيطر هو N.',
        code: [
          'int s = 0;                  // step 1 (once)',
          'for (int i = 0; i < N; i++) // step 2 (once) + steps 3,4 (N times)',
          '  s = s + A[i];             // steps 5,6,7: A[i], +, = (3N times)',
          'return s;                   // step 8 (once) => Total = 5N + 3'
        ],
        eq: [
          'Once (steps 1, 2, 8): s=0, i=0, return s  => 3',
          'Per iteration (steps 3..7): i<N, i++, A[i], +, =  => 5N',
          'Exact Slide Formula: f(N) = 5N + 3  (L1-S017)',
          'Drop lower terms & constants => Theta(N)'
        ],
        tip: 'احفظ الصيغة الحرفية من الشريحة L1-S017: f(N) = 5N + 3. عند N=1000 تساوي 5003 ويشكّل الحد 5N أكثر من 99.9% من الزمن.'
      },
      {
        id: 'asym',
        group: 'L1',
        name: 'Big-O / Big-Omega / Big-Theta',
        short: 'O / Omega / Theta',
        chapterBadge: 'L1 · Ch2',
        time: 'Asymptotic',
        space: 'Bounds',
        ref: 'L1-S025..S030',
        codeRef: 'L1-S025..S030',
        url: TG + '/3685',
        analogy: 'Big-O سقف لا يتجاوزه المنحنى، وBig-Omega أرضية لا ينزل تحتها، وBig-Theta ممرّ محصور بين سقف وأرضية.',
        desc: 'إثبات الحدود التقاربية بإيجاد الثوابت الموجبة c وn0 ابتداءً من نقطة ما. يعرض المحاكي أمثلة الشرائح نفسها مع تنبيه أخطاء السلايدات.',
        code: [
          'Big-O:     0 <= f(n) <= c * g(n)            for all n >= n0',
          'Big-Omega: f(n) >= c * g(n)                 for all n >= n0',
          'Big-Theta: c2 * g(n) <= f(n) <= c1 * g(n)   for all n >= n0',
          '// Verify inequality numerically at n = n0, n0+1, ...'
        ],
        eq: [
          'O (L1-S025):     2n + 10 <= 3n       (c = 3, n0 = 10)',
          'Omega (L1-S027): 40 sin(n) + 4n^2 >= 3n^2   (c = 3, n0 = 7)',
          'Theta (L1-S030): 3n^2 <= 40 sin(n) + 4n^2 <= 5n^2 (c2=3, c1=5, n0=7)'
        ],
        caveat: 'تصحيح خطأين في السلايدات: في L1-S027 كُتب ∈ O(N^2) تحت تعريف Omega والصواب ∈ Ω(N^2). وفي L1-S030 عُكست قيمتا c1 وc2: الصحيح c2 = 3 (الحد الأدنى) وc1 = 5 (الحد الأعلى).',
        tip: 'في Big-Theta دائماً تحقّق أن c2 <= c1 لأن c2 يضرب الحد السفلي وc1 يضرب الحد العلوي.'
      },
      {
        id: 'cross',
        group: 'L1',
        name: 'نقاط التقاطع (Crossover Points)',
        short: 'Crossovers',
        chapterBadge: 'L1 · Ch2',
        time: 'Comparison',
        space: 'Proof',
        ref: 'L1-S034..S035',
        codeRef: 'L1-S033..S035',
        url: TG + '/3685',
        analogy: 'عدّاء بطيء يبدأ متقدماً بمسافة كبيرة، لكن العدّاء الأسرع يلحقه عند نقطة معينة ثم يختفي أمامه.',
        desc: 'يوضح لماذا لا تكفي الثوابت الصغيرة للحكم على الأداء عند القيم الكبيرة لـ n: مقارنة 100n^2 مقابل 5n^3 ومقارنة 3N مقابل 0.05N^2.',
        code: [
          'Case A: 100 * n^2 = 5 * n^3   => n = 20  (both = 40,000)',
          'Case B: 3 * N     = 0.05 * N^2 => N = 60 (both = 180)',
          '// Before crossover: higher-order function can look faster!',
          '// After crossover: lower-order function wins forever.'
        ],
        eq: [
          '100n^2 / 5n^3 = 20 / n  => equal at n = 20',
          '3N / 0.05N^2 = 60 / N   => equal at N = 60',
          'As n -> infinity, lower growth class always dominates'
        ],
        tip: 'سؤال كلاسيكي: متى تتفوّق 100n^2 على 5n^3؟ ابتداءً من n > 20 (ويتساويان تماماً عند n = 20 وقيمتهما 40,000).'
      },
      {
        id: 'loops',
        group: 'L1',
        name: 'قواعد تحليل الحلقات (Loop Rules)',
        short: 'Loop Rules',
        chapterBadge: 'L1 · Ch2',
        time: 'O(1)..O(n^2)',
        space: 'Theta(1)',
        ref: 'L1-S041..S048',
        codeRef: 'L1-S041..S048',
        url: TG + '/3685',
        analogy: 'حساب عدد الدقات داخل الساعة: حلقة ثابتة تعطي O(1)، حلقتان مستقلتان ضرب، وتابعة تعطي مجموع غاوس.',
        desc: 'يغطي كافة قواعد تحليل الشرائح L1-S041..S048: الحلقة الثابتة (تصحيح O(100))، حلقة while في L1-S043، الحلقات المتداخلة المستقلة والتابعة، قاعدة الجمع للتسلسل L1-S046، وقاعدة الشرط if/else في L1-S048، مع نمط القسمة اللوغاريتمي.',
        code: [
          'L1-S042 (Const):  for (j = 0; j < 100; j++)        // O(100) -> O(1)',
          'L1-S043 (While):  while (!done) { res*=n; n--; }   // N iters -> O(N)',
          'L1-S044 (Indep):  for j=0..N-1: for k=N..1         // N * N = O(N^2)',
          'L1-S045 (Depend): for j=0..N-1: for k=0..j-1       // Gauss = O(N^2)',
          'L1-S046 (Seq):    O(N^2) + O(N) + O(1)             // Sum Rule = O(N^2)',
          'L1-S048 (If/Els): if (c) O(N); else O(N^2);        // Max Rule = O(N^2)',
          'Bonus (Halving):  while (k > 1) k = k / 2          // O(log2 N)'
        ],
        eq: [
          'Product Rule (L1-S042): O(100) simplifies to O(1)',
          'Nested Dependent (L1-S045): 0+1+...+(N-1) = N(N-1)/2 in O(N^2)',
          'Sum Rule (L1-S046): O(N^2) + O(N) + O(1) = O(N^2)',
          'Conditional (L1-S048): max(O(N), O(N^2)) = O(N^2)'
        ],
        caveat: 'تنبيه خطأ مطبعي (L1-S042): كُتب في الشريحة O(100) لحلقة حدّها ثابت 100، والتبسيط التقاربي الصحيح هو O(1).',
        tip: 'في حلقة القسمة على 2، عدد التكرارات ينمو لوغاريتمياً log2(n) وليس خطياً.'
      },

      /* ==================== L2: Chapter 3 (8) ==================== */
      {
        id: 'max',
        group: 'L2',
        name: 'MaxElement (أكبر عنصر)',
        short: 'MaxElement',
        chapterBadge: 'L2 · Ch3',
        time: 'Theta(n)',
        space: 'Theta(1)',
        ref: 'L2-S005',
        codeRef: 'L2-S005',
        url: TG + '/3792',
        hasRandom: true,
        analogy: 'حامل كأس يمرّ على بقية اللاعبين واحداً تلو الآخر؛ إن كان أحدهم أقوى أخذ الكأس.',
        desc: 'أبسط مثال لتحليل الخوارزميات غير العودية: العملية الأساسية هي المقارنة A[i] > maxval وتُنفّذ دائماً n - 1 مرة.',
        code: [
          'ALGORITHM MaxElement(A[0..n-1])',
          '  maxval <- A[0]',
          '  for i <- 1 to n - 1 do',
          '    if A[i] > maxval',
          '      maxval <- A[i]',
          '  return maxval'
        ],
        eq: [
          'Basic op: comparison A[i] > maxval',
          'C(n) = Sum_{i=1..n-1} 1 = n - 1',
          'Best = Avg = Worst = n - 1  => Theta(n)'
        ],
        tip: 'تذكّر: لا فرق بين أفضل وأسوأ حالة هنا؛ يجب المرور على كل عنصر للتأكد أنه لا يوجد ما هو أكبر.'
      },
      {
        id: 'uniq',
        group: 'L2',
        name: 'UniqueElements (تفرّد العناصر)',
        short: 'UniqueElements',
        chapterBadge: 'L2 · Ch3',
        time: 'O(n^2)',
        space: 'Theta(1)',
        ref: 'L2-S006',
        codeRef: 'L2-S006',
        url: TG + '/3792',
        hasRandom: true,
        analogy: 'مقارنة كل ضيف مع من بعده في القائمة؛ أول ما ترى اسماً مكرراً توقف فوراً وتقول لا.',
        desc: 'يفحص إن كانت جميع عناصر المصفوفة مختلفة. توجد حالة أفضل مبكرة عند تطابق A[0] وA[1]، وحالة أسوأ عندما تكون العناصر كلها فريدة.',
        code: [
          'ALGORITHM UniqueElements(A[0..n-1])',
          '  for i <- 0 to n - 2 do',
          '    for j <- i + 1 to n - 1 do',
          '      if A[i] = A[j] return false',
          '  return true'
        ],
        eq: [
          'Best Case: A[0] == A[1]  => 1 comparison, Omega(1)',
          'Worst Case: C(n) = Sum_{i=0..n-2} (n - 1 - i)',
          'C_worst(n) = n(n - 1) / 2  => Theta(n^2)'
        ],
        tip: 'عدد الأزواج الفريدة في مصفوفة طولها n هو n(n-1)/2، وهو نفس قانون Closest-Pair!'
      },
      {
        id: 'mat',
        group: 'L2',
        name: 'Matrix Multiplication (ضرب المصفوفات)',
        short: 'Matrix Mult',
        chapterBadge: 'L2 · Ch3',
        time: 'Theta(n^3)',
        space: 'Theta(n^2)',
        ref: 'L2-S007',
        codeRef: 'L2-S007',
        url: TG + '/3792',
        analogy: 'كل خلية C[i,j] هي ناتج جمع ضرب صفّ i من المصفوفة الأولى في عمود j من الثانية.',
        desc: 'ثلاث حلقات متداخلة لحساب ضرب مصفوفتين مربعتين n×n. العملية الأساسية هي الضرب وتُنفّذ n^3 مرة.',
        code: [
          'ALGORITHM MatrixMultiplication(A, B)',
          '  for i <- 0 to n - 1 do',
          '    for j <- 0 to n - 1 do',
          '      C[i, j] <- 0.0',
          '      for k <- 0 to n - 1 do',
          '        C[i, j] <- C[i, j] + A[i, k] * B[k, j]',
          '  return C'
        ],
        eq: [
          'M(n) = Sum_{i=0..n-1} Sum_{j=0..n-1} Sum_{k=0..n-1} 1',
          'M(n) = n * n * n = n^3  => Theta(n^3)'
        ],
        caveat: 'تصحيح خطأ مطبعي (L2-S007): كرّرت الشريحة رمز i مرتين في المجموع الثلاثي Σ_i Σ_i Σ_k، والصواب أن يكون الدليل الأوسط j.'
      },
      {
        id: 'fact',
        group: 'L2',
        name: 'Factorial: عودي vs تكراري (L2-S015 & S021)',
        short: 'fact(4) vs Loop',
        chapterBadge: 'L2 · Ch3',
        time: 'Theta(n)',
        space: 'O(n) vs O(1)',
        ref: 'L2-S013..S021',
        codeRef: 'L2-S015 & L2-S021',
        url: TG + '/3792',
        analogy: 'في العودية صفّ أشخاص ينتظر كل واحد جواب الذي بعده (مكدس O(n))؛ أما في الحلقة فشخص واحد يضرب بمتغيّر واحد (O(1)).',
        desc: 'مقارنة جنباً إلى جنب بين مكدس التنفيذ العودي (L2-S015) والحلقة التكرارية (L2-S021)؛ كلاهما Theta(n) زمنياً لكن التكرار يوفّر الذاكرة بـ O(1).',
        code: [
          'int factRec(int n) {            // Recursion: O(n) stack',
          '  if (n == 0) return 1;         // base case',
          '  return n * factRec(n - 1);    // push frame & wait',
          '}',
          'int factIter(int n) {           // Iteration [L2-S021]: O(1) space',
          '  int res = 1;',
          '  for (int i = n; i > 0; i--) res = res * i;',
          '  return res;',
          '}'
        ],
        eq: [
          'M(n) = M(n - 1) + 1,   M(0) = 0',
          'M(n) = n multiplications  => Theta(n)',
          'Total calls for fact(n) = n + 1  (fact(4) => 5 calls)',
          'Stack Space: Recursion Theta(n) vs Iteration Theta(1)'
        ],
        tip: 'في سبورة #3790 طبّقت الدكتورة الإبدال التراجعي على T(n) = T(n-1) + 1 لإثبات أنها O(n). انتبه: كُتب السطر العام T(n-1)+i سهواً والصحيح T(n-i)+i.'
      },
      {
        id: 'rcnt',
        group: 'L2',
        name: 'Recursive Search & Count',
        short: 'Rec Count',
        chapterBadge: 'L2 · Ch3',
        time: 'Theta(n)',
        space: 'Theta(n)',
        ref: 'L2-S016..S018',
        codeRef: 'L2-S018',
        url: TG + '/3792',
        analogy: 'افحص العنصر الأول فقط، ثم سلّم بقية المصفوفة لنسخة أصغر من الدالة، وأضف 1 إذا طابق الهدف.',
        desc: 'يدعم المثالين معاً من الشرائح: Recursive Find (L2-S017) الذي يتوقف عند أول تطابق ويرجع الفهرس أو -1، وRecursive Count (L2-S018) الذي يكمل للنهاية ويجمع النتائج أثناء الرجوع.',
        code: [
          '// [L2-S018] Count: accumulates result while unwinding',
          'int countNumber(int[] arr, int start, int end, int num) {',
          '  int result = 0;',
          '  if (start == end) return result;     // base case -> 0',
          '  if (arr[start] == num) result++;     // local 0 or 1',
          '  result += countNumber(arr, start+1, end, num);',
          '  return result;',
          '}',
          '// [L2-S017] Find: if (index==len) return -1; if (arr[i]==x) return i;'
        ],
        eq: [
          'T(n) = T(n - 1) + c,   T(0) = 1',
          'Time: Theta(n)  |  Stack Space: Theta(n)'
        ],
        tip: 'تذكّر الفرق بين L2-S017 (Recursive Find: يرجع الفهرس أو -1 ويتوقف عند أول تطابق) وL2-S018 (Count: يستمر للنهاية ليعد كل التكرارات).'
      },
      {
        id: 'hanoi',
        group: 'L2',
        name: 'Towers of Hanoi (أبراج هانوي)',
        short: 'Hanoi',
        chapterBadge: 'L2 · Ch3',
        time: 'Theta(2^n)',
        space: 'Theta(n)',
        ref: 'L2-S022..S023',
        codeRef: 'L2-S023',
        url: TG + '/3841',
        analogy: 'لنقل كومة من n قرصاً: انقل n-1 للأوتاد المساعد، انقل الأكبر للهدف، ثم أعد n-1 فوقه.',
        desc: 'أشهر علاقة تكرارية أسّية في المادة: M(n) = 2M(n-1) + 1 مع M(1) = 1، وحلّها المغلق 2^n - 1. لاحظ الفرق بين حالة الأساس n=1 وخطأ السبورة.',
        code: [
          'ALGORITHM Hanoi(n, src, dst, aux)',
          '  if n == 1: move disk 1 from src to dst; return',
          '  Hanoi(n - 1, src, aux, dst)     // 1st recursive call',
          '  move disk n from src to dst     // +1 move',
          '  Hanoi(n - 1, aux, dst, src)     // 2nd recursive call'
        ],
        eq: [
          'M(n) = 2M(n - 1) + 1,   M(1) = 1',
          'Expand: 2^k M(n-k) + Sum_{j=0..k-1} 2^j',
          'At k = n-1: 2^(n-1)*1 + (2^(n-1) - 1) = 2^n - 1',
          'n=1->1, n=2->3, n=3->7, n=4->15, n=5->31  => Theta(2^n)'
        ],
        caveat: 'تصحيح خطأ السبورة (#3841): كُتب مجموع السلسلة الهندسية Sum_{k=0..n-1} 2^k = 2^(n-1) والصحيح هو 2^n - 1 (تحقق عند n=3: 1+2+4 = 7 = 2^3 - 1).',
        tip: 'تعقيد الوقت أسّي Theta(2^n)، أما ذاكرة المكدس فهي خطية Theta(n) فقط لأن أقصى عمق للاستدعاء هو n.'
      },
      {
        id: 'fib',
        group: 'L2',
        name: 'Fibonacci: عودية O(2^n) vs تكرارية O(n)',
        short: 'Fib Tree',
        chapterBadge: 'L2 · Ch3',
        time: 'O(2^n) vs O(n)',
        space: 'O(n) vs O(1)',
        ref: 'L2-S025..S028',
        codeRef: 'L2-S026..S028',
        url: TG + '/3792',
        analogy: 'موظف يسأل نفسه نفس السؤال عشرات المرات بلا دفتر ملاحظات، بينما التكراري يكتب آخر رقمين فقط فيصل بخط مستقيم.',
        desc: 'تركّز الدكتورة على فشل العودية الساذجة في فيبوناتشي بسبب إعادة حساب نفس الفروع (تظهر باللون الأحمر). هذه المقارنة تختلف عن DP غير الداخلة بالاختبار.',
        code: [
          'int fibRec(int n) {            // Naive Recursive: O(2^n)',
          '  if (n <= 1) return n;',
          '  return fibRec(n-1) + fibRec(n-2);',
          '}',
          'int fibIter(int n) {           // Iterative: O(n), O(1) space',
          '  if (n <= 1) return n;',
          '  int a = 0, b = 1;',
          '  for (i = 2; i <= n; i++) { c = a + b; a = b; b = c; }',
          '  return b;',
          '}'
        ],
        eq: [
          'T(n) = T(n-1) + T(n-2) + c',
          'Since T(n-2) <= T(n-1): T(n) <= 2T(n-1) + c',
          'Upper Bound Proof (L2-S028): T(n) in O(2^n)',
          'Iterative loop: n-1 iterations => Theta(n), Theta(1) space'
        ],
        tip: 'في الاختبار: التقييم الدقيق لفيبوناتشي العودية هو Theta(phi^n) والحد العلوي الذي تثبته الشريحة L2-S028 هو O(2^n).'
      },
      {
        id: 'inf',
        group: 'L2',
        name: 'Infinite Recursion & Stack Overflow',
        short: 'Stack Overflow',
        chapterBadge: 'L2 · Ch3',
        time: 'Non-terminating',
        space: 'Overflow',
        ref: 'L2-S024',
        codeRef: 'L2-S024',
        url: TG + '/3792',
        analogy: 'شخص يصعد درجاً بلا نهاية ولا يتوقف أبداً حتى تمتلئ كل الغرف بالدفاتر وتنهار الطاولة.',
        desc: 'يُظهر مثال الشريحة L2-S024 حرفياً: استدعاء الدالة لنفس القيمة n بدلاً من مشكلة أصغر (n-1) يجعلها لا تصل أبداً لحالة الأساس وتنهار بخطأ Stack Overflow.',
        code: [
          'int bad(int n) {',
          '  if (n == 0) return 1;    // unreachable when n != 0!',
          '  return bad(n);           // BUG: n never gets smaller',
          '}'
        ],
        eq: [
          'Requirement 1: Base case must exist',
          'Requirement 2: Recursive step must move closer to base case',
          'Missing progress => Stack Overflow (memory exhaustion)'
        ],
        tip: 'في L2-S011 تلخّص الشريحة متطلبات العودية: حالة أساس، وحالة عودية تصغّر المشكلة وتضمن الوصول لحالة الأساس.'
      },

      /* ==================== L3b: Chapter 4 Brute Force (4) ==================== */
      {
        id: 'sel',
        group: 'L3b',
        name: 'Selection Sort (الترتيب بالاختيار)',
        short: 'Selection Sort',
        chapterBadge: 'L3 · Ch4',
        time: 'Theta(n^2)',
        space: 'Theta(1)',
        ref: 'L3-S004..S005',
        codeRef: 'L3-S003..S005',
        url: TG + '/3886',
        hasRandom: true,
        analogy: 'في كل جولة امسح الباقي للبحث عن أصغر بطاقة، ثم بدّلها مع أول موضع غير مرتّب.',
        desc: 'يعمل مباشرة على مثال الشريحة [7, 5, 4, 2] أو مثال كشف عدم الاستقرار [4a, 4b, 2]. عدد المقارنات دائماً n(n-1)/2 مهما كان ترتيب المدخلات.',
        code: [
          'ALGORITHM SelectionSort(A[0..n-1])',
          '  for i <- 0 to n - 2 do',
          '    min <- i',
          '    for j <- i + 1 to n - 1 do',
          '      if A[j] < A[min] min <- j',
          '    swap A[i] and A[min]'
        ],
        eq: [
          'C(n) = Sum_{i=0..n-2} (n - 1 - i) = n(n - 1) / 2',
          'Best = Avg = Worst = Theta(n^2)',
          'Swaps: at most n - 1  (Theta(n))  |  In-place: YES (Theta(1))'
        ],
        caveat: 'تصحيح خطأ الشريحة (L3-S005): طُبع أن Stability: yes، لكن Selection Sort القياسي المعتمد على التبديل غير مستقر (UNSTABLE). جرّب زر [4a, 4b, 2] لترى كيف ينعكس ترتيب 4a و4b إلى [2, 4b, 4a].',
        tip: 'مثال السلايد [7, 5, 4, 2]: بعد i=0 يصبح [2, 5, 4, 7]، وبعد i=1 يصبح [2, 4, 5, 7]، وبعد i=2 يبقى [2, 4, 5, 7] (6 مقارنات).'
      },
      {
        id: 'mt',
        group: 'L3b',
        name: 'Brute-Force String Matching',
        short: 'String Match',
        chapterBadge: 'L3 · Ch4',
        time: 'O(nm)',
        space: 'Theta(1)',
        ref: 'L3-S006..S009',
        codeRef: 'L3-S007',
        url: TG + '/3886',
        analogy: 'تحريك مسطرة شفافة عليها النمط P فوق النص T خانةً بخانة من اليسار حتى تتطابق كل الحروف.',
        desc: 'يقارن النمط P (طوله m) مع كل إزاحة صالحة i في النص T (طوله n) من 0 إلى n-m. يدعم أمثلة السلايد والسبورة #3862 مباشرة.',
        code: [
          'ALGORITHM BruteForceStringMatch(T[0..n-1], P[0..m-1])',
          '  for i <- 0 to n - m do',
          '    j <- 0',
          '    while j < m and P[j] == T[i + j] do',
          '      j <- j + 1',
          '    if j == m return i',
          '  return -1          // MUST be outside the for loop!'
        ],
        eq: [
          'Number of alignments: n - m + 1',
          'Worst Case (T=aaa...ah, P=aaah): m(n - m + 1) in O(nm)',
          'Avg Case on natural text: Theta(n)',
          'Board #3862: NOBODY_NOTICE / NOT => match at index 7'
        ],
        caveat: 'تصحيح خطأ السبورة #3861/#3862 وملخص اللجنة (م6 ص3): وضع return -1 داخل حلقة for يوقف الخوارزمية فوراً بعد أول فشل عند i=0. الصحيح وضعها خارج الحلقة كما في L3-S007.',
        tip: 'في مثال L3-S008: النمط 001011 يطابق عند الفهرس 15، وكلمة happy تطابق عند الفهرس 31.'
      },
      {
        id: 'poly',
        group: 'L3b',
        name: 'Polynomial Evaluation (تقييم كثيرة الحدود)',
        short: 'Polynomial',
        chapterBadge: 'L3 · Ch4',
        time: 'O(n^2) vs O(n)',
        space: 'Theta(1)',
        ref: 'L3-S010..S011',
        codeRef: 'L3-S010..S011',
        url: TG + '/3886',
        analogy: 'الطريقة الساذجة تعيد حساب x^i من الصفر في كل حدّ؛ المحسّنة تبني القوى بالتراكم، وهورنر يطوي الأقواس.',
        desc: 'يطبّق مثال السبورة #3859: p(x) = 5x^3 + 4x^2 + x + 3 عند x = 5 والناتج 733، مع مقارنة الطرق الثلاث.',
        code: [
          '// Naive O(n^2): recompute power = x^i from scratch',
          'p = 0; for i = n downto 0:',
          '  power = 1; for j = 1 to i: power *= x',
          '  p += a[i] * power',
          '// Improved Right-to-Left O(n) [L3-S011]:',
          'p = a[0]; power = 1',
          'for i = 1 to n: power *= x; p += a[i] * power',
          '// Horner O(n): p = a[n]; for i = n-1 downto 0: p = p*x + a[i]'
        ],
        eq: [
          'Naive: M(n) = Sum_{i=0..n} (i + 1) = (n+1)(n+2)/2 in Theta(n^2)',
          'Improved (L3-S011): 2n multiplications in Theta(n)',
          'Horner Rule: n multiplications + n additions in Theta(n)',
          'Board #3864: 5(125) + 4(25) + 5 + 3 = 625 + 100 + 8 = 733'
        ],
        tip: 'مقارنة مهمة جداً في الاختبار: Improved تحتاج 2n ضربة بينما Horner تحتاج n ضربات فقط (كلاهما Theta(n)).'
      },
      {
        id: 'cp',
        group: 'L3b',
        name: 'Closest-Pair Problem (أقرب نقطتين)',
        short: 'Closest Pair',
        chapterBadge: 'L3 · Ch4',
        time: 'Theta(n^2)',
        space: 'Theta(1)',
        ref: 'L3-S012..S013',
        codeRef: 'L3-S013',
        url: TG + '/3886',
        hasRandom: true,
        analogy: 'قس المسافة بين كل نقطتين في المستوى واحفظ أصغر مسافة تراها (بدون جذر تربيعي لتسريع الحساب).',
        desc: 'يقارن كل زوج (i, j) حيث i < j لتفادي التكرار. يبدأ بـ dmin = infinity، وله n(n-1)/2 زوجاً، وتلمّح الدكتورة أن Divide & Conquer يخفضها إلى O(n log n).',
        code: [
          'ALGORITHM BruteForceClosestPair(P[1..n])',
          '  dmin <- infinity',
          '  for i <- 1 to n - 1 do',
          '    for j <- i + 1 to n do',
          '      d <- sqrt((x[i]-x[j])^2 + (y[i]-y[j])^2)',
          '      if d < dmin: dmin <- d; pair <- (i, j)',
          '  return dmin'
        ],
        eq: [
          'Pairs checked: n(n - 1) / 2  => Theta(n^2)',
          'Optimization: compare squared distances d^2 (skip sqrt)',
          'Faster paradigm (note in slides): Divide & Conquer O(n log n)'
        ],
        tip: 'استخدام d^2 بدلاً من sqrt(d^2) يحافظ على ترتيب المقارنة ويلغي حساب الجذر التربيعي لكنه لا يغيّر الرتبة Theta(n^2).'
      },

      /* ==================== L3e: Chapter 4 Exhaustive Search (3) ==================== */
      {
        id: 'tsp',
        group: 'L3e',
        name: 'Traveling Salesman Problem (TSP)',
        short: 'TSP (4 cities)',
        chapterBadge: 'L3 · Ch4',
        time: 'Theta((n-1)!)',
        space: 'Theta(n)',
        ref: 'L3-S016..S017',
        codeRef: 'L3-S016..S017',
        url: TG + '/3886',
        analogy: 'بائع يبدأ من المدينة a ويزور جميع المدن مرة واحدة فقط ثم يعود إلى a بأقل تكلفة ممكنة.',
        desc: 'يطابق رسم السلايد L3-S016 بحذافيره: 4 مدن (a, b, c, d)، 6 جولات ممكنة بعد تثبيت البداية عند a، والحل الأمثل a->b->c->d->a بتكلفة 17 (وعكسها).',
        code: [
          'ALGORITHM TSP_Exhaustive(G, start = a)',
          '  bestCost <- infinity',
          '  for each permutation p of remaining (n - 1) cities:',
          '    cost <- tourLength([a, ...p, a])',
          '    if cost < bestCost: bestCost <- cost; bestTour <- p',
          '  return bestTour, bestCost'
        ],
        eq: [
          'Edges: ab=2, ac=8, ad=5, bc=3, bd=4, cd=7',
          'Fixed start => (n - 1)! = 3! = 6 tours (3 distinct undirected)',
          'Optimal: a -> b -> c -> d -> a = 2 + 3 + 7 + 5 = 17',
          'Reverse identical tour: a -> d -> c -> b -> a = 17'
        ],
        tip: 'في الرسم غير الموجّه تتساوى كل جولة مع عكسها، لذا عدد الجولات المميزة هو (n-1)!/2 لكن التعقيد يبقى Theta((n-1)!).'
      },
      {
        id: 'knap',
        group: 'L3e',
        name: '0/1 Knapsack (حقيبة الظهر)',
        short: 'Knapsack W=16',
        chapterBadge: 'L3 · Ch4',
        time: 'Theta(2^n)',
        space: 'Theta(n)',
        ref: 'L3-S018..S019',
        codeRef: 'L3-S018..S019',
        url: TG + '/3886',
        analogy: 'مسافر أمامه 4 أغراض وحقيبة سعتها 16؛ يجرّب كل التشكيلات الممكنة (أخذ=1 أو ترك=0) لاختيار الأعلى قيمة.',
        desc: 'يفحص جميع المجموعات الجزئية الـ 16 (من 0000 إلى 1111) من مثال السلايد L3-S018..S019: السعة W=16 والحل الأمثل {2, 3} بوزن 15 وقيمة $80.',
        code: [
          'ALGORITHM Knapsack_Exhaustive(w, v, W)',
          '  bestVal <- 0; bestSet <- {}',
          '  for each subset S of {1..n} (2^n bit vectors):',
          '    if totalWeight(S) <= W and totalValue(S) > bestVal:',
          '      bestVal <- totalValue(S); bestSet <- S',
          '  return bestSet, bestVal'
        ],
        eq: [
          'n = 4 items => 2^4 = 16 subsets (incl. empty set {})',
          'Infeasible (>16): {1,2,3}=17, {1,3,4}=17, {2,3,4}=20, {1,2,3,4}=22',
          'Optimal feasible: {2, 3} => weight 5+10=15 <= 16, value $30+$50=$80'
        ],
        tip: 'لا تنس المجموعة الخالية {} ضمن عدد المجموعات الجزئية 2^n! في n=4 يوجد 16 مجموعة جزئية (وليس 15).'
      },
      {
        id: 'asgn',
        group: 'L3e',
        name: 'Assignment Problem (مسألة التخصيص)',
        short: 'Assignment 4x4',
        chapterBadge: 'L3 · Ch4',
        time: 'Theta(n!)',
        space: 'Theta(n)',
        ref: 'L3-S020..S021',
        codeRef: 'L3-S020..S021',
        url: TG + '/3886',
        analogy: 'توزيع 4 أشخاص على 4 وظائف (شخص لكل وظيفة) بأقل تكلفة إجمالية ممكنة من مصفوفة التكاليف.',
        desc: 'يستخدم مصفوفة 4×4 من السلايد L3-S020..S021 (الأشخاص 0..3 والوظائف 1..4). يفحص التباديل الـ 24 كاملة ويُبرز التبديل الأمثل (2, 1, 3, 4) = 13.',
        code: [
          'ALGORITHM Assignment_Exhaustive(C[0..n-1, 0..n-1])',
          '  bestCost <- infinity',
          '  for each permutation p of jobs (n! total):',
          '    cost <- Sum_{i=0..n-1} C[i, p[i]]',
          '    if cost < bestCost: bestCost <- cost; bestPerm <- p',
          '  return bestPerm, bestCost'
        ],
        eq: [
          'Total permutations: n! = 4! = 24',
          'Sample (1,2,3,4): 9 + 4 + 1 + 4 = 18',
          'Optimal (2,1,3,4): 2 + 6 + 1 + 4 = 13',
          'Faster exact algorithm: Hungarian Method O(n^3)'
        ],
        tip: 'فرّق بين المسائل الثلاث في الامتحان: TSP = Theta((n-1)!)، Knapsack = Theta(2^n)، Assignment = Theta(n!).'
      }
    ],

    TYPOS: [
      {
        source: 'L1-S027 (Big-Omega)',
        shown: '40 sin(N) + 4N^2 ∈ O(N^2)',
        fix: 'الرمز الصحيح هو ∈ Ω(N^2) لأن المثال يشرح الحد السفلي (c = 3, n0 = 7).',
        url: TG + '/3685'
      },
      {
        source: 'L1-S030 (Big-Theta)',
        shown: 'c2·g(n) <= f(n) <= c1·g(n) ثم ذُكر c1 = 3, c2 = 5',
        fix: 'القيمتان معكوستان؛ الصحيح c2 = 3 (الحد السفلي) وc1 = 5 (الحد العلوي) عند N0 = 7.',
        url: TG + '/3685'
      },
      {
        source: 'L1-S042 (Constant Loop)',
        shown: 'for (j = 0; j < 100; j++) -> O(100)',
        fix: 'كل حدّ ثابت يُبسَّط تقاربياً إلى O(1).',
        url: TG + '/3685'
      },
      {
        source: 'L2-S007 (Matrix Mult)',
        shown: 'تكرار الدليل i مرتين في المجموع الثلاثي Σ_i Σ_i Σ_k',
        fix: 'الدليل الأوسط للحلقة الثانية هو j وليس i.',
        url: TG + '/3792'
      },
      {
        source: 'السبورة #3790 (Linear Recurrence)',
        shown: 'T(n-1) + i في السطر العام قبل التعويض النهائي',
        fix: 'الصحيح هو T(n-i) + i بحيث عند i = n يصبح T(n-n) + n = T(0) + n = n.',
        url: TG + '/3790'
      },
      {
        source: 'السبورة #3841 (Hanoi)',
        shown: 'Sum_{k=0}^{n-1} 2^k = 2^(n-1)',
        fix: 'المجموع الهندسي الدقيق هو 2^n - 1 (مثال n=3: 1+2+4 = 7 = 2^3 - 1).',
        url: TG + '/3841'
      },
      {
        source: 'L3-S005 (Selection Sort)',
        shown: 'Stability: yes',
        fix: 'Selection Sort القياسي المعتمد على التبديل غير مستقر (UNSTABLE). المثال المضاد: [4a, 4b, 2] -> [2, 4b, 4a].',
        url: TG + '/3886'
      },
      {
        source: 'السبورة #3861/#3862 وملخص م6 ص3 (String Match)',
        shown: 'وضع else return -1 داخل حلقة for i',
        fix: 'يجب وضع return -1 خارج حلقة for (كما في L3-S007)، وإلا ستعود الدالة -1 فور فشل i = 0.',
        url: TG + '/3861'
      }
    ],

    QUIZ: [
      {
        q: 'عند مقارنة 100n^2 مع 5n^3، عند أي قيمة يتساوى الطرفان وتبدأ 100n^2 تصبح أسرع؟',
        ref: 'L1-S034',
        options: ['n = 10', 'n = 20', 'n = 50', 'n = 60'],
        ans: 1,
        why: '100n^2 = 5n^3 => n = 20 (وكلاهما يساوي 40,000 عند n = 20). أما n = 60 فهي تقاطع 3N مع 0.05N^2.'
      },
      {
        q: 'ما صيغة عدّ الخطوات الدقيقة لخوارزمية Sum(A, N) في الشريحة L1-S017؟',
        ref: 'L1-S017',
        options: ['5N + 3', '3N + 5', '2N + 1', 'N^2 + 3'],
        ans: 0,
        why: 'تحسب الشريحة L1-S017 الدالة f(N) = 5N + 3 ثم تختزلها إلى Theta(N).'
      },
      {
        q: 'إذا حصلت على حاسوب أسرع 10 مرات، كيف يتغيّر أكبر حجم مدخل يمكن حله لخوارزمية O(2^n)؟',
        ref: 'L1-S049',
        options: ['10N', '3.16N', 'N + 3.32 تقريباً', 'N^10'],
        ans: 2,
        why: 'بسبب النمو الأسّي، 2^(N\') = 10 * 2^N  =>  N\' = N + log2(10) ≈ N + 3.32 عنصر إضافي فقط!'
      },
      {
        q: 'في تعريف Big-Theta للدالة f(n) = 40 sin(n) + 4n^2، ما القيمتان الصحيحتان للثابتين c2 (سفلي) وc1 (علوي)؟',
        ref: 'L1-S030',
        options: ['c2 = 5 وc1 = 3', 'c2 = 3 وc1 = 5', 'c2 = 4 وc1 = 40', 'c2 = 1 وc1 = 2'],
        ans: 1,
        why: 'يجب أن يتحقق c2*g(n) <= f(n) <= c1*g(n)، فالأصغر c2 = 3 والأكبر c1 = 5 ابتداءً من n0 = 7 (عكستهما الشريحة بالخطأ).'
      },
      {
        q: 'ما الناتج الدقيق للمجموع الهندسي Sum_{k=0}^{n-1} 2^k الذي يظهر في حل أبراج هانوي؟',
        ref: 'L2-S023 · #3841',
        options: ['2^(n-1)', '2^n - 1', '2^n + 1', 'n * 2^(n-1)'],
        ans: 1,
        why: 'المجموع هو 2^n - 1 (عند n=3 يكون 1+2+4 = 7). ما كُتب على السبورة 2^(n-1) خطأ مطبعي.'
      },
      {
        q: 'كم مرة تُستدعى دالة fact() عند حساب fact(4) مع حالة الأساس n == 0؟',
        ref: 'L2-S015',
        options: ['3 استدعاءات', '4 استدعاءات', '5 استدعاءات', '6 استدعاءات'],
        ans: 2,
        why: 'fact(4) -> fact(3) -> fact(2) -> fact(1) -> fact(0): إجمالي 5 استدعاءات و4 عمليات ضرب.'
      },
      {
        q: 'هل خوارزمية Selection Sort القياسية المعتمدة على التبديل (Swap) مستقرة (Stable)؟',
        ref: 'L3-S005',
        options: ['نعم، مستقرة دائماً', 'نعم، عند عدم وجود تكرار فقط', 'مستقرة في أفضل حالة فقط', 'لا، غير مستقرة (Unstable)'],
        ans: 3,
        why: 'رغم طباعة Stability: yes في الشريحة L3-S005 خطأً، فإن تبديل العنصر البعيد قد يقفز بعنصر مساوٍ كما في [4a, 4b, 2] -> [2, 4b, 4a].'
      },
      {
        q: 'عند أي فهرس (0-based) يطابق النمط NOT النص NOBODY_NOTICE من السبورة #3862؟',
        ref: 'سبورة #3862',
        options: ['الفهرس 7', 'الفهرس 6', 'الفهرس 8', 'لا يوجد تطابق'],
        ans: 0,
        why: 'الأحرف: 0:N 1:O 2:B 3:O 4:D 5:Y 6:_ 7:N 8:O 9:T 10:I 11:C 12:E. التطابق يبدأ عند 7.'
      },
      {
        q: 'في مثال حقيبة الظهر L3-S018 (W = 16)، ما المجموعة المثلى وقيمتها؟',
        ref: 'L3-S019',
        options: ['{1, 3} بوزن 12 وقيمة $70', '{1, 2, 3} بوزن 17 وقيمة $100', '{2, 3} بوزن 15 وقيمة $80', '{1, 2, 4} بوزن 12 وقيمة $60'],
        ans: 2,
        why: '{1, 2, 3} وزنها 17 > 16 فهي غير ممكنة. أفضل حل ممكن هو {2, 3}: الوزن 5+10=15 والقيمة $30+$50=$80.'
      },
      {
        q: 'ما ترتيب التعقيد لمسائل البحث الشامل الثلاث (TSP, Knapsack, Assignment) على التوالي؟',
        ref: 'L3-S017..S021',
        options: [
          'Theta(n!), Theta(2^n), Theta((n-1)!)',
          'Theta(2^n), Theta(n!), Theta((n-1)!)',
          'Theta((n-1)!), Theta(n!), Theta(2^n)',
          'Theta((n-1)!), Theta(2^n), Theta(n!)'
        ],
        ans: 3,
        why: 'في TSP نثبّت نقطة البداية فالتعقيد Theta((n-1)!)، وKnapsack مجموعات جزئية Theta(2^n)، وAssignment تباديل كاملة Theta(n!).'
      }
    ]
  };
})();
