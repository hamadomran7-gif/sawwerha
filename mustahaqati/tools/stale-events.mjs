// تواريخ الأحداث المنقضية في نصوص صفحات الأحداث (البند 123، الجزء ج).
// يستعمله tests/stale-events.test.js ليفشل البناء إن حوى وصفٌ أو سطر ثانٍ أو عنوان لصفحة حدث،
// أو بطاقةٌ مكتوبة باليد في الرئيسيتين تشير إلى صفحة حدث، تاريخ نهاية حدث أقدم من تاريخ البناء.
//
// القاعدة التي تميّز نهاية الحدث من التاريخ المرجعي:
// 1) النطاق: صفحات الأحداث وحدها (عدّادات «كم باقي على…»، وتقاويم المدارس، ومواعيد الصرف)، لأن نصوصها تسمّي
//    الحدث القادم. أما تواريخ نفاذ القوانين في الحاسبات وتواريخ العطل السنوية الثابتة في صفحات العطل فمرجعية لا تنقضي.
// 2) التاريخ الميلادي بيوم وشهر (العربية والإنجليزية)؛ والتواريخ الهجرية وشهر بلا يوم خارج الفحص.
// 3) نهاية الحدث: آخر يوم في المدى («2–4 ديسمبر» ← 4 ديسمبر، و«20 ديسمبر – 3 يناير» ← 3 يناير).
// 4) السنة: المكتوبة بعد التاريخ أو بعد قائمة تواريخ («26 نوفمبر و25 ديسمبر 2026»)، ثم المكتوبة قبله في الجملة نفسها
//    («عطلة 2026 يوما 25 و26 نوفمبر»، لا رقم قرار مثل 15/2025 ولا عام دراسي مثل 2026–2027)، وإلا فأول موعد لهذا اليوم
//    في تاريخ «updated» للصفحة أو بعده (النص يسمّي الحدث القادم وقت كتابته).
// 5) لا يُعدّ ما سبقته «منذ» أو «since» (بداية سريان) ولا «كل» أو «every» أو «each» (موعد يتكرر).
//
// الإصلاح عند الفشل: صياغة بلا حدث بعينه (مثل «عدّاد حيّ للإجازة القادمة») أو الحدث التالي فعلاً من جدول الصفحة.
// تاريخ البناء: BUILD_DATE=YYYY-MM-DD إن حُدّد، وإلا تاريخ اليوم بتوقيت الإمارات.
// الاستعمال من سطر الأوامر: node tools/stale-events.mjs [--days=30] يعرض ما ينقضي خلال المدة.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
export const PAGES = path.join(ROOT, "src", "pages");
const site = JSON.parse(fs.readFileSync(path.join(ROOT, "site.json"), "utf8"));

const MONTHS = {
  يناير: 1, فبراير: 2, مارس: 3, أبريل: 4, إبريل: 4, ابريل: 4, مايو: 5, يونيو: 6, يونيه: 6, يوليو: 7, يوليه: 7,
  أغسطس: 8, اغسطس: 8, سبتمبر: 9, أكتوبر: 10, اكتوبر: 10, نوفمبر: 11, ديسمبر: 12,
  January: 1, February: 2, March: 3, April: 4, May: 5, June: 6, July: 7, August: 8, September: 9, October: 10, November: 11, December: 12,
};
const MON = `(${Object.keys(MONTHS).sort((a, b) => b.length - a.length).join("|")})(?!\\p{L})`;
const DAY = "(?<!\\d)(\\d{1,2})(?:st|nd|rd|th)?(?!\\d)";
const JOIN = "\\s*(?:–|-|—|إلى|to|و|and|,|،)\\s*(?:\\p{L}+\\s+)?";
// «20 نوفمبر» و«2–4 ديسمبر» و«25 و26 نوفمبر» و«Saturday 20 and Sunday 21 November»
const DATE_RX = new RegExp(`${DAY}((?:${JOIN}\\d{1,2}(?:st|nd|rd|th)?(?!\\d))*)\\s+${MON}`, "gu");
// «November 26»
const DATE_US_RX = new RegExp(`${MON}\\s+(\\d{1,2})(?:st|nd|rd|th)?(?!\\d)`, "gu");
// سنة بعد التاريخ مباشرة أو بعد قائمة تواريخ تتبعه
const YEAR_AFTER_RX = new RegExp(
  `^(?:${JOIN}\\d{1,2}(?:st|nd|rd|th)?(?:${JOIN}\\d{1,2}(?:st|nd|rd|th)?)*\\s+${MON})*\\s*[،,]?\\s*(20\\d\\d)(?![\\d–-])`,
  "u"
);
const RANGE_NEXT_RX = new RegExp(`^\\s*(?:–|-|—|إلى|to|until|حتى)\\s*(?:\\p{L}+\\s+)?\\d{1,2}(?:st|nd|rd|th)?\\s+${MON}`, "u");
const SKIP_BEFORE_RX = /(?:منذ|كل|since|every|each)\s*$/i;
const CLAUSE_MARKS = [":", "؛", ";", ".", "،", ",", "(", ")"];

// صفحات الأحداث: نصوصها تسمّي الحدث القادم
export const EVENT_SLUG_RX = /countdown|school-holidays|salary-date|pension-date|account-date|stipend/;
export function isEventPage(meta) {
  return EVENT_SLUG_RX.test(meta.slug || "") || /كم باقي|countdown/i.test(`${meta.h1 || ""} ${meta.title || ""}`);
}

const iso = (y, m, d) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const valid = (y, m, d) => {
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
};

export function buildDate() {
  if (process.env.BUILD_DATE) return process.env.BUILD_DATE;
  return new Date(Date.now() + 4 * 3600 * 1000).toISOString().slice(0, 10);
}

