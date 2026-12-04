// فحص صفحتي «فاتورتي» (البندان 133 و134، قرارا 4 ديسمبر 2026 13:43 و14:12): ‎/whatsapp-e-invoicing‎ للتعريف والتسجيل بلا دفع،
// و‎/fatoorati‎ الأداة التجريبية، ومحلّل نص البيع في fatoorati.js. منفصلة عن مقارنة المزوّدين، ولا تذكر المزوّد الذي نفاوضه.
// التشغيل: cd emtithali && npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";

const SITE = process.env.SITE_DIR || new URL("../site/", import.meta.url).pathname;
const read = (f) => readFileSync(join(SITE, f), "utf8");

test("‎/whatsapp-e-invoicing‎: التجربة مجانية بلا دفع، والأسعار المتوقعة، والإفصاح، والمواعيد، والتسجيل بالنوع preorder-wa ورمز ref", () => {
  const s = read("whatsapp-e-invoicing.html");
  for (const t of [
    "النسخة التجريبية مجانية الآن على الويب، وواتساب لاحقاً. لا دفع الآن.", "<strong>49 درهماً شهرياً</strong>", "<strong>99 درهماً شهرياً</strong>",
    "<strong>199 درهماً شهرياً</strong>", "منفصلة عن مقارنة المزوّدين ولا تغيّر ترتيبهم", "وليست مزوّد خدمة معتمداً", 'kind: "preorder-wa"',
    '"?src=whatsapp-e-invoicing"', "31 مارس 2027", "1 يوليو 2027", 'href="/appoint-asp"', 'href="/asp-obligations"', 'href="/fatoorati"',
    "/^\\d{15}$/", "body.ref = ref", '"/fatoorati?t=" + ref',
  ]) assert.ok(s.includes(t), t);
  assert.equal(/qvalia/i.test(s), false, "اسم المزوّد المتفاوض معه سري");
  assert.equal(s.includes("79 درهماً"), false, "سعر v1 أُزيل");
  assert.match(s, /<link rel="canonical" href="https:\/\/emtithali\.com\/whatsapp-e-invoicing">/);
});

test("‎/fatoorati‎: نموذج المولّد القائم ثم fatoorati.js بعده، ولا محتوى فواتير يُرسل، والإفصاح", () => {
  const s = read("fatoorati.html");
  for (const t of ['id="ig-form"', 'id="ig-pdf"', 'id="fq-text"', 'id="fq-go"', 'id="fh-month"', 'id="fh-csv"', "منفصلة عن مقارنة المزوّدين ولا تغيّر ترتيبهم", "وليست مزوّد خدمة معتمداً"])
    assert.ok(s.includes(t), t);
  assert.ok(s.indexOf('<script src="/invoice.js" defer></script>') < s.indexOf('<script src="/fatoorati.js" defer></script>'), "ترتيب السكربتين");
  assert.equal(/qvalia/i.test(s), false);
  const js = read("fatoorati.js");
  assert.equal((js.match(/fetch\(/g) || []).length, 1, "طلب شبكة واحد: العدّاد");
  assert.ok(js.includes("JSON.stringify({ t: token })"), "جسم العدّاد الرمز وحده");
});

test("محلّل نص البيع: العميل والرقم الضريبي والبنود بالعربية والإنجليزية والأرقام العربية", () => {
  const ctx = { window: {}, document: { getElementById: () => null } };
  vm.runInNewContext(read("fatoorati.js"), ctx);
  const p = ctx.window.__fq.parse;
  const j = (x) => JSON.parse(JSON.stringify(x));
  assert.deepEqual(j(p("بعت لشركة الندى 10 كراتين ماء بـ12 درهم للكرتون و5 علب عصير بـ8 دراهم")), { buyer: "شركة الندى", trn: "", items: [
    { desc: "كراتين ماء", qty: 10, price: 12, rate: 5 }, { desc: "علب عصير", qty: 5, price: 8, rate: 5 }] });
  assert.deepEqual(j(p("لـ Al Nada Trading عدد 2 صيانة مكيف بسعر 150")).items, [{ desc: "صيانة مكيف", qty: 2, price: 150, rate: 5 }]);
  assert.equal(p("لـ Al Nada Trading عدد 2 صيانة مكيف بسعر 150").buyer, "Al Nada Trading");
  const en = j(p("Sold to Blue Sky LLC 4 boxes at 30 each, 2 pallets at 100"));
  assert.equal(en.buyer, "Blue Sky LLC");
  assert.deepEqual(en.items.map((i) => [i.desc, i.qty, i.price]), [["boxes", 4, 30], ["pallets", 2, 100]]);
  const ar = j(p("بعت للعميل أحمد ١٠ كراتين ماء بـ١٢ درهم TRN 100123456700003"));
  assert.deepEqual([ar.buyer, ar.trn, ar.items[0].qty, ar.items[0].price], ["أحمد", "100123456700003", 10, 12]);
  assert.equal(p("10 كراتين بمجموع 120").items[0].price, 12, "المجموع يُقسم على الكمية");
  assert.deepEqual(j(p("خدمة صيانة 500 درهم")).items, [{ desc: "خدمة صيانة", qty: 1, price: 500, rate: 5 }]);
  assert.equal(p("2 لبن بـ4").buyer, "", "«لبن» ليست عميلاً");
  assert.deepEqual(j(p("بدون أرقام")).items, []);
});

test("الصفحتان مربوطتان من الرئيسية و‎/prices‎ ومولّد الفواتير، وفي الخريطة، والخصوصية تذكر الرمز والعدّاد", () => {
  const idx = read("index.html");
  assert.ok(idx.includes('<a href="/fatoorati"><b>'), "رابط الأداة في الرئيسية");
  assert.ok(idx.includes('<a href="/whatsapp-e-invoicing"><b>'), "رابط التعريف في الرئيسية");
  assert.ok(idx.includes('id="privacy-wa"') && idx.includes("رمزاً عشوائياً يربط تسجيله بعدد الفواتير"), "فقرة الخصوصية");
  assert.ok(read("prices.html").includes('<a href="/whatsapp-e-invoicing"><b>'), "رابط /prices");
  assert.ok(read("invoice-generator.html").includes('<a href="/fatoorati">'), "رابط مولّد الفواتير");
  const sm = read("sitemap.xml");
  assert.ok(sm.includes("<loc>https://emtithali.com/whatsapp-e-invoicing</loc>") && sm.includes("<loc>https://emtithali.com/fatoorati</loc>"), "الخريطة");
});
