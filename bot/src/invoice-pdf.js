/* «فاتورتي» عبر واتساب (البند 136): فاتورة ضريبية PDF تُكتب في العامل بلا مكتبات ولا خدمة خارجية.
   الخط مجموعة جزئية من DejaVu Sans مضمّنة في الملف (invoice-font.js)، والتشكيل العربي بأشكال العرض
   (FORMS وLAM_ALEF وJOIN المشتقة من unicodedata)، والترتيب المرئي للسطر تبسيط لخوارزمية الاتجاه الثنائي (UAX #9):
   السطر من اليمين إلى اليسار، ومقاطع اللاتينية والأرقام داخله من اليسار إلى اليمين.
   الحقول والتسميات والحساب كمولّد الفواتير في امتثالي (emtithali/site/invoice.js)، والحساب نفسه منقول منه (fatoorati-core.js). */
import { FONT, FORMS, LAM_ALEF, JOIN, FONT_B64 } from "./invoice-font.js";
import { calc } from "./fatoorati-core.js";

const W = 595.28, H = 841.89, M = 40, R = W - M, BOTTOM = 64;
const MIRROR = { 40: 41, 41: 40, 91: 93, 93: 91, 123: 125, 125: 123, 60: 62, 62: 60, 0xab: 0xbb, 0xbb: 0xab };
const L = {
  invoice: "فاتورة ضريبية", no: "رقم الفاتورة", date: "تاريخ الإصدار", supply: "تاريخ التوريد",
  seller: "المورّد", buyer: "العميل", trn: "الرقم الضريبي", idx: "#", desc: "الوصف", qty: "الكمية",
  price: "سعر الوحدة", disc: "الخصم", rate: "نسبة الضريبة", vat: "مبلغ الضريبة", total: "المبلغ",
  tGross: "المجموع", tDisc: "الخصم", tNet: "المبلغ الخاضع للضريبة", tVat: "ضريبة القيمة المضافة",
  tTotal: "الإجمالي المستحق", aed: "المبالغ بالدرهم الإماراتي", notes: "ملاحظات", page: "صفحة",
  of: "من", credit: "أُعدّت عبر «فاتورتي» في emtithali.com"
};

/* ---------- النص: التشكيل والترتيب المرئي والقياس ---------- */
function norm(s) {
  return String(s == null ? "" : s)
    .replace(/[‎‏‪-‮⁦-⁩]/g, "")
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06f0))
    .replace(/\s+/g, " ")
    .trim();
}
const jt = (cp) => JOIN[cp] || "U";

// من الترتيب المنطقي إلى أشكال العرض (المنفصل والأخير والأول والأوسط، ولام ألف)، والحركات لا تُرسم
export function shape(cps) {
  const out = [], n = cps.length, t = cps.map(jt);
  const prev = (i) => { for (let k = i - 1; k >= 0; k--) if (t[k] !== "T") return k; return -1; };
  const next = (i) => { for (let k = i + 1; k < n; k++) if (t[k] !== "T") return k; return -1; };
  for (let i = 0; i < n; i++) {
    if (t[i] === "T") continue;
    const cp = cps[i], p = prev(i), q = next(i), pj = p >= 0 && t[p] === "D";
    if (cp === 0x0644 && q >= 0 && LAM_ALEF[cps[q]]) {
      out.push(LAM_ALEF[cps[q]][pj ? 1 : 0]);
      i = q;
      continue;
    }
    const f = FORMS[cp];
    if (!f) { out.push(cp); continue; }
    const nj = t[i] === "D" && q >= 0 && (t[q] === "D" || t[q] === "R");
    const k = t[i] === "D" ? (pj && nj ? 3 : pj ? 1 : nj ? 2 : 0) : (pj ? 1 : 0);
    out.push(f[k] || f[0]);
  }
  return out;
}

function dir(cp) {
  if ((cp >= 0x30 && cp <= 0x39) || cp === 0x25 || cp === 0x066a) return "E";
  if ((cp >= 0x41 && cp <= 0x5a) || (cp >= 0x61 && cp <= 0x7a) || (cp >= 0xc0 && cp <= 0x24f)) return "L";
  if ((cp >= 0x0590 && cp <= 0x08ff) || (cp >= 0xfb1d && cp <= 0xfdff) || (cp >= 0xfe70 && cp <= 0xfeff)) return "R";
  return "N";
}

