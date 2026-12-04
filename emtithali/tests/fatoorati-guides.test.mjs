// فحص صفحتي البند 135 (قرار 4 ديسمبر 2026 15:08): ‎/free-invoice-software‎ و‎/tax-invoice-from-phone‎ تقودان إلى
// «فاتورتي» والتسجيل، وأسئلتهما في JSON-LD هي أسئلة الصفحة نفسها، ومثال الجوال يطابق المحلّل وحسابه، وأسعار البرامج
// الثلاثة هي المنشورة في ‎/prices‎، والصفحتان مربوطتان وفي الخريطة. التشغيل: cd emtithali && npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";

const SITE = process.env.SITE_DIR || new URL("../site/", import.meta.url).pathname;
const read = (f) => readFileSync(join(SITE, f), "utf8");
const PAGES = { "free-invoice-software": "برنامج فواتير مجاني بالعربي", "tax-invoice-from-phone": "فاتورة ضريبية من الجوال" };

test("الصفحتان: العنوان والرابط الأساسي والطريق إلى «فاتورتي» والتسجيل، وأسئلة JSON-LD ظاهرة في الصفحة", () => {
  for (const [slug, phrase] of Object.entries(PAGES)) {
    const s = read(`${slug}.html`);
    assert.match(s, new RegExp(`<title>${phrase}[^<]*\\| امتثالي</title>`), `${slug}: العنوان`);
    assert.ok(s.includes(`<link rel="canonical" href="https://emtithali.com/${slug}">`), `${slug}: canonical`);
    assert.ok(s.includes('<a class="btn" href="/fatoorati">'), `${slug}: زر الأداة`);
    assert.ok(s.includes('href="/whatsapp-e-invoicing#preorder"'), `${slug}: رابط التسجيل`);
    assert.equal(/qvalia/i.test(s), false, `${slug}: اسم المزوّد المتفاوض معه سري`);
    assert.equal(/noindex/.test(s), false, `${slug}: بلا noindex`);
    const ld = JSON.parse(s.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    assert.equal(ld["@type"], "FAQPage");
    for (const q of ld.mainEntity) {
      assert.ok(s.includes(`<h3>${q.name}</h3>`), `${slug}: السؤال ظاهر «${q.name}»`);
      assert.ok(s.includes(`<p>${q.acceptedAnswer.text}</p>`), `${slug}: الجواب ظاهر بنصه`);
    }
  }
});

test("مثال الجوال يطابق المحلّل والحساب: 10 × 12 = 120، والضريبة 6، والإجمالي 126", () => {
  const s = read("tax-invoice-from-phone.html");
  const example = "بعت لشركة الندى 10 كراتين ماء بـ12 درهم للكرتون";
  assert.ok(s.includes(`«${example}»`));
  const ctx = { window: {}, document: { getElementById: () => null } };
  vm.runInNewContext(read("fatoorati.js"), ctx);
  const r = JSON.parse(JSON.stringify(ctx.window.__fq.parse(example)));
  assert.deepEqual(r, { buyer: "شركة الندى", trn: "", items: [{ desc: "كراتين ماء", qty: 10, price: 12, rate: 5 }] });
  const net = r.items[0].qty * r.items[0].price, vat = net * r.items[0].rate / 100;
  assert.ok(s.includes(`10 كراتين × 12 درهماً = ${net} درهماً، والضريبة 5% = ${vat} دراهم، والإجمالي المستحق ${net + vat} درهماً`));
});

test("أسعار البرامج الثلاثة في ‎/free-invoice-software‎ هي المنشورة في ‎/prices‎ بتاريخ قراءتها", () => {
  const s = read("free-invoice-software.html"), p = read("prices.html");
  for (const [mine, theirs] of [["‏78 درهماً شهرياً لمستخدم واحد", "78 درهماً شهرياً لمستخدم واحد"], ["Wafeq من 69 درهماً شهرياً", "من 69 درهماً شهرياً"],
    ["Zoho Books من 129 درهماً شهرياً أو 90 بالدفع السنوي", "من 129 درهماً شهرياً، أو 90 درهماً شهرياً عند الدفع السنوي"]]) {
    assert.ok(s.includes(mine), `في الصفحة: ${mine}`);
    assert.ok(p.includes(theirs), `في /prices: ${theirs}`);
  }
  assert.ok(s.includes("كما قرأناها يوم 2 ديسمبر 2026") && p.includes("وقراءة أسعار TallyPrime وWafeq وZoho Books وقائمة المزوّدين: 2 ديسمبر 2026"));
});

test("الصفحتان مربوطتان من الرئيسية و‎/fatoorati‎ ومن بعضهما، وفي الخريطة", () => {
  const sm = read("sitemap.xml");
  for (const slug of Object.keys(PAGES)) {
    assert.ok(read("index.html").includes(`<a href="/${slug}"><b>`), `الرئيسية ← ${slug}`);
    assert.ok(read("fatoorati.html").includes(`<a href="/${slug}"><b>`), `‎/fatoorati‎ ← ${slug}`);
    assert.ok(sm.includes(`<loc>https://emtithali.com/${slug}</loc>`), `الخريطة: ${slug}`);
  }
  assert.ok(read("free-invoice-software.html").includes('<a href="/tax-invoice-from-phone"><b>'));
  assert.ok(read("tax-invoice-from-phone.html").includes('<a href="/free-invoice-software"><b>'));
  assert.ok(read("free-invoice-software.html").includes('href="/tax-invoice-from-phone#s-fields"') && read("tax-invoice-from-phone.html").includes('id="s-fields"'));
});
