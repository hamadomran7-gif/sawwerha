/* امتثالي: «فاتورتي» التجريبية (البند 134). يحوّل نص البيع إلى بنود في مولّد الفاتورة القائم (invoice.js)، ويحفظ بيانات المنشأة
   ودفتر العملاء وسجل الفواتير في متصفح المستخدم وحده (localStorage). لا يرسل إلى الخادم إلا رمز المسجّل بعد كل فاتورة نُزّلت أو طُبعت،
   ليُعدّ عددها (‎/api/fatoorati/use‎)، بلا محتوى الفاتورة ولا اسم العميل ولا مبلغ. */
(function(){
  /*PARSE-START*/
  var STOP = ['عدد', 'كمية', 'بسعر', 'سعر', 'بقيمة', 'بمبلغ', 'x', '×', '@', 'qty', 'at', 'for', 'price'];
  var ORG = /^ل(شركة|مؤسسة|محل|محلات|مطعم|مكتب|متجر|مصنع|ورشة|السيد|السادة|الأخ|الاخ)/;
  var LEAD = /^(?:بعت|بعنا|بيع|بعتُ|فاتورة|فاتوره|sold|sale|invoice)$/i;
  var CUR = /^(?:درهم|دراهم|درهماً|درهما|د\.إ|aed|dhs|dh|dirhams?)$/i;
  var UNITW = /^(?:بمجموع|المجموع|مجموع|إجمالي|الإجمالي|الاجمالي|total|each|per|للواحد|للواحدة|للحبة|للقطعة|للكرتون|للعلبة|للكيس|للكيلو|للمتر|للساعة|لليوم|للوحدة)$/i;
  function digits(s){
    return String(s || '').replace(/[٠-٩]/g, function(c){ return String(c.charCodeAt(0) - 0x0660); })
      .replace(/[۰-۹]/g, function(c){ return String(c.charCodeAt(0) - 0x06F0); })
      .replace(/٫/g, '.').replace(/٬/g, ',');
  }
  function num(s){ var x = parseFloat(s); return isFinite(x) ? x : 0; }
  function r2(x){ return Math.round((x + Number.EPSILON) * 100) / 100; }
  function parse(text){
    var t = digits(text).replace(/[\r\n]+/g, '، ').replace(/\s+/g, ' ').trim();
    var out = { buyer: '', trn: '', items: [] };
    var m = t.match(/(?:^|\D)(\d{15})(?!\d)/);
    if (m) { out.trn = m[1]; t = t.replace(m[1], ' ').replace(/\s+/g, ' ').trim(); }
    // العميل: «لشركة …» أو «لـ …» أو «إلى …» أو «to …» حتى أول رقم أو كلمة كمية أو سعر أو فاصلة
    var w = t.split(' '), from = -1, first = '';
    for (var i = 0; i < w.length; i++) {
      var x = w[i];
      if (ORG.test(x)) { from = i + 1; first = x.slice(1); break; }
      if (/^لـ./.test(x)) { from = i + 1; first = x.slice(2); break; }
      if (/^(?:لـ|ل|إلى|الى|للعميل|للزبون|to)$/i.test(x)) { from = i + 1; break; }
    }
    if (from > -1) {
      var name = first ? [first] : [], j = from;
      for (; j < w.length && name.length < 6; j++) {
        var y = w[j], bare = y.replace(/[،,:;.]+$/, '');
        if (/\d/.test(y) || STOP.indexOf(bare.toLowerCase()) > -1 || /^ب(?:ـ|\d)/.test(y) || /^و\d/.test(y)) break;
        name.push(bare);
        if (bare !== y) { j++; break; }
      }
      out.buyer = name.join(' ').trim();
      w.splice(from - 1, j - from + 1);
      t = w.join(' ');
    }
    // البنود: تُفصل بالفاصلة أو «+» أو «و» قبل رقم
    var segs = t.split(/\s*(?:[،,+;]|\sو(?=\s?\d))\s*/);
    segs.forEach(function(s){
      s = s.replace(/^و\s?/, '').split(' ').filter(function(x){ return !LEAD.test(x); }).join(' ').trim();
      if (!/\d/.test(s)) return;
      var price = null, pAt = -1, pm = s.match(/(?:بـ\s?|ب(?=\d)|بسعر\s?|سعر\s?|بقيمة\s?|بمبلغ\s?|@\s?|\bat\s|\bfor\s|\bprice\s)(\d+(?:\.\d+)?)/i);
      if (pm) { price = num(pm[1]); pAt = pm.index; }
      var head = pAt > -1 ? s.slice(0, pAt) : s;
      var nums = head.match(/\d+(?:\.\d+)?/g) || [];
      var qty = 1;
      if (price === null) {
        var all = s.match(/\d+(?:\.\d+)?/g) || [];
        if (all.length >= 2) { qty = num(all[0]); price = num(all[1]); }
        else if (all.length === 1) {
          var after = s.slice(s.indexOf(all[0]) + all[0].length).trim().split(' ')[0] || '';
          if (CUR.test(after.replace(/[.،,]+$/, ''))) price = num(all[0]); else { qty = num(all[0]); price = 0; }
        }
        head = s;
      } else if (nums.length) qty = num(nums[0]);
      if (qty <= 0) qty = 1;
      if (price && /(?:المجموع|مجموع|إجمالي|الإجمالي|الاجمالي|بمجموع|كلها|الكل|\btotal\b|in total)/i.test(s) && !/(?:لل(?:واحد|واحدة|حبة|قطعة|كرتون|علبة|كيس|كيلو|متر|ساعة|يوم)|للوحدة|\beach\b|\bper\b)/i.test(s)) price = r2(price / qty);
      var desc = head.replace(/\d+(?:\.\d+)?/g, ' ').split(' ').filter(function(x){
        var b = x.replace(/[.،,:;]+$/, '');
        return b && !CUR.test(b) && STOP.indexOf(b.toLowerCase()) < 0 && !UNITW.test(b) && !/^(?:بـ|ب|و|of|qty|x|×)$/i.test(b);
      }).join(' ').trim();
      out.items.push({ desc: desc || 'بند', qty: qty, price: price || 0, rate: /(?:بدون ضريبة|معفى|معفاة|صفري|0%|zero[- ]rated)/i.test(s) ? 0 : 5 });
    });
    return out;
  }
  /*PARSE-END*/
  window.__fq = { parse: parse };

  var form = document.getElementById('ig-form');
  if (!form || !window.__ig) return;
  function $(id){ return document.getElementById(id); }
  function load(k, d){ try { var v = localStorage.getItem('fatoorati.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v){ try { localStorage.setItem('fatoorati.' + k, JSON.stringify(v)); } catch (e) { /* التخزين غير متاح: تعمل الصفحة بلا حفظ */ } }
  function fire(el){ el.dispatchEvent(new Event('input', { bubbles: true })); }
  function setVal(id, v){ var el = $(id); if (el && v !== undefined && v !== null) { el.value = v; fire(el); } }

  // رمز المسجّل: من الرابط ‎?t=‎ أو من التسجيل في هذا المتصفح
  var qt = (location.search.match(/[?&]t=([a-f0-9]{16,32})(?:&|$)/) || [])[1];
  if (qt) save('t', qt);
  var token = load('t', '');
  if (!/^[a-f0-9]{16,32}$/.test(token)) token = '';
  if (token) { $('fq-reg').hidden = true; $('fq-reg-ok').hidden = false; }

  // بيانات المنشأة ورقم الفاتورة التالي
  var seller = load('seller', {});
  if (seller.name && !$('ig-s-name').value) setVal('ig-s-name', seller.name);
  if (seller.addr && !$('ig-s-addr').value) setVal('ig-s-addr', seller.addr);
  if (seller.trn && !$('ig-s-trn').value) setVal('ig-s-trn', seller.trn);
  function nextNo(){ var n = load('seq', 1); return 'INV-' + new Date().getFullYear() + '-' + String(n).padStart(4, '0'); }
  if (!$('ig-no').value) setVal('ig-no', nextNo());

  // من النص إلى البنود
  function rows(){ return $('ig-items').querySelectorAll('.item'); }
  function setRow(row, it){
    var g = function(k){ return row.querySelector('[data-k="' + k + '"]'); };
    g('desc').value = it.desc; g('qty').value = String(it.qty); g('price').value = String(it.price); g('disc').value = '0'; g('rate').value = String(it.rate);
  }
  // سطر الحالة نفسه تحت عنوان «راجع فاتورتك» حتى يراه المستخدم بعد الانتقال إليه
  var msg2 = document.createElement('p'); msg2.className = 'note'; msg2.id = 'fq-msg2'; msg2.setAttribute('aria-hidden', 'true');
  $('ig-title').insertAdjacentElement('afterend', msg2);
  $('fq-go').addEventListener('click', function(){
    var p = parse($('fq-text').value), msg = $('fq-msg');
    if (!p.items.length) { msg.textContent = 'لم نجد بنداً بكمية وسعر. اكتب مثلاً: «بعت لشركة الندى 10 كراتين ماء بـ12 درهم».'; return; }
    while (rows().length < p.items.length) $('ig-add').click();
    var rs = rows();
    for (var i = rs.length - 1; i >= p.items.length; i--) { var del = rs[i].querySelector('[data-del]'); if (del) del.click(); }
    rs = rows();
    p.items.forEach(function(it, k){ setRow(rs[k], it); });
    var book = load('buyers', {}), known = p.buyer ? book[p.buyer.toLowerCase()] : null;
    if (p.buyer) setVal('ig-b-name', p.buyer);
    setVal('ig-b-addr', known ? known.addr : '');
    setVal('ig-b-trn', p.trn || (known ? known.trn : ''));
    if (!$('ig-no').value) setVal('ig-no', nextNo());
    fire(form);
    var need = [];
    if (!$('ig-s-name').value || !$('ig-s-addr').value || !$('ig-s-trn').value) need.push('بيانات منشأتك (مرة واحدة)');
    if (!$('ig-b-name').value) need.push('اسم العميل');
    if (!$('ig-b-addr').value) need.push('عنوان العميل');
    if (p.items.some(function(it){ return !it.price; })) need.push('سعر كل بند');
    var k = p.items.length, cnt = k === 1 ? 'بنداً واحداً' : k === 2 ? 'بندين' : k <= 10 ? k + ' بنود' : k + ' بنداً';
    msg.textContent = msg2.textContent = 'ملأنا ' + cnt + (p.buyer ? ' للعميل «' + p.buyer + '»' : '') + '. راجعها أدناه' + (need.length ? '، وأكمل: ' + need.join('، ') + '.' : '، ثم نزّل الفاتورة.');
    $('ig-title').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // بعد كل فاتورة نُزّلت أو طُبعت: حفظ المنشأة والعميل والسجل، ورقم تالٍ، وعدّاد المسجّل
  function issued(){
    var d = window.__ig.read();
    if (d.type !== 'invoice' || window.__ig.missing(d).length) return;
    save('seller', { name: d.s.name, addr: d.s.addr, trn: d.s.trn });
    var book = load('buyers', {});
    if (d.b.name) { book[d.b.name.toLowerCase()] = { addr: d.b.addr, trn: d.b.trn }; save('buyers', book); }
    var t = window.__ig.calc(d.items).t, hist = load('history', []);
    hist = hist.filter(function(h){ return h.no !== d.no; });
    hist.unshift({ no: d.no, date: d.date, buyer: d.b.name, net: t.net, vat: t.vat, total: t.total });
    save('history', hist.slice(0, 500));
    if (d.no === nextNo()) { save('seq', load('seq', 1) + 1); setTimeout(function(){ setVal('ig-no', nextNo()); }, 1500); }
    draw();
    if (token) {
      try { fetch('/api/fatoorati/use', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: token }) }).catch(function(){}); } catch (e) { /* العدّ قياس لا خدمة */ }
    }
  }
  $('ig-pdf').addEventListener('click', issued, true);
  $('ig-print').addEventListener('click', issued, true);

  // السجل والملخص الشهري
  function money(x){ return Number(x || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function cell(tr, v, cls){ var td = document.createElement('td'); td.textContent = v; if (cls) td.className = cls; tr.appendChild(td); }
  function months(hist){
    var g = {};
    hist.forEach(function(h){ var k = String(h.date || '').slice(0, 7) || '—'; g[k] = g[k] || { n: 0, net: 0, vat: 0, total: 0 }; g[k].n++; g[k].net = r2(g[k].net + h.net); g[k].vat = r2(g[k].vat + h.vat); g[k].total = r2(g[k].total + h.total); });
    return Object.keys(g).sort().reverse().map(function(k){ return [k, g[k]]; });
  }
  function draw(){
    var hist = load('history', []), ml = $('fh-month'), hl = $('fh-list');
    ml.textContent = ''; hl.textContent = '';
    if (!hist.length) { var e1 = document.createElement('tr'), e2 = document.createElement('tr'); cell(e1, 'لا فواتير بعد.'); cell(e2, 'لا فواتير بعد.'); e1.firstChild.colSpan = 5; e2.firstChild.colSpan = 5; ml.appendChild(e1); hl.appendChild(e2); return; }
    months(hist).forEach(function(r){ var tr = document.createElement('tr'); cell(tr, r[0]); cell(tr, String(r[1].n), 'num'); cell(tr, money(r[1].net), 'num'); cell(tr, money(r[1].vat), 'num'); cell(tr, money(r[1].total), 'num'); ml.appendChild(tr); });
    hist.slice(0, 50).forEach(function(h){ var tr = document.createElement('tr'); cell(tr, h.no); cell(tr, h.date); cell(tr, h.buyer); cell(tr, money(h.vat), 'num'); cell(tr, money(h.total), 'num'); hl.appendChild(tr); });
  }
  $('fh-csv').addEventListener('click', function(){
    var hist = load('history', []), q = function(v){ return '"' + String(v === undefined ? '' : v).replace(/"/g, '""') + '"'; };
    var lines = [['الشهر', 'عدد الفواتير', 'الخاضع للضريبة', 'الضريبة', 'الإجمالي'].map(q).join(',')];
    months(hist).forEach(function(r){ lines.push([r[0], r[1].n, r[1].net, r[1].vat, r[1].total].map(q).join(',')); });
    lines.push('');
    lines.push(['الرقم', 'التاريخ', 'العميل', 'الخاضع للضريبة', 'الضريبة', 'الإجمالي'].map(q).join(','));
    hist.forEach(function(h){ lines.push([h.no, h.date, h.buyer, h.net, h.vat, h.total].map(q).join(',')); });
    var blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }), a = document.createElement('a'), url = URL.createObjectURL(blob);
    a.href = url; a.download = 'fatoorati-summary.csv'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){ URL.revokeObjectURL(url); }, 60000);
  });
  $('fh-clear').addEventListener('click', function(){ if (window.confirm('تمسح سجل الفواتير من هذا المتصفح؟ بيانات منشأتك ودفتر عملائك تبقى.')) { save('history', []); draw(); } });
  draw();
})();