// سطر بترتيبه المنطقي إلى نقاط رمزية بترتيب الرسم من اليسار إلى اليمين
export function visual(text) {
  const cps = shape(Array.from(norm(text), (c) => c.codePointAt(0)));
  const d = cps.map(dir), runs = [];
  let i = 0;
  while (i < cps.length) {
    if (d[i] === "L" || d[i] === "E") {
      let last = i;
      for (let k = i + 1; k < cps.length && d[k] !== "R"; k++) if (d[k] !== "N") last = k;
      runs.push(cps.slice(i, last + 1));
      i = last + 1;
    } else {
      let k = i;
      while (k < cps.length && d[k] !== "L" && d[k] !== "E") k++;
      runs.push(cps.slice(i, k).reverse().map((c) => MIRROR[c] || c));
      i = k;
    }
  }
  return runs.reverse().flat();
}

const QMARK = FONT.cmap[63];
export const gid = (cp) => (FONT.cmap[cp] === undefined ? QMARK : FONT.cmap[cp]);
export const width = (v, size) => v.reduce((w, c) => w + FONT.widths[gid(c)], 0) * size / FONT.upm;
const textWidth = (s, size) => width(visual(s), size);

// تقسيم نص منطقي إلى أسطر لا يتجاوز عرض كلٍّ منها max، وآخرها يُقصّ بـ«…» إن زاد عددها على lines
export function wrap(text, size, max, lines = 3) {
  const words = norm(text).split(" ").filter(Boolean), out = [];
  let cur = "";
  for (const w of words) {
    const test = cur ? cur + " " + w : w;
    if (!cur || textWidth(test, size) <= max) cur = test;
    else { out.push(cur); cur = w; }
  }
  if (cur) out.push(cur);
  const keep = out.slice(0, lines);
  if (out.length > lines || keep.some((s) => textWidth(s, size) > max)) {
    keep.forEach((s, j) => {
      if (textWidth(s, size) <= max && !(j === keep.length - 1 && out.length > lines)) return;
      let c = Array.from(s);
      while (c.length > 1 && textWidth(c.join("") + "…", size) > max) c.pop();
      keep[j] = c.join("").trim() + "…";
    });
  }
  return keep.length ? keep : [""];
}

/* ---------- الصفحة ---------- */
const f = (n) => String(Math.round(n * 100) / 100);
const hex = (v) => v.map((c) => gid(c).toString(16).padStart(4, "0")).join("");

class Page {
  constructor() { this.ops = []; }
  draw(v, x, y, size, gray = 0) { if (v.length) this.ops.push(`BT ${gray} g /F1 ${f(size)} Tf ${f(x)} ${f(y)} Td <${hex(v)}> Tj ET`); }
  right(s, xr, y, size, gray) { const v = visual(s); this.draw(v, xr - width(v, size), y, size, gray); }
  left(s, x, y, size, gray) { this.draw(visual(s), x, y, size, gray); }
  center(s, xc, y, size, gray) { const v = visual(s); this.draw(v, xc - width(v, size) / 2, y, size, gray); }
  fill(x, y, w, h, gray) { this.ops.push(`${gray} g ${f(x)} ${f(y)} ${f(w)} ${f(h)} re f`); }
  line(x1, y1, x2, y2, gray = 0.78, lw = 0.6) { this.ops.push(`${gray} G ${lw} w ${f(x1)} ${f(y1)} m ${f(x2)} ${f(y2)} l S`); }
}

// تنسيق en-US بلا toLocaleString: أول استدعاء له يهيّئ ICU (نحو 11 مللي ثانية في Node 22)، وحد CPU للطلب في
// خطة Workers المجانية 10 مللي ثانية، والعزلة الباردة تتكرر في بوت قليل الحركة. الناتج مطابق (فحص في fatoorati.test.js).
// والتقريب كـIntl: نصف لأعلى على التمثيل العشري الأقصر (String) لا على القيمة الثنائية، فـ1.005 ← 1.01 لا 1.00 كـtoFixed.
const group = (i) => i.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
function round(abs, dp) {
  const s = String(abs);
  if (/e/i.test(s)) return abs.toFixed(dp); // أصغر من 1e-6 أو أكبر من 1e21: لا يقع في فاتورة
  let [i, d = ""] = s.split(".");
  if (d.length > dp) {
    const up = d.charCodeAt(dp) >= 53; // الرقم التالي 5 فأكثر
    d = d.slice(0, dp);
    if (up) {
      const all = (BigInt(i + d) + 1n).toString().padStart(dp + 1, "0");
      i = all.slice(0, all.length - dp);
      d = all.slice(all.length - dp);
    }
  }
  return dp ? i + "." + d.padEnd(dp, "0") : i;
}
function fmt(x, dp, trim) {
  const n = Number(x || 0);
  let s = round(Math.abs(n), dp);
  if (trim) s = s.replace(/\.?0+$/, "") || "0";
  const [i, d] = s.split(".");
  return (n < 0 || Object.is(n, -0) ? "-" : "") + group(i) + (d ? "." + d : "");
}
export const money = (x) => fmt(x, 2, false);
export const qtyText = (x) => fmt(x, 3, true);
const day = (s) => { const p = String(s || "").split("-"); return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : String(s || ""); };

