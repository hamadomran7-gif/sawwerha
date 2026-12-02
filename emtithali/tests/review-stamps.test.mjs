// فحص أختام المراجعة (البند 125): لا يسبق ختمُ «آخر مراجعة» (أو «Last reviewed») في صفحة إماراتية تاريخَ قراءةٍ تذكره
// الصفحة نفسها. الختم هو فقرة ‎<p class="note">‎ التي فيها العبارة، وتواريخه كل ما فيها («آخر مراجعة للنص: 25 نوفمبر 2026،
// وقراءة قائمة المزوّدين: 2 ديسمبر 2026» تاريخان، فأحدثهما 2 ديسمبر). وتواريخ القراءة ما يلي فعلَ القراءة في جملته:
// «قرأنا/قرأناها/قرأناه/قُرئت/اطّلعنا عليها/عليهما … (في|يوم) D شهر YYYY» و«read on / as we read it on / read again on D Month YYYY».
// فإن قُرئت قائمة أو أسعار بعد آخر مراجعة للنص كُتب تاريخها في الختم (ختمان) بدل رفع تاريخ المراجعة إلى يوم لم تُراجَع فيه.
// صفحات عُمان والسعودية (om* وsa*) خارجه. SITE_DIR يفحص نسخة أخرى من الموقع. التشغيل: cd emtithali && npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const SITE = process.env.SITE_DIR || new URL("../site/", import.meta.url).pathname;
const htmlFiles = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? htmlFiles(p) : n.endsWith(".html") ? [p] : [];
});
const uae = (rel) => !/^(?:om|sa)\b/.test(rel);

const AR = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DATE = new RegExp(`(\\d{1,2})[\\s\\u00a0]+(${[...AR, ...EN].join("|")})[\\s\\u00a0]+(\\d{4})`, "g");
const iso = (d, m, y) => `${y}-${String((AR.indexOf(m) + 1) || (EN.indexOf(m) + 1)).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
export const dates = (s) => [...s.matchAll(DATE)].map((m) => iso(m[1], m[2], m[3]));
const text = (h) => h.replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");

const READ = /(?:قرأنا|قرأناها|قرأناه|قرأناهما|قُرئت|قُرئ|اطّلعنا عليها|اطّلعنا عليهما|اطّلعنا عليه|\bread on|\bas we read it on|\bread again on)[^.؛;:()]{0,140}/g;

// المخالفات: [تاريخ الختم الأحدث، تاريخ القراءة الأحدث] لكل فقرة ختم يسبقها تاريخ قراءة في الصفحة.
export function stampViolations(html) {
  const stamps = [...html.matchAll(/<p class="note">([\s\S]*?)<\/p>/g)].map((m) => text(m[1])).filter((t) => /آخر مراجعة|Last reviewed/.test(t));
  if (!stamps.length) return [];
  const reads = [...text(html).matchAll(READ)].flatMap((m) => dates(m[0])).sort();
  const lastRead = reads.at(-1);
  if (!lastRead) return [];
  return stamps.map((s) => dates(s).sort().at(-1) || "").filter((d) => d < lastRead).map((d) => [d, lastRead]);
}

// صفحة تستشهد بالإصدار 2.1 من الإرشادات (25 نوفمبر 2026) لا يسبق ختمُها تاريخ صدوره: فإما مراجعة بعده وإما
// «ومطابقة إسناد الإرشادات على الإصدار 2.1: <تاريخ>» كما في ‎/when‎ (أو «checked against version 2.1 on <date>»).
export const V21 = "2026-11-25";
export function v21Violations(html) {
  if (!/الإصدار 2\.1|[Vv]ersion 2\.1/.test(text(html))) return [];
  const stamps = [...html.matchAll(/<p class="note">([\s\S]*?)<\/p>/g)].map((m) => text(m[1])).filter((t) => /آخر مراجعة|Last reviewed/.test(t));
  return stamps.map((s) => dates(s).sort().at(-1) || "").filter((d) => d < V21);
}

test("لا يسبق ختم المراجعة تاريخ قراءة في الصفحة نفسها", () => {
  const files = htmlFiles(SITE).filter((f) => uae(relative(SITE, f)));
  assert.ok(files.length > 100, `عدد الصفحات ${files.length}`);
  let stamped = 0;
  const bad = [];
  for (const f of files) {
    const html = readFileSync(f, "utf8");
    if (/<p class="note">[^<]*(?:آخر مراجعة|Last reviewed)/.test(html)) stamped++;
    for (const [s, r] of stampViolations(html)) bad.push(`${relative(SITE, f)}: الختم ${s} قبل قراءة ${r}`);
    for (const s of v21Violations(html)) bad.push(`${relative(SITE, f)}: الختم ${s} قبل الإصدار 2.1 (${V21}) الذي تستشهد به`);
  }
  assert.ok(stamped >= 40, `صفحات بختم مراجعة ${stamped}`);
  assert.deepEqual(bad, []);
});

test("الفحص يفشل على ختم مزروع أقدم من قراءة ويقبل الختمين", () => {
  const page = (stamp) => `<p>قرأنا القائمة يوم 2 ديسمبر 2026: 91 مزوّداً معتمداً.</p><p class="note">${stamp} معلومات إرشادية.</p>`;
  assert.deepEqual(stampViolations(page("آخر مراجعة: 25 نوفمبر 2026.")), [["2026-11-25", "2026-12-02"]]);
  assert.deepEqual(stampViolations(page("آخر مراجعة للنص: 25 نوفمبر 2026، وقراءة قائمة المزوّدين: 2 ديسمبر 2026.")), []);
  const en = (stamp) => `<li>Zoho Books pricing (read on 2 December 2026)</li><p class="note">${stamp} Guidance only.</p>`;
  assert.equal(stampViolations(en("Last reviewed: 30 November 2026.")).length, 1);
  assert.deepEqual(stampViolations(en("Last reviewed: 30 November 2026; prices read on 2 December 2026.")), []);
  assert.deepEqual(dates("من 31 يوليو إلى 30 أكتوبر 2026، و1 January 2027"), ["2026-10-30", "2027-01-01"]);
  const cite = (stamp) => `<p>وتقول الإرشادات (الإصدار 2.1، القسم 7.3، ص 18) كذا.</p><p class="note">${stamp}</p>`;
  assert.deepEqual(v21Violations(cite("آخر مراجعة: 14 نوفمبر 2026.")), ["2026-11-14"]);
  assert.deepEqual(v21Violations(cite("آخر مراجعة: 14 نوفمبر 2026، ومطابقة إسناد الإرشادات على الإصدار 2.1: 2 ديسمبر 2026.")), []);
  assert.deepEqual(v21Violations("<p class=\"note\">آخر مراجعة: 14 نوفمبر 2026.</p>"), []);
});
