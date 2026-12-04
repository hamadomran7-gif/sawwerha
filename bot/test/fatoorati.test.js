// «فاتورتي» عبر واتساب (البند 136): المحلّل والحساب منقولان من موقع امتثالي بلا انحراف، والتشكيل العربي،
// والترتيب المرئي، وملف PDF سليم البنية (جدول xref وطول الخط) وصفحاته تتعدد بطول الجدول.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { render, OUT } from "../scripts/build-fatoorati-core.mjs";
import { parse, calc } from "../src/fatoorati-core.js";
import { shape, visual, invoicePdf, invoicePages, gid } from "../src/invoice-pdf.js";
import { FONT } from "../src/invoice-font.js";

const cps = (s) => Array.from(s, (c) => c.codePointAt(0));
const latin1 = (u8) => Array.from(u8, (b) => String.fromCharCode(b)).join("");

test("fatoorati-core.js مولَّد من كتلتي الموقع الحاليتين (أعد التوليد بعد أي تعديل في الموقع)", () => {
  assert.equal(readFileSync(OUT, "utf8"), render());
});

test("المحلّل هو محلّل الموقع: العميل والبنود والضريبة الصفرية", () => {
  const r = parse("بعت لشركة النور 3 كراتين ماء بـ 12 درهم للكرتون و2 علبة شاي بسعر 15، وتوصيل 20 درهم بدون ضريبة");
  assert.equal(r.buyer, "شركة النور");
  assert.deepEqual(r.items.map((i) => [i.qty, i.price, i.rate]), [[3, 12, 5], [2, 15, 5], [1, 20, 0]]);
  const { t } = calc(r.items);
  assert.deepEqual([t.net, t.vat, t.total], [86, 3.3, 89.3]);
});

test("التشكيل: الأول والأوسط والأخير والمنفصل ولام ألف والهمزة", () => {
  assert.deepEqual(shape(cps("بيت")), [0xfe91, 0xfef4, 0xfe96]);
  assert.deepEqual(shape(cps("ماء")), [0xfee3, 0xfe8e, 0xfe80]);
  assert.deepEqual(shape(cps("لا")), [0xfefb]);
  assert.deepEqual(shape(cps("سلام")), [0xfeb3, 0xfefc, 0xfee1]);
  assert.deepEqual(shape(cps("مُحمّد")), shape(cps("محمد")), "الحركات لا تُرسم ولا تقطع الوصل");
});

test("الترتيب المرئي: السطر من اليمين، والأرقام واللاتينية تبقى من اليسار", () => {
  const v = visual("رقم الفاتورة: INV-2026-0007");
  assert.equal(String.fromCodePoint(...v.slice(0, 13)), "INV-2026-0007");
  assert.equal(String.fromCodePoint(...visual("12.50 درهم").slice(-5)), "12.50");
  const p = visual("(نقد)");
  assert.deepEqual([p[0], p[p.length - 1]], [40, 41], "القوسان يُعكسان في المقطع العربي فيبقى شكلهما صحيحاً");
});

test("الخط المضمّن يغطي العربية وأشكال عرضها والأرقام بلا غليف مفقود", () => {
  const q = FONT.cmap[63];
  const sample = "فاتورة ضريبية للمورّد والعميل: الإجمالي المستحق 1,234.50 درهم لا إلى لأ لآ پچژگکی";
  for (const c of visual(sample)) if (c !== 63) assert.notEqual(gid(c), q, `غليف مفقود U+${c.toString(16)}`);
});

function check(u8) {
  const s = latin1(u8);
  assert.ok(s.startsWith("%PDF-1.4\n"));
  assert.ok(s.endsWith("%%EOF\n"));
  const start = Number(s.match(/startxref\n(\d+)\n%%EOF\n$/)[1]);
  assert.equal(s.slice(start, start + 4), "xref");
  const [, count] = s.slice(start).match(/^xref\n0 (\d+)\n/);
  const entries = s.slice(start).split("\n").slice(3, 2 + Number(count));
  entries.forEach((e, i) => {
    const off = Number(e.slice(0, 10));
    assert.equal(s.slice(off, off + String(i + 1).length + 6), `${i + 1} 0 obj`);
  });
  const m = s.match(/<< \/Length1 (\d+) \/Length (\d+) >>\nstream\n/);
  assert.equal(m[1], m[2]);
  return s;
}

const doc = (items) => ({
  s: { name: "مؤسسة الأمل", addr: "دبي، القصيص", trn: "100123456700003" },
  b: { name: "شركة النور", addr: "الشارقة", trn: "" }, no: "INV-2026-0001", date: "2026-12-04", supply: "2026-12-04", items, notes: ""
});

test("PDF سليم البنية: كل مدخل في xref يشير إلى كائنه، وطول الخط مطابق، وصفحة واحدة لبندين", () => {
  const s = check(invoicePdf(doc(parse("3 كراتين ماء بـ 12 و2 شاي بـ 15").items)));
  assert.match(s, /\/Count 1 >>/);
  assert.match(s, /\/Encoding \/Identity-H/);
  assert.match(s, /\/ToUnicode 7 0 R/);
});

test("الجدول الطويل يمتد إلى صفحات ويبقى الملف سليماً", () => {
  const items = Array.from({ length: 40 }, (_, i) => ({ desc: "بند " + (i + 1) + " وصف طويل لاختبار الالتفاف داخل خلية الجدول", qty: 1, price: 10, rate: 5, disc: 0 }));
  assert.equal(invoicePages(doc(items)).length, 3);
  assert.match(check(invoicePdf(doc(items))), /\/Count 3 >>/);
});