// d بشكل read() في مولّد امتثالي: { s:{name,addr,trn}, b:{name,addr,trn}, no, date, supply, items:[{desc,qty,price,rate,disc}], notes }
export function invoicePages(d) {
  const { lines, t } = calc(d.items || []);
  const hasDisc = lines.some((l) => l.disc > 0);
  const cols = [
    { k: "idx", w: 22 }, { k: "desc", w: 0 }, { k: "qty", w: 46 }, { k: "price", w: 66 },
    ...(hasDisc ? [{ k: "disc", w: 52 }] : []),
    { k: "rate", w: 62 }, { k: "vat", w: 66 }, { k: "total", w: 72 }
  ];
  const fixed = cols.reduce((s, c) => s + c.w, 0);
  cols.find((c) => c.k === "desc").w = R - M - fixed;
  let x = R;
  for (const c of cols) { c.xr = x; c.xl = x - c.w; x = c.xl; }

  const pages = [];
  let pg, y;
  const newPage = () => { pg = new Page(); pages.push(pg); y = H - 64; };
  const header = () => {
    pg.fill(M, y - 20, R - M, 20, 0.93);
    for (const c of cols) pg.center(L[c.k], (c.xl + c.xr) / 2, y - 14, 8.5, 0.15);
    y -= 20;
  };

  newPage();
  pg.right(L.invoice, R, y, 20);
  y -= 30;
  pg.right(`${L.no}: ${d.no || ""}`, R, y, 10);
  pg.right(`${L.date}: ${day(d.date)}`, R, y - 15, 10);
  if (d.supply && d.supply !== d.date) pg.right(`${L.supply}: ${day(d.supply)}`, R, y - 30, 10);
  y -= d.supply && d.supply !== d.date ? 56 : 42;

  const half = (R - M) / 2 - 12;
  const party = (label, p, xr) => {
    let yy = y;
    pg.right(label, xr, yy, 9, 0.4); yy -= 15;
    for (const s of wrap(p.name, 11, half, 2)) { pg.right(s, xr, yy, 11); yy -= 15; }
    for (const s of wrap(p.addr, 9.5, half, 2)) { if (s) { pg.right(s, xr, yy, 9.5, 0.2); yy -= 13; } }
    if (p.trn) { pg.right(`${L.trn}: ${p.trn}`, xr, yy, 9.5, 0.2); yy -= 13; }
    return yy;
  };
  y = Math.min(party(L.seller, d.s || {}, R), party(L.buyer, d.b || {}, M + half)) - 14;

  header();
  lines.forEach((l, i) => {
    const desc = wrap(l.desc, 9.5, cols[1].w - 10, 3);
    const h = desc.length * 13 + 9;
    if (y - h < BOTTOM) { newPage(); header(); }
    const base = y - 15;
    const cell = { idx: String(i + 1), qty: qtyText(l.qty), price: money(l.price), disc: money(l.disc), rate: `${l.rate}%`, vat: money(l.vat), total: money(l.net + l.vat) };
    for (const c of cols) {
      if (c.k === "desc") desc.forEach((s, j) => pg.right(s, c.xr - 5, base - j * 13, 9.5));
      else pg.center(cell[c.k], (c.xl + c.xr) / 2, base, 9.5);
    }
    y -= h;
    pg.line(M, y, R, y);
  });

  const rows = [[L.tGross, money(t.gross)], ...(t.disc > 0 ? [[L.tDisc, money(t.disc)]] : []), [L.tNet, money(t.net)], [L.tVat, money(t.vat)]];
  const need = rows.length * 17 + 60 + (d.notes ? 40 : 0);
  if (y - need < BOTTOM) newPage();
  y -= 22;
  const bx = R - 260;
  for (const [k, v] of rows) { pg.right(k, R - 6, y, 10, 0.15); pg.left(v, bx + 6, y, 10); y -= 17; }
  pg.line(bx, y + 11, R, y + 11, 0.3, 0.8);
  y -= 6;
  pg.right(L.tTotal, R - 6, y, 12.5);
  pg.left(money(t.total), bx + 6, y, 12.5);
  y -= 18;
  pg.right(L.aed, R - 6, y, 8.5, 0.4);
  if (d.notes) {
    y -= 22;
    pg.right(`${L.notes}: ` + norm(d.notes), R, y, 9, 0.2);
  }

  pages.forEach((p, i) => {
    p.center(L.credit, W / 2, 32, 8, 0.45);
    if (pages.length > 1) p.left(`${L.page} ${i + 1} ${L.of} ${pages.length}`, M, 32, 8, 0.45);
  });
  return pages.map((p) => p.ops.join("\n"));
}

