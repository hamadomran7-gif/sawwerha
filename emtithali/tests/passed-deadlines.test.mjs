// فحص المواعيد المنقضية (البند 124): لا تذكر صفحةٌ إماراتية موعدَ تعيين المزوّد بعد انقضائه كأنه موعد قائم.
// كل موضع للتاريخ في وحدته (صف الجدول كله، أو الجملة في النص، أو قيمة سمة مثل وصف meta، أو نص في JSON-LD) يحمل
// قرينة ماضٍ («انقضى» وما اشتُق منه، passed، expired) أو قرينة أن التاريخ تاريخ خبر لا موعد («خبر» «إعلان» «أعلنت»
// «قالت»، announcement، news، said). والقرينة في الجملة نفسها: «… 30 October 2026. Both dates have passed.» تفشله.
// يُفرض كل موعد في القائمة من اليوم التالي لتاريخه بحسب تاريخ البناء (BUILD_DATE=YYYY-MM-DD، أو اليوم بتوقيت الإمارات)،
// وقبله بثلاثين يوماً يُطبع إنذار بعدد مواضعه التي ستفشل. فـ31 مارس 2027 (تعيين المزوّد للفئة الأصغر والجهات الحكومية)
// يُفرض من 1 أبريل 2027 دون تعديل هذا الملف. ومواعيد التطبيق (1 يناير 2027 و1 يوليو 2027 و1 أكتوبر 2027) خارج القائمة
// لأن «تسري الغرامات من …» تبقى صحيحة بعد التاريخ، فتُراجع صياغتها يدوياً عند حلولها.
// صفحات عُمان والسعودية (om* وsa*) خارجه لأن مواعيدها لبلديهما. SITE_DIR يفحص نسخة أخرى من الموقع.
// التشغيل: cd emtithali && npm test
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

const S = "[\\s\\u00a0]+";
const dateRe = (day, ar, en, year) => new RegExp(`${day}${S}${ar}${S}${year}|${day}${S}${en}${S}${year}|${en}${S}${day},?${S}${year}`);
export const DEADLINES = [
  { iso: "2026-10-30", what: "آخر موعد لتعيين المزوّد للفئة الكبيرة (إيراد 50 مليون درهم أو أكثر)",
    re: dateRe("30", "أكتوبر", "October", "2026") },
  { iso: "2027-03-31", what: "آخر موعد لتعيين المزوّد لمن إيراده أقل من 50 مليون درهم وللجهات الحكومية",
    re: dateRe("31", "مارس", "March", "2027") },
];
const PAST = /انقض|منقض|\bpassed\b|\bexpired\b|\belapsed\b/i;
const NEWS = /خبر|إعلان|أعلنت|قالت|announce|\bnews\b|\bsaid\b/i;
const SENTENCE = /(?<!\d)\.|\.(?!\d)|[!?؟؛;\n]/;   // النقطة فاصل إلا بين رقمين (8.3)

