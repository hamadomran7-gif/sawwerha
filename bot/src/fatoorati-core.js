/* مولَّد آلياً بـ bot/scripts/build-fatoorati-core.mjs (البند 136)؛ لا تعدّله يدوياً: عدّل الموقع ثم أعد التوليد.
   المحلّل من emtithali/site/fatoorati.js والحساب من emtithali/site/invoice.js، كلٌّ في نطاقه. */
const P = (function(){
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
  return { parse: parse, digits: digits };
})();
const G = (function(){
  /*LOGIC-START*/
  function r2(x){ return Math.round((x + Number.EPSILON) * 100) / 100; }
  function calc(items){
    var t = { gross: 0, disc: 0, net: 0, vat: 0, total: 0 }, lines = [];
    items.forEach(function(it){
      var gross = r2(it.qty * it.price), disc = Math.min(r2(it.disc || 0), gross), net = r2(gross - disc), vat = r2(net * it.rate / 100);
      var l = { desc: it.desc, qty: it.qty, price: it.price, rate: it.rate, gross: gross, disc: disc, net: net, vat: vat, total: r2(net + vat) };
      lines.push(l);
      t.gross = r2(t.gross + gross); t.disc = r2(t.disc + disc); t.net = r2(t.net + net); t.vat = r2(t.vat + vat); t.total = r2(t.total + l.total);
    });
    return { lines: lines, t: t };
  }
  function digitsOnly(s){ return /^[0-9]*$/.test(s); }
  function missing(d){
    var m = [], inv = d.type === 'invoice';
    if (!d.s.name) m.push('sName');
    if (inv && !d.s.addr) m.push('sAddr');
    if (inv && !d.s.trn) m.push('sTrn');
    if (d.s.trn && !digitsOnly(d.s.trn)) m.push('sTrnDigits');
    if (inv && !d.b.name) m.push('bName');
    if (inv && !d.b.addr) m.push('bAddr');
    if (d.b.trn && !digitsOnly(d.b.trn)) m.push('bTrnDigits');
    if (inv && !d.no) m.push('no');
    if (!d.date) m.push('date');
    if (!d.items.some(function(it){ return it.desc && it.qty > 0 && it.price >= 0; })) m.push('items');
    if (d.items.some(function(it){ return it.disc > r2(it.qty * it.price); })) m.push('discTooBig');
    return m;
  }
  /*LOGIC-END*/
  return { calc: calc, missing: missing };
})();
export const parse = P.parse;
export const digits = P.digits;
export const calc = G.calc;
export const missing = G.missing;
