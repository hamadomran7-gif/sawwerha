// فحص البند 176: تاريخ واحد لقراءة قائمة وزارة المالية لمزوّدي الفوترة الإلكترونية في الصفحة الواحدة.
// بعد البند 173 صارت جملة العدد «92 … قرأناها يوم 17 ديسمبر 2026» وبقي سطر المصدر بتاريخ أقدم («read on 29 November 2026»)
// في ‎/what-is-an-accredited-service-provider‎ و‎/fta-approved-e-invoicing-software‎. القاعدة: كل عنصر <li> يربط صفحة القائمة
// (العربية أو الإنجليزية) وفيه تاريخ، ينتهي بتاريخ قراءتنا الحالي (LIST_AS_OF في gen/providers.py أو READ_ON في gen/asp_en.py)
// إن ذكرت الصفحة ذلك التاريخ في أي موضع؛ وسلسلة «قرأناها يوم X ثم يوم Y» تنتهي به. والصفحة التي لا تذكره تبقى بتاريخها الواحد.
// صفحات عُمان والسعودية (om* وsa*) خارجه. التشغيل: cd emtithali && npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const SITE = process.env.SITE_DIR || new URL("../site/", import.meta.url).pathname;
const GEN = new URL("../gen/", import.meta.url).pathname;
const htmlFiles = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? htmlFiles(p) : n.endsWith(".html") ? [p] : [];
});
const uae = (rel) => !/^(?:om|sa)\b/.test(rel);

const AR = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DATE = new RegExp(`(\\d{1,2})[\\s\\u00a0]+(${[...AR, ...EN].join("|")})[\\s\\u00a0]+(\\d{4})`, "g");
const iso = (d, m, y) => `${y}-${String((AR.indexOf(m) + 1) || (EN.indexOf(m) + 1)).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const dates = (s) => [...s.matchAll(DATE)].map((m) => iso(m[1], m[2], m[3]));
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");
const LIST_URL = "einvoicing-accredited-service-providers-asps";

const constant = (file, name) => {
  const m = readFileSync(join(GEN, file), "utf8").match(new RegExp(`^${name} = "([^"]+)"`, "m"));
  assert.ok(m, `${name} في gen/${file}`);
  return dates(m[1])[0];
};

// المخالفات: [نص التاريخ الأخير في عنصر المصدر، تاريخ القراءة الحالي] لكل <li> يربط القائمة ولا ينتهي بالتاريخ الحالي.
export function listDateViolations(html, current) {
  if (!dates(text(html)).includes(current)) return [];
  return [...html.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)]
    .map((m) => m[1])
    .filter((li) => li.includes(LIST_URL))
    .map((li) => dates(text(li)).at(-1))
    .filter((d) => d && d !== current)
    .map((d) => [d, current]);
}

test("سطر مصدر قائمة الوزارة يحمل تاريخ قراءتنا الحالي في كل صفحة تذكره", () => {
  const current = constant("providers.py", "LIST_AS_OF");
  assert.equal(constant("asp_en.py", "READ_ON"), current, "LIST_AS_OF وREAD_ON تاريخ قراءة واحد");
  const files = htmlFiles(SITE).filter((f) => uae(relative(SITE, f)));
  assert.ok(files.length > 100, `عدد الصفحات ${files.length}`);
  let checked = 0;
  const bad = [];
  for (const f of files) {
    const html = readFileSync(f, "utf8");
    if (html.includes(LIST_URL) && dates(text(html)).includes(current)) checked++;
    for (const [d, c] of listDateViolations(html, current)) bad.push(`${relative(SITE, f)}: المصدر ${d} والقراءة الحالية ${c}`);
  }
  assert.ok(checked >= 20, `صفحات تذكر القراءة الحالية ${checked}`);
  assert.deepEqual(bad, []);
});

test("الفحص يفشل على سطر مصدر مزروع بتاريخ قديم ويقبل السلسلة المنتهية بالحالي", () => {
  const cur = "2026-12-17";
  const li = (t) => `<p>92 providers, as we read it on 17 December 2026.</p><ul><li><a href="https://mof.gov.ae/en/x/${LIST_URL}/">List</a> (${t})</li></ul>`;
  assert.deepEqual(listDateViolations(li("read on 29 November 2026"), cur), [["2026-11-29", cur]]);
  assert.deepEqual(listDateViolations(li("read on 17 December 2026"), cur), []);
  assert.deepEqual(listDateViolations(li("قرأناها يوم 10 ديسمبر 2026 ثم يوم 17 ديسمبر 2026"), cur), []);
  const old = `<ul><li><a href="https://mof.gov.ae/ar/x/${LIST_URL}/">القائمة</a> (قرأناها يوم 1 ديسمبر 2026)</li></ul>`;
  assert.deepEqual(listDateViolations(old, cur), []);
});