const decode = (s) => s.replace(/&nbsp;/g, " ").replace(/&quot;/g, "\"").replace(/&#0?39;/g, "'")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

// الوحدات: [النوع، النص]. صف الجدول وحدة واحدة لأن عنوان العمود يحمل المعنى؛ وما عداه يُقسم جملاً.
export function units(html) {
  const out = [];
  html = html.replace(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi, (_, js) => {
    const walk = (v) => (typeof v === "string" ? out.push(["json-ld", v]) : v && typeof v === "object" && Object.values(v).forEach(walk));
    try { walk(JSON.parse(js)); } catch { out.push(["json-ld", js]); }
    return " ";
  });
  html = html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ");
  for (const m of html.matchAll(/\s(?:content|alt|title|aria-label)="([^"]*)"/g)) out.push(["attr", decode(m[1])]);
  html = html.replace(/<tr\b[\s\S]*?<\/tr>/gi, (row) => { out.push(["row", decode(row.replace(/<[^>]+>/g, " | "))]); return "\n"; });
  out.push(["text", decode(html.replace(/<\/?(?:p|li|h[1-6]|div|section|td|th|dd|dt|title|br|ul|ol|table|tbody|thead|caption|figcaption|blockquote|summary|details|header|footer|main|nav|article|aside)\b[^>]*>/gi, "\n").replace(/<[^>]+>/g, ""))]);
  return out;
}

// المواضع التي تذكر موعداً من deadlines بلا قرينة ماضٍ ولا قرينة خبر في جملتها (أو في صفّها).
export function findUnmarked(html, deadlines = DEADLINES) {
  const hits = [];
  for (const [kind, unit] of units(html)) {
    for (const s of kind === "row" ? [unit] : unit.split(SENTENCE)) {
      for (const d of deadlines) {
        if (d.re.test(s) && !PAST.test(s) && !NEWS.test(s)) hits.push({ iso: d.iso, kind, text: s.replace(/\s+/g, " ").trim().slice(0, 240) });
      }
    }
  }
  return hits;
}

const TODAY = process.env.BUILD_DATE || new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dubai" });
const plusDays = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
export const enforced = (d, today = TODAY) => d.iso < today;

test("لا صفحة إماراتية تذكر موعد تعيين منقضياً بلا قرينة ماضٍ", (t) => {
  assert.match(TODAY, /^\d{4}-\d{2}-\d{2}$/, `BUILD_DATE ${TODAY}`);
  const files = htmlFiles(SITE).filter((f) => uae(relative(SITE, f)));
  assert.ok(files.length > 100, `عدد الصفحات ${files.length}`);
  const due = DEADLINES.filter((d) => enforced(d));
  const soon = DEADLINES.filter((d) => !enforced(d) && d.iso <= plusDays(TODAY, 30));
  const hits = [];
  const warn = new Map(soon.map((d) => [d.iso, 0]));
  for (const f of files) {
    const html = readFileSync(f, "utf8");
    for (const h of findUnmarked(html, due)) hits.push(`${relative(SITE, f)} [${h.kind}] ${h.iso}: «${h.text}»`);
    for (const h of findUnmarked(html, soon)) warn.set(h.iso, warn.get(h.iso) + 1);
  }
  for (const [iso, n] of warn) if (n) t.diagnostic(`إنذار: ${iso} ينقضي خلال 30 يوماً و${n} موضعاً يذكره بلا قرينة ماضٍ، ويفشل هذا الفحص من اليوم التالي له ما لم تُحدَّث صياغتها`);
  assert.ok(due.some((d) => d.iso === "2026-10-30") || TODAY <= "2026-10-30", "موعد 30 أكتوبر 2026 مفروض بعد انقضائه");
  assert.deepEqual(hits, []);
});

test("الفحص يفشل على موعد منقضٍ مزروع ويقبل قرائن الماضي والخبر", () => {
  const d = DEADLINES.filter((x) => x.iso === "2026-10-30");
  const bad = [
    "<p>من إيراده 50 مليون درهم فأكثر يعيّن مزوّداً حتى 30 أكتوبر 2026.</p>",
    "<table><tr><td>إيراد 50 مليون درهم أو أكثر</td><td>30 أكتوبر 2026</td><td>1 يناير 2027</td></tr></table>",
    "<meta name=\"description\" content=\"وعلاقتها بموعدي 30 أكتوبر 2026 و1 يناير 2027.\">",
    "<script type=\"application/ld+json\">{\"@type\":\"Answer\",\"text\":\"Appoint an ASP by October 30, 2026.\"}</script>",
    "<p>The Guidelines table gives 30&nbsp;October 2026. Both dates have passed.</p>",
  ];
  for (const h of bad) assert.equal(findUnmarked(h, d).length, 1, h);
  const good = [
    "<p>انقضى موعد تعيين المزوّد للفئة الكبيرة (إيراد 50 مليون درهم أو أكثر) في 30 أكتوبر 2026، وموعد التطبيق 1 يناير 2027 قائم.</p>",
    "<table><tr><td>إيراد 50 مليون درهم أو أكثر</td><td>30 أكتوبر 2026 (انقضى)</td><td>1 يناير 2027</td></tr></table>",
    "<li>إعلان تحديث الغرامات الإدارية، وزارة المالية، 30 أكتوبر 2026</li>",
    "<table><tr><td>30 أكتوبر 2026</td><td>خبر وزارة المالية عن قرار الغرامات الجديد</td></tr></table>",
    "<p>The large group’s appointment deadline, 30 October 2026, has passed: see section 8.3.</p>",
  ];
  for (const h of good) assert.equal(findUnmarked(h, d).length, 0, h);
});

test("الموعد يُفرض من اليوم التالي لتاريخه", () => {
  const [oct] = DEADLINES;
  assert.equal(enforced(oct, "2026-10-30"), false);
  assert.equal(enforced(oct, "2026-10-31"), true);
  assert.equal(enforced(DEADLINES[1], "2027-03-31"), false);
  assert.equal(enforced(DEADLINES[1], "2027-04-01"), true);
});