function yearBefore(text, start) {
  const head = text.slice(0, start);
  const cut = Math.max(...CLAUSE_MARKS.map((c) => head.lastIndexOf(c)));
  const years = [...head.slice(cut + 1).matchAll(/(?<![\d/–-])(20\d\d)(?![\d–-])/g)];
  return years.length ? Number(years[years.length - 1][1]) : null;
}

/** تواريخ نهاية الأحداث في نص: [{ date: "YYYY-MM-DD", match }] — ref تاريخ كتابة النص («updated»). */
export function eventDates(text, ref) {
  const found = [];
  for (const m of text.matchAll(DATE_RX)) {
    const tail = (m[2] || "").match(/(\d{1,2})(?:st|nd|rd|th)?$/);
    found.push({ start: m.index, end: m.index + m[0].length, day: Number(tail ? tail[1] : m[1]), month: MONTHS[m[3]], match: m[0] });
  }
  for (const m of text.matchAll(DATE_US_RX)) {
    if (found.some((f) => m.index >= f.start && m.index < f.end)) continue;
    found.push({ start: m.index, end: m.index + m[0].length, day: Number(m[2]), month: MONTHS[m[1]], match: m[0] });
  }
  const out = [];
  for (const f of found) {
    if (SKIP_BEFORE_RX.test(text.slice(Math.max(0, f.start - 12), f.start))) continue;
    if (RANGE_NEXT_RX.test(text.slice(f.end))) continue; // بداية مدى: العبرة بنهايته
    const after = text.slice(f.end).match(YEAR_AFTER_RX);
    let year = after ? Number(after[after.length - 1]) : yearBefore(text, f.start);
    if (!year) {
      const [ry, rm, rd] = ref.split("-").map(Number);
      year = f.month < rm || (f.month === rm && f.day < rd) ? ry + 1 : ry;
    }
    if (!valid(year, f.month, f.day)) continue;
    out.push({ date: iso(year, f.month, f.day), match: f.match });
  }
  return out;
}

function readMeta(file) {
  const raw = fs.readFileSync(path.join(PAGES, file), "utf8");
  const m = raw.match(/^---json\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/);
  if (!m) return null;
  const meta = JSON.parse(m[1]);
  meta.slug = meta.slug || file.replace(/\.html$/, "");
  meta.updated = meta.updated || site.lastReview;
  return { meta, body: m[2] };
}

const strip = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

/** النصوص المفحوصة: [{ where, text, ref }] */
export function eventTexts() {
  const pages = fs.readdirSync(PAGES).filter((f) => f.endsWith(".html")).sort().map((f) => ({ file: f, ...readMeta(f) })).filter((p) => p.meta);
  const byPath = new Map(pages.map((p) => [p.meta.path || p.meta.slug, p.meta]));
  const out = [];
  for (const { file, meta, body } of pages) {
    if (!meta.noindex && !meta.embedOf && isEventPage(meta)) {
      for (const field of ["title", "description", "short"]) if (meta[field]) out.push({ where: `${file} ${field}`, text: meta[field], ref: meta.updated });
    }
    if (meta.slug !== "index" && meta.slug !== "en-index" && !meta.hub) continue;
    // ما يُكتب باليد عن صفحة حدث في الرئيسيتين («الأكثر طلباً الآن») وفي جداول المحاور (الخانة الأولى بعد الرابط،
    // لا خانة المصدر)؛ أما البطاقات المولّدة فمن short أو description أعلاه
    const blocks = [
      ...[...body.matchAll(/<a class="card" href="\{\{root\}\}([^"]*?)\/?\{\{ix\}\}"[^>]*>([\s\S]*?)<\/a>/g)].map((c) => ["card", c[1], c[2]]),
      ...[...body.matchAll(/<tr><th scope="row"><a href="\{\{root\}\}([^"]*?)\/?\{\{ix\}\}">[\s\S]*?<\/a><\/th><td>([\s\S]*?)<\/td>/g)].map((c) => ["row", c[1], c[2]]),
    ];
    for (const [kind, href, html] of blocks) {
      const target = byPath.get(href.replace(/\/$/, ""));
      if (!target || !isEventPage(target)) continue;
      const ref = [meta.updated, target.updated].sort().pop();
      out.push({ where: `${file} ${kind} ${href}`, text: strip(html), ref });
    }
  }
  return out;
}

/** المخالفات: تواريخ نهاية أحداث أقدم من تاريخ البناء */
export function staleEvents(texts = eventTexts(), today = buildDate()) {
  const bad = [];
  for (const t of texts) for (const d of eventDates(t.text, t.ref)) if (d.date < today) bad.push({ ...t, ...d });
  return bad;
}

/** ما ينقضي خلال days يوماً (للإنذار المبكر) */
export function expiringWithin(days, texts = eventTexts(), today = buildDate()) {
  const limit = new Date(Date.parse(today) + days * 86400000).toISOString().slice(0, 10);
  const soon = [];
  for (const t of texts) for (const d of eventDates(t.text, t.ref)) if (d.date >= today && d.date < limit) soon.push({ ...t, ...d });
  return soon.sort((a, b) => a.date.localeCompare(b.date));
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const days = Number((process.argv.find((a) => a.startsWith("--days=")) || "--days=30").slice(7));
  const today = buildDate();
  for (const b of staleEvents(undefined, today)) console.log(`منقضٍ ${b.date} «${b.match}» — ${b.where}`);
  for (const s of expiringWithin(days, undefined, today)) console.log(`ينقضي ${s.date} «${s.match}» — ${s.where}`);
}