/* ---------- ملف PDF: خط Type0 بترميز Identity-H وخريطة ToUnicode للنسخ والبحث ---------- */
function bytes(b64) {
  const s = atob(b64), out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

function toUnicode() {
  const base = new Map();
  for (const [k, v] of Object.entries(FORMS)) for (const c of v) if (c) base.set(c, [Number(k)]);
  for (const [k, v] of Object.entries(LAM_ALEF)) for (const c of v) if (c) base.set(c, [0x0644, Number(k)]);
  const seen = new Map(); // الغليف المشترك يأخذ أصغر نقطة رمزية (الحرف الأساسي قبل أشكال عرضه)
  for (const [k, g] of Object.entries(FONT.cmap).sort((a, b) => a[0] - b[0])) {
    const cp = Number(k);
    if (!seen.has(g)) seen.set(g, { u: base.get(cp) || [cp] });
  }
  const h4 = (n) => n.toString(16).padStart(4, "0").toUpperCase();
  const pairs = [...seen.entries()].sort((a, b) => a[0] - b[0]).map(([g, v]) => `<${h4(g)}> <${v.u.map(h4).join("")}>`);
  let body = "";
  for (let i = 0; i < pairs.length; i += 100) {
    const part = pairs.slice(i, i + 100);
    body += `${part.length} beginbfchar\n${part.join("\n")}\nendbfchar\n`;
  }
  return "/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n" +
    "/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n" + body +
    "endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend";
}

export function buildPdf(contents) {
  const enc = new TextEncoder(), font = bytes(FONT_B64), k = 1000 / FONT.upm, name = "/FATRTI+DejaVuSans";
  const objs = [];
  const add = (body) => { objs.push(body); return objs.length; };
  const stream = (dict, data) => [enc.encode(`<< ${dict} /Length ${data.length} >>\nstream\n`), data, enc.encode("\nendstream")];
  add("<< /Type /Catalog /Pages 2 0 R >>");
  add(null); // الصفحات، تُكتب بعد معرفة أرقامها
  const type0 = add(`<< /Type /Font /Subtype /Type0 /BaseFont ${name} /Encoding /Identity-H /DescendantFonts [4 0 R] /ToUnicode 7 0 R >>`);
  add(`<< /Type /Font /Subtype /CIDFontType2 /BaseFont ${name} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> ` +
    `/FontDescriptor 5 0 R /CIDToGIDMap /Identity /DW 1000 /W [0 [${FONT.widths.map((w) => Math.round(w * k)).join(" ")}]] >>`);
  add(`<< /Type /FontDescriptor /FontName ${name} /Flags 4 /FontBBox [${FONT.bbox.map((v) => Math.round(v * k)).join(" ")}] /ItalicAngle 0 ` +
    `/Ascent ${Math.round(FONT.ascent * k)} /Descent ${Math.round(FONT.descent * k)} /CapHeight ${Math.round(FONT.capHeight * k)} /StemV 80 /FontFile2 6 0 R >>`);
  add(stream(`/Length1 ${font.length}`, font));
  add(stream("", enc.encode(toUnicode())));
  const kids = [];
  for (const c of contents) {
    const content = add(stream("", enc.encode(c)));
    kids.push(add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 ${type0} 0 R >> >> /Contents ${content} 0 R >>`));
  }
  objs[1] = `<< /Type /Pages /Kids [${kids.map((n) => `${n} 0 R`).join(" ")}] /Count ${kids.length} >>`;

  const parts = [enc.encode("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n")], offsets = [];
  let size = parts[0].length;
  const push = (p) => { parts.push(p); size += p.length; };
  objs.forEach((o, i) => {
    offsets.push(size);
    push(enc.encode(`${i + 1} 0 obj\n`));
    for (const p of Array.isArray(o) ? o : [enc.encode(o)]) push(p);
    push(enc.encode("\nendobj\n"));
  });
  const xref = size;
  push(enc.encode(`xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("") +
    `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`));
  const out = new Uint8Array(size);
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}

export function invoicePdf(d) {
  return buildPdf(invoicePages(d));
}
