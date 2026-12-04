// فحص صفحة الحجز المسبق «فاتورتك الإلكترونية عبر واتساب» (البند 133، قرار 4 ديسمبر 2026 13:43): صفحة اختبار طلب
// بلا دفع، منفصلة عن مقارنة المزوّدين، ولا تذكر المزوّد الذي نفاوضه (سرية عرضه). التشغيل: cd emtithali && npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const SITE = process.env.SITE_DIR || new URL("../site/", import.meta.url).pathname;
const read = (f) => readFileSync(join(SITE, f), "utf8");

test("الصفحة: قيد الإطلاق بلا دفع، والسعر المتوقع، والإفصاح، والمواعيد، والنموذج بالنوع preorder-wa", () => {
  const s = read("whatsapp-e-invoicing.html");
  for (const t of [
    "قيد الإطلاق: احجز مكانك، لا دفع الآن.", "<strong>79 درهماً شهرياً</strong>", "منفصلة عن مقارنة المزوّدين ولا تغيّر ترتيبهم",
    "وليست مزوّد خدمة معتمداً", 'kind: "preorder-wa"', '"?src=whatsapp-e-invoicing"', "31 مارس 2027", "1 يوليو 2027",
    'href="/appoint-asp"', 'href="/asp-obligations"', "/^\\d{15}$/",
  ]) assert.ok(s.includes(t), t);
  assert.equal(/qvalia/i.test(s), false, "اسم المزوّد المتفاوض معه سري");
  assert.match(s, /<link rel="canonical" href="https:\/\/emtithali\.com\/whatsapp-e-invoicing">/);
});

test("الصفحة مربوطة من الرئيسية و‎/prices‎، وفي الخريطة، والخصوصية تذكر بيانات الحجز", () => {
  const idx = read("index.html");
  assert.ok(idx.includes('<a href="/whatsapp-e-invoicing"><b>'), "رابط الرئيسية");
  assert.ok(idx.includes('id="privacy-wa"'), "فقرة الخصوصية");
  assert.ok(read("prices.html").includes('<a href="/whatsapp-e-invoicing"><b>'), "رابط /prices");
  assert.ok(read("sitemap.xml").includes("<loc>https://emtithali.com/whatsapp-e-invoicing</loc>"), "الخريطة");
});
