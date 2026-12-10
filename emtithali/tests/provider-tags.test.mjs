// وسوم المزوّدين من مصدر واحد (البند 144، الجودة 7 و8 ديسمبر 2026): فهرس الدليل العربي ‎/providers‎ والصفحة الإنجليزية
// ‎/uae-accredited-service-providers‎ يولّدهما gen/providers.py وgen/asp_en.py من ROWS وHREF وNOLINK وBRAND في providers.py.
// لكل صف: رقم الاعتماد واحد، وهدف رابط الموقع واحد (href الوزارة إن قُرئ)، وملاحظة «لم يفتح» في الصفحتين أو في لا واحدة منهما،
// والعلامة التجارية المضافة (مثل Fatorly) في الصفحتين. أما الاسم والنص المطبوع للموقع فكلٌّ من قائمة الوزارة بلغته، وتختلف
// القائمتان نفسهما في ثلاثة صفوف (15 و72 الشرطة المائلة الأخيرة، و32 «LLC»)، فلا يُقارنان.
// التشغيل: cd emtithali && npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const SITE = process.env.SITE_DIR || new URL("../site/", import.meta.url).pathname;
const read = (p) => readFileSync(join(SITE, p), "utf8");
const href = (cell) => (cell.match(/href="([^"]+)"/) || [])[1] || null;

function arRows() {
  const out = new Map();
  const re = /<tr><td class="num">(\d+)<\/td><td><a href="\/providers\/[^"]+" dir="ltr">([^<]+)<\/a><\/td><td class="num">(\d+)<\/td><td>(.*?)<\/td><td>/g;
  for (const [, n, name, acc, site] of read("providers.html").matchAll(re)) out.set(+n, { name, acc, site });
  return out;
}
function enRows() {
  const out = new Map();
  const re = /<tr><td class="num">(\d+)<\/td><td>(.*?)<\/td><td class="num">(\d+)<\/td><td>(.*?)<\/td><td><a href="\/providers\//g;
  for (const [, n, name, acc, site] of read("uae-accredited-service-providers.html").matchAll(re)) out.set(+n, { name, acc, site });
  return out;
}

test("الفهرس العربي والصفحة الإنجليزية: الصفوف نفسها ورقم الاعتماد وهدف الرابط وملاحظة «لم يفتح» واحدة", () => {
  const ar = arRows(), en = enRows();
  assert.ok(ar.size >= 90, `صفوف الفهرس العربي: ${ar.size}`);
  assert.deepEqual([...en.keys()], [...ar.keys()]);
  const bad = [];
  for (const [n, a] of ar) {
    const e = en.get(n);
    if (a.acc !== e.acc) bad.push(`${n}: رقم الاعتماد ${a.acc} ≠ ${e.acc}`);
    if (href(a.site) !== href(e.site)) bad.push(`${n}: الرابط ${href(a.site)} ≠ ${href(e.site)}`);
    if (a.site.includes("لم يفتح") !== e.site.includes("did not open")) bad.push(`${n}: ملاحظة «لم يفتح» في صفحة واحدة`);
  }
  assert.deepEqual(bad, []);
});

test("العلامة التجارية المضافة إلى الاسم في الفهرس العربي ظاهرة في الصفحة الإنجليزية، والعكس", () => {
  const ar = arRows(), en = enRows();
  const bad = [];
  for (const [n, e] of en) {
    const brand = (e.name.match(/<span class="note">\(website brand: ([^)]+)\)<\/span>/) || [])[1];
    const enName = e.name.replace(/\s*<span class="note">.*$/, "");
    const tail = (ar.get(n).name.match(/ \(([^()]+)\)$/) || [])[1];
    const added = tail && !enName.includes(`(${tail})`) ? tail : undefined;   // قوسان ليسا في اسم القائمة الإنجليزية
    if (brand !== added) bad.push(`${n}: الإنجليزية ${brand ?? "بلا علامة"}، والعربية ${added ?? "بلا علامة"}`);
  }
  assert.deepEqual(bad, []);
});
