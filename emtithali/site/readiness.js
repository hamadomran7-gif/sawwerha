/* امتثالي: مدقق جاهزية الفوترة الإلكترونية (العربية والإنجليزية). يعمل في المتصفح فقط: لا يحفظ الإجابات ولا يرسلها. */
(function(){
  var EN = document.documentElement.lang === 'en';
  /*LOGIC-START*/
  var FEE = 5000, CAP = 50000;
  var PLANS = {
    sme:   { asp: [2027, 3, 31],  live: [2027, 7, 1] },
    large: { asp: [2026, 10, 30], live: [2027, 1, 1] },
    gov:   { asp: [2027, 3, 31],  live: [2027, 10, 1] }
  };
  var LISTED = { zoho: ['Zoho Books', '121988'], tally: ['TallyPrime', '162503'] };
  function mk(a){ return new Date(a[0], a[1] - 1, a[2]); }
  function sod(d){ return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function dayDiff(a, b){ return Math.round((sod(b) - sod(a)) / 86400000); }
  function monthsLate(last, today){
    var d = sod(last), t = sod(today);
    if (t <= d) return 0;
    var m = (t.getFullYear() - d.getFullYear()) * 12 + (t.getMonth() - d.getMonth());
    if (t.getDate() > d.getDate()) m += 1;
    return Math.max(1, m);
  }
  function fine(m){ return m <= 0 ? 0 : Math.min(CAP, FEE * m); }
  function assess(a, today){
    var p = PLANS[a.cat];
    var r = { cat: a.cat, asp: mk(p.asp), live: mk(p.live) };
    r.excluded = !!a.np && a.cat !== 'gov';
    r.inScope = !r.excluded && !!(a.b2b || a.b2g);
    r.aspDays = dayDiff(today, r.asp);
    r.liveDays = dayDiff(today, r.live);
    r.appointed = a.asp === 'yes';
    r.unsure = a.asp === 'unsure';
    r.late = r.inScope && !r.appointed ? monthsLate(r.asp, today) : 0;
    r.fineNow = fine(r.late);
    r.solution = !a.system ? '' : (a.system === 'manual' ? 'suite' : 'connect');
    r.api = a.volume === '500-5000' || a.volume === 'gt5000';
    r.listed = LISTED[a.system] || null;
    return r;
  }
  /*LOGIC-END*/
  if (!document.getElementById('rc-form')) return;

  var MAR = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  var MEN = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  function fmt(d){ return d.getDate() + ' ' + (EN ? MEN : MAR)[d.getMonth()] + ' ' + d.getFullYear(); }
  function num(n){ return n.toLocaleString('en-US'); }
  function plural(n, one, two, few, many){
    if (n === 1) return one;
    if (n === 2) return two;
    var m100 = n % 100;
    if (m100 >= 3 && m100 <= 10) return n + ' ' + few;
    return n + ' ' + many;
  }
  function days(n){ return EN ? n + (n === 1 ? ' day' : ' days') : plural(n, 'يوم واحد', 'يومان', 'أيام', 'يوماً'); }
  function months(n){ return EN ? n + (n === 1 ? ' month' : ' months') : plural(n, 'شهر واحد', 'شهران', 'أشهر', 'شهراً'); }
  var T = EN ? {
    inScope: 'In scope', outScope: 'Not in scope for now', exScope: 'Excluded',
    phase: { sme: 'Businesses with revenue below AED 50 million', large: 'Businesses with revenue of AED 50 million or more', gov: 'Government entities' },
    whyOut: 'Sales to individuals only, until a Ministerial Decision says otherwise',
    whyEx: 'Under Ministerial Decision 269 of 2026, while you are not required to register',
    left: function(n){ return n > 0 ? days(n) + ' left' : (n === 0 ? 'Today is the deadline' : 'Passed ' + days(-n) + ' ago'); },
    done: '✓ Provider appointed',
    fineSoon: 'If you miss the appointment deadline: AED 5,000, then AED 5,000 for each further month or part of a month, up to AED 50,000 in any 12 consecutive months.',
    fineLate: function(r){ return 'Your appointment deadline passed on ' + fmt(r.asp) + ' (' + days(-r.aspDays) + ' ago). Cabinet Decision 173 of 2026 treats not appointing a provider as a violation: AED 5,000, then AED 5,000 for each month or part of a month, up to AED 50,000 in any 12 consecutive months. It does not say from when the penalty is counted, so we do not assume it applies to you, or that it does not. Appoint your provider now and ask the Ministry of Finance or your provider about your position.' + (r.liveDays >= 0 ? ' The go-live date of ' + fmt(r.live) + ' still stands.' : ''); },
    fineLive: function(r){ return 'The same fines apply if you do not go live by ' + fmt(r.live) + ': AED 5,000, then AED 5,000 a month, up to AED 50,000 in any 12 consecutive months.'; },
    fineOut: 'No fine applies to sales to individuals for now.',
    fineEx: 'No late-appointment fine applies to excluded transactions.',
    stampEst: 'Estimate', stampDue: 'Check your status', stampNone: 'No fine now',
    steps: {
      outA: ['You do not need a provider now while all your sales are to individuals. ', ['Read why', '/b2c']],
      outB: 'If you start invoicing a business or a government entity, those transactions are in scope: run the check again.',
      exA: ['Ministerial Decision No. 269 of 2026 excludes “Business Transactions carried out by a natural person who is not a Taxable Person” (', ['text', 'https://mof.gov.ae/wp-content/uploads/2026/12/Ministerial-Decision-No.-269-of-2026-amending-MD-No.-243-of-2025-En.pdf'], '), and Ministerial Decision No. 243 of 2025 defines a Taxable Person as “Each Person that is registered or obligated to be registered for Tax purposes under the VAT Law” (', ['consolidated text', 'https://mof.gov.ae/wp-content/uploads/2026/12/Ministerial-Decision-No.-243-of-2025-and-its-amendments-%E2%80%93-Consolidated-version-En.pdf'], '). ', ['Details (Arabic)', '/vat-unregistered']],
      exB: 'If you are required to register for VAT, you are in scope even if you have not registered, and you are also in scope if you register voluntarily: untick the box in question 1 and run the check again.',
      unsure: 'First check your EmaraTax account, or ask your software provider, whether an Accredited Service Provider is appointed for your business.',
      suite: 'With manual or Excel invoices, accounting software that includes e-invoicing usually fits: it issues the invoice in the required format, sends it and reports it.',
      connect: 'With an existing system, a platform that connects it to an Accredited Service Provider usually fits, or your own software’s e-invoicing if it is on the Ministry of Finance list.',
      listed: function(l){ return l[0] + ' is on the Ministry of Finance list (accreditation number ' + l[1] + ').'; },
      api: 'At this volume, ask providers about an automatic connection (API) instead of manual entry.',
      compare: ['Compare accredited providers and request quotes, then sign the contract. ', ['Compare providers (Arabic)', '/#compare']],
      appoint: function(r){ return [r.aspDays < 0 ? 'The appointment deadline passed on ' + fmt(r.asp) + ': appoint the provider from your EmaraTax account now. ' : 'Appoint the provider from your EmaraTax account by ' + fmt(r.asp) + '. ', ['Steps (Arabic)', '/appoint-asp']]; },
      trn: ['Have your tax number ready: your TRN, or a Tax Identification Number if you are not VAT-registered. ', ['Details (Arabic)', '/vat-unregistered']],
      test: function(r){ return 'Agree with the provider how your data will be sent, and test the exchange ' + (r.liveDays > 0 ? 'before ' + fmt(r.live) : 'now') + '.'; },
      fields: ['Check that your invoices carry every mandatory field. ', ['Details (Arabic)', '/accounting-software']],
      golive: function(r){ return (r.liveDays < 0 ? 'The go-live deadline passed on ' + fmt(r.live) + ': start issuing through the provider now' : 'Start issuing through the provider by ' + fmt(r.live)) + ', and tell it about any change to your registered details.'; }
    }
  } : {
    inScope: 'خاضع للنظام', outScope: 'غير خاضع حالياً', exScope: 'معاملاتك مستثناة',
    phase: { sme: 'المنشآت التي يقل إيرادها عن 50 مليون درهم', large: 'المنشآت التي يبلغ إيرادها 50 مليون درهم أو أكثر', gov: 'الجهات الحكومية' },
    whyOut: 'مبيعاتك لأفراد فقط، إلى أن يصدر قرار من الوزير',
    whyEx: 'بالقرار الوزاري 269 لسنة 2026، ما دمت غير ملزم بالتسجيل',
    left: function(n){ return n > 0 ? 'باقٍ ' + days(n) : (n === 0 ? 'الموعد اليوم' : 'مضى الموعد منذ ' + days(-n)); },
    done: '✓ عيّنت المزوّد',
    fineSoon: 'إن فاتك موعد التعيين: 5,000 درهم، ثم 5,000 درهم عن كل شهر أو جزء منه يستمر فيه التأخير، بحد أقصى 50,000 درهم خلال أي 12 شهراً متتالية.',
    fineLate: function(r){ return 'انقضى موعد التعيين في ' + fmt(r.asp) + ' (منذ ' + days(-r.aspDays) + '). ويعدّ قرار مجلس الوزراء رقم 173 لسنة 2026 عدم تعيين المزوّد مخالفةً غرامتها 5,000 درهم، ثم 5,000 درهم عن كل شهر أو جزء منه، بحد أقصى 50,000 درهم خلال أي 12 شهراً متتالية، ولا يحدد تاريخ بدء احتسابها، فلا نجزم بسريانها عليك ولا بعدمه. عيّن مزوّدك الآن، واسأل وزارة المالية أو مزوّدك عن وضعك.' + (r.liveDays >= 0 ? ' وموعد التطبيق ' + fmt(r.live) + ' قائم.' : ''); },
    fineLive: function(r){ return 'الغرامة نفسها تسري إن لم تطبّق النظام في موعد أقصاه ' + fmt(r.live) + ': 5,000 درهم، ثم 5,000 درهم كل شهر، بحد أقصى 50,000 درهم خلال أي 12 شهراً متتالية.'; },
    fineOut: 'لا غرامة على البيع للأفراد حالياً.',
    fineEx: 'لا غرامة تأخر على معاملات مستثناة.',
    stampEst: 'تقدير', stampDue: 'تحقق من وضعك', stampNone: 'لا غرامة الآن',
    steps: {
      outA: ['لا يلزمك تعيين مزوّد الآن ما دامت مبيعاتك كلها لأفراد. ', ['اقرأ السبب', '/b2c']],
      outB: 'إن بدأت تصدر فاتورة لشركة أو جهة حكومية فأنت مشمول في تلك المعاملات، فأعد الفحص.',
      exA: ['استثنى القرار الوزاري رقم 269 لسنة 2026 «معاملات الأعمال التي يجريها الشخص الطبيعي الذي لا يكون خاضع للضريبة» (', ['نصه', 'https://mof.gov.ae/wp-content/uploads/2026/12/Ministerial-Decision-No.-269-of-2026-amending-MD-No.-243-of-2025-Ar.pdf'], ')، والخاضع للضريبة في القرار الوزاري 243 لسنة 2025 «كل شخص مسجل أو ملزم بالتسجيل لغايات الضريبة بموجب قانون ضريبة القيمة المضافة» (', ['النسخة الموحّدة', 'https://mof.gov.ae/wp-content/uploads/2026/12/Ministerial-Decision-No.-243-of-2025-and-its-amendments-%E2%80%93-Consolidated-version-Ar.pdf'], '). ', ['التفاصيل', '/vat-unregistered']],
      exB: 'إن لزمك التسجيل في ضريبة القيمة المضافة فأنت داخل النطاق ولو لم تسجّل، وكذلك إن سجّلت طوعاً: أزل العلامة من السؤال الأول وأعد الفحص.',
      unsure: 'تحقق أولاً من حسابك في «إمارات تاكس»، أو اسأل مزوّد برنامجك، هل عُيّن مزوّد خدمة معتمد لمنشأتك.',
      suite: 'من يصدر فواتيره يدوياً أو من Excel يناسبه غالباً برنامج محاسبة يتضمن الفوترة الإلكترونية: يصدر الفاتورة بالصيغة المعتمدة ويرسلها ويبلّغ بها.',
      connect: 'من لديه نظام قائم تناسبه غالباً منصة تربط نظامه بمزوّد معتمد، أو حل برنامجه نفسه إن كان مدرجاً في قائمة وزارة المالية.',
      listed: function(l){ return l[0] + ' مدرج في قائمة وزارة المالية برقم الاعتماد ' + l[1] + '.'; },
      api: 'مع هذا العدد من الفواتير اسأل المزوّدين عن الربط الآلي عبر واجهة برمجية (API) بدل الإدخال اليدوي.',
      compare: ['قارن المزوّدين المعتمدين واطلب عروض الأسعار، ثم وقّع العقد. ', ['قارن المزوّدين', '/#compare']],
      appoint: function(r){ return [r.aspDays < 0 ? 'انقضى موعد التعيين في ' + fmt(r.asp) + '، فعيّن المزوّد من حسابك في «إمارات تاكس» الآن. ' : 'عيّن المزوّد من حسابك في «إمارات تاكس» في موعد أقصاه ' + fmt(r.asp) + '. ', ['الخطوات', '/appoint-asp']]; },
      trn: ['جهّز رقمك الضريبي: رقم التسجيل، أو رقم تعريف ضريبي إن لم تكن مسجلاً. ', ['التفاصيل', '/vat-unregistered']],
      test: function(r){ return 'اتفق مع المزوّد على طريقة إرسال البيانات، واختبرا التبادل ' + (r.liveDays > 0 ? 'قبل ' + fmt(r.live) : 'الآن') + '.'; },
      fields: ['راجع أن فواتيرك تستخرج كل الحقول الإلزامية. ', ['التفاصيل', '/accounting-software']],
      golive: function(r){ return (r.liveDays < 0 ? 'انقضى موعد التطبيق في ' + fmt(r.live) + '، فابدأ الإصدار عبر المزوّد الآن' : 'ابدأ الإصدار عبر المزوّد في موعد أقصاه ' + fmt(r.live)) + '، وأبلغه بأي تغيير في بياناتك المسجلة لدى الهيئة.'; }
    }
  };

  function $(id){ return document.getElementById(id); }
  function val(name){ var el = document.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : ''; }
  function setPill(el, card, kind, text){
    el.className = 'pill' + (kind ? ' ' + kind : '');
    el.textContent = text;
    card.className = 'card' + (kind ? ' is-' + kind : '');
  }
  function step(list, part){
    var li = document.createElement('li');
    (typeof part === 'string' ? [part] : part).forEach(function(x){
      if (typeof x === 'string') { li.appendChild(document.createTextNode(x)); return; }
      var a = document.createElement('a'); a.href = x[1]; a.textContent = x[0]; li.appendChild(a);
    });
    list.appendChild(li);
  }
  function show(){
    var a = { cat: val('rc-cat') || 'sme', b2b: $('rc-b2b').checked, b2g: $('rc-b2g').checked, b2c: $('rc-b2c').checked,
              np: !!($('rc-np') && $('rc-np').checked),
              volume: $('rc-volume').value, system: $('rc-system').value, asp: val('rc-asp') || 'no' };
    if ($('rc-np-row')) $('rc-np-row').hidden = a.cat === 'gov';
    var r = assess(a, new Date());
    var s = T.steps, list = $('rc-steps');
    $('rc-status').textContent = r.excluded ? T.exScope : (r.inScope ? T.inScope : T.outScope);
    $('rc-phase').textContent = r.excluded ? T.whyEx : (r.inScope ? T.phase[r.cat] : T.whyOut);
    $('rc-c-asp').hidden = !r.inScope;
    $('rc-c-live').hidden = !r.inScope;
    $('rc-asp').textContent = fmt(r.asp);
    $('rc-live').textContent = fmt(r.live);
    if (r.appointed) setPill($('rc-asp-left'), $('rc-c-asp'), 'ok', T.done);
    else setPill($('rc-asp-left'), $('rc-c-asp'), r.aspDays < 0 ? 'late' : (r.aspDays <= 60 ? 'warn' : ''), T.left(r.aspDays));
    setPill($('rc-live-left'), $('rc-c-live'), r.liveDays < 0 ? 'late' : (r.liveDays <= 60 ? 'warn' : ''), T.left(r.liveDays));

    var stamp = $('rc-stamp');
    if (r.excluded) { $('rc-fine').textContent = T.fineEx; stamp.className = 'stamp ok'; stamp.textContent = T.stampNone; }
    else if (!r.inScope) { $('rc-fine').textContent = T.fineOut; stamp.className = 'stamp ok'; stamp.textContent = T.stampNone; }
    else if (r.appointed) { $('rc-fine').textContent = T.fineLive(r); stamp.className = 'stamp'; stamp.textContent = T.stampEst; }
    else if (r.late > 0) { $('rc-fine').textContent = T.fineLate(r); stamp.className = 'stamp late'; stamp.textContent = T.stampDue; }
    else { $('rc-fine').textContent = T.fineSoon; stamp.className = 'stamp'; stamp.textContent = T.stampEst; }

    list.textContent = '';
    if (r.excluded) { step(list, s.exA); step(list, s.exB); return; }
    if (!r.inScope) { step(list, s.outA); step(list, s.outB); return; }
    if (r.unsure) step(list, s.unsure);
    if (!r.appointed) {
      if (r.solution) step(list, s[r.solution] + (r.listed ? ' ' + s.listed(r.listed) : '') + (r.api ? ' ' + s.api : ''));
      step(list, s.compare);
      step(list, s.appoint(r));
      step(list, s.trn);
      step(list, s.test(r));
    } else {
      step(list, s.test(r));
      step(list, s.fields);
    }
    step(list, s.golive(r));
  }
  $('rc-form').addEventListener('change', show);
  $('rc-form').addEventListener('submit', function(e){ e.preventDefault(); });
  show();
})();
