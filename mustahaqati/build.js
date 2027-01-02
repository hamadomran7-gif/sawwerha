#!/usr/bin/env node
/**
 * مولّد موقع «مستحقاتي» — بدون أي اعتماديات خارجية.
 * الاستخدام:  node build.js            → يبني المجلد dist/
 *             node build.js --check    → يبني ويتحقق من الروابط الداخلية
 *
 * كل صفحة في src/pages/<slug>.html تبدأ بكتلة JSON بين السطرين ---json و ---
 * تصف العنوان والوصف والأسئلة الشائعة والمصادر، ثم يأتي محتوى الصفحة (HTML).
 *
 * حقول اختيارية في كتلة JSON:
 *   hub: "ae"            صفحة محورية لدولة: {{hub_list}} يُستبدل بكل صفحاتها
 *   parent: "<slug>"     صفحة سيناريو تابعة لحاسبة (تظهر في «حالات شائعة» داخل الحاسبة الأم)
 *   article: true        مقال/بيانات (يحصل على Article في البيانات المنظمة)
 *   embed: "<slug>"      (في الحاسبة الأم) اسم صفحة التضمين لعرض كود «أضف الحاسبة إلى موقعك»
 *   embedOf: "<slug>"    (في صفحة التضمين) الحاسبة الأصلية؛ تُبنى بقالب مختصر بلا إعلانات
 *   path: "a/b"          مسار مخصص بدلاً من slug
 *
 * أجزاء قابلة لإعادة الاستخدام: {{partial:<name> key=value ...}} من src/partials/<name>.html
 * جداول محسوبة من المعادلات نفسها: {{table:<name> key=value ...}} (انظر TABLES أدناه)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(ROOT, "src");
let DIST = path.join(ROOT, "dist");
const site = JSON.parse(fs.readFileSync(path.join(SRC, "..", "site.json"), "utf8"));
const rules = JSON.parse(fs.readFileSync(path.join(SRC, "rules.json"), "utf8"));
const layout = fs.readFileSync(path.join(SRC, "layout.html"), "utf8");
const layoutEmbed = fs.readFileSync(path.join(SRC, "layout-embed.html"), "utf8");
const layoutEn = fs.readFileSync(path.join(SRC, "layout-en.html"), "utf8");
// البند 120: صفحات قليلة الظهور تُخرج من الفهرس (noindex,follow) وتُحذف من الخريطة وروابط hreflang، ونصها وروابطها كما هي
const LOW_NOINDEX_FILE = path.join(SRC, "noindex-low-impressions.json");
const LOW_NOINDEX_DATA = fs.existsSync(LOW_NOINDEX_FILE) ? JSON.parse(fs.readFileSync(LOW_NOINDEX_FILE, "utf8")) : { pages: [] };
const LOW_NOINDEX = new Set(LOW_NOINDEX_DATA.pages.map((p) => p.path));
// البند 128: صفحات أُعيدت إلى الفهرس (أهداف بطاقات «الأكثر طلباً الآن» في الرئيسية)؛ lastmod في الخريطة = on أو updated أيهما أحدث
const REINDEXED = new Map(((LOW_NOINDEX_DATA.reindexed && LOW_NOINDEX_DATA.reindexed.pages) || []).map((p) => [p.path, p.on]));

const COUNTRY_NAMES = { ae: "الإمارات", sa: "السعودية", gcc: "الخليج", qa: "قطر", kw: "الكويت", om: "عُمان", bh: "البحرين", all: "عام" };
const CURRENCY = { ae: "AED", sa: "SAR", qa: "QAR", kw: "KWD", om: "OMR", bh: "BHD", gcc: "AED" };
const CATEGORY_NAMES = {
  eos: "نهاية الخدمة",
  salary: "الراتب والتأمينات",
  leave: "الإجازات والعمل الإضافي",
  finance: "القروض والتمويل",
  fees: "الإقامة والرسوم الحكومية",
  property: "العقار",
  tax: "الضرائب",
  tools: "أدوات عامة",
};
const CATEGORY_ORDER = ["eos", "salary", "leave", "finance", "fees", "property", "tax", "tools"];

/* اللغات: العربية أساس الموقع، والإنجليزية لصفحات مختارة تحت /en/ (meta.lang = "en"). */
const langOf = (m) => m.lang || "ar";
const SITE_NAME = { ar: site.name, en: site.nameEn || "Mustahaqati" };
const T = {
  ar: {
    home: "الرئيسية",
    crumbs: "مسار التنقل",
    related: "حاسبات وصفحات ذات صلة",
    allIn: (c) => `كل حاسبات ${c} وحقوق الموظف فيها ←`,
    scenarios: "حالات شائعة بالتفصيل",
    faq: "أسئلة شائعة",
    sources: "المصادر",
    lastReview: (d) => `آخر مراجعة للأرقام والمعادلات في هذه الصفحة: ${d}.`,
    byline: (link, d) => `إعداد ومراجعة: ${link} · آخر تحديث: ${d}`,
    team: (n) => `فريق ${n}`,
    countries: COUNTRY_NAMES,
    categories: CATEGORY_NAMES,
  },
  en: {
    home: "Home",
    crumbs: "Breadcrumb",
    related: "Related calculators",
    allIn: (c) => `All ${c} calculators →`,
    scenarios: "Common cases",
    faq: "Frequently asked questions",
    sources: "Sources",
    lastReview: (d) => `Figures and formulas on this page were last reviewed on ${d}.`,
    byline: (link, d) => `Prepared and reviewed by ${link} · Last updated: ${d}`,
    team: (n) => `the ${n} team`,
    countries: { ae: "UAE", sa: "Saudi Arabia", gcc: "GCC", qa: "Qatar", kw: "Kuwait", om: "Oman", bh: "Bahrain", all: "General" },
    categories: { eos: "End of service", salary: "Salary, pensions and social insurance", leave: "Leave and overtime", finance: "Loans and finance", fees: "Residence and government fees", property: "Property", tax: "Tax", tools: "Everyday tools" },
  },
};
const homeSlug = (lang) => (lang === "en" ? "en-index" : "index");

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function readPages() {
  const dir = path.join(SRC, "pages");
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".html"))
    .sort()
    .map((f) => {
      const raw = fs.readFileSync(path.join(dir, f), "utf8");
      const m = raw.match(/^---json\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/);
      if (!m) throw new Error(`الصفحة ${f} بلا كتلة JSON في بدايتها`);
      const meta = JSON.parse(m[1]);
      meta.slug = meta.slug || f.replace(/\.html$/, "");
      meta.updated = meta.updated || site.lastReview;
      return { meta, body: m[2] };
    });
}

// في وضع المعاينة (--preview) تُكتب الروابط صريحة إلى index.html لأن مضيف المعاينة لا يخدم الفهارس تلقائياً
let PREVIEW = false;
const ix = () => (PREVIEW ? "index.html" : "");
const pagePath = (meta) => meta.path || meta.slug;
function pageUrl(meta) {
  return meta.slug === "index" ? ix() : `${pagePath(meta)}/${ix()}`;
}
function rootFor(meta) {
  if (meta.slug === "index") return "";
  if (meta.slug === "404") return "/";
  return "../".repeat(pagePath(meta).split("/").length);
}

function render(tpl, vars) {
  return tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => (k in vars ? vars[k] : ""));
}

/** صفحة محتوى (تظهر في الروابط والمحاور والبيانات المنظمة) — تُستبعد الصفحات القانونية والتضمين. */
function isContent(m) {
  return !m.noindex && !m.embedOf && m.slug !== "index" && m.slug !== "404" && !!(m.tool || m.parent || m.hub || m.article);
}

/* ------------------------------------------------------------------ */
/* الأجزاء القابلة لإعادة الاستخدام والجداول المحسوبة                  */
/* ------------------------------------------------------------------ */

function parseArgs(s) {
  const out = {};
  for (const m of String(s || "").matchAll(/([\w-]+)=("[^"]*"|\S+)/g)) out[m[1]] = m[2].replace(/^"|"$/g, "");
  return out;
}

function renderPartial(name, params) {
  const file = path.join(SRC, "partials", `${name}.html`);
  let raw = fs.readFileSync(file, "utf8");
  let defaults = {};
  const dm = raw.match(/^<!--defaults\s+(\{[\s\S]*?\})\s*-->\s*\n?/);
  if (dm) {
    defaults = JSON.parse(dm[1]);
    raw = raw.slice(dm[0].length);
  }
  const vals = { ...defaults, ...params };
  return raw
    .replace(/\{\{(\w+)=([\w-]+)\}\}/g, (_, k, v) => (String(vals[k]) === v ? " selected" : ""))
    .replace(/\{\{(\w+)\}\}/g, (all, k) => (k in vals ? esc(vals[k]) : all));
}

const fmt0 = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const fmt2 = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const yearsLabel = (y) => {
  const whole = Math.floor(y + 1e-9);
  const months = Math.round((y - whole) * 12);
  const ys = whole === 0 ? "" : whole === 1 ? "سنة" : whole === 2 ? "سنتان" : whole <= 10 ? `${whole} سنوات` : `${whole} سنة`;
  const ms = months === 0 ? "" : months === 1 ? "شهر" : months === 2 ? "شهران" : months <= 10 ? `${months} أشهر` : `${months} شهراً`;
  return [ys, ms].filter(Boolean).join(" و") || "0";
};
const listNums = (s, fallback) => (s ? String(s).split(",").map(Number) : fallback);
const tableWrap = (caption, head, rows) =>
  `<div class="table-scroll"><table class="data">${caption ? `<caption>${caption}</caption>` : ""}<thead><tr>${head
    .map((h) => `<th scope="col">${h}</th>`)
    .join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i === 0 ? `<th scope="row">${c}</th>` : `<td>${c}</td>`)).join("")}</tr>`).join("")}</tbody></table></div>`;

let calc = null;
const TABLES = {
  /** مكافأة الإمارات: صفوف = سنوات الخدمة، أعمدة = الراتب الأساسي */
  "uae-gratuity-grid"(a) {
    const salaries = listNums(a.salaries, [3000, 5000, 8000, 10000, 15000, 20000, 30000]);
    const years = listNums(a.years, [1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20, 25, 30]);
    const rows = years.map((y) => [yearsLabel(y), ...salaries.map((s) => fmt0.format(calc.uaeGratuity({ basicSalary: s, years: y }).total))]);
    return tableWrap(a.caption || "المكافأة بالدرهم (مقرّبة لأقرب درهم)", ["مدة الخدمة", ...salaries.map((s) => `أساسي ${fmt0.format(s)}`)], rows);
  },
  /** مكافأة الإمارات لراتب واحد عبر عدة مدد */
  "uae-gratuity-years"(a) {
    const basic = Number(a.basic || 8000);
    const years = listNums(a.years, [1, 2, 3, 4, 5, 7, 10]);
    const rows = years.map((y) => {
      const g = calc.uaeGratuity({ basicSalary: basic, years: y });
      return [yearsLabel(y), fmt0.format(g.firstDays + g.secondDays), fmt0.format(g.total)];
    });
    return tableWrap(a.caption || `راتب أساسي ${fmt0.format(basic)} درهم`, ["مدة الخدمة", "أيام الأجر المستحقة", "المكافأة (درهم)"], rows);
  },
  /** English: UAE gratuity grid (rows = years of service, columns = basic salary) */
  "uae-gratuity-grid-en"(a) {
    const salaries = listNums(a.salaries, [3000, 5000, 8000, 10000, 15000, 20000, 30000]);
    const years = listNums(a.years, [1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20, 25, 30]);
    const yl = (y) => `${fmt0.format(y)} ${y === 1 ? "year" : "years"}`;
    const rows = years.map((y) => [yl(y), ...salaries.map((s) => fmt0.format(calc.uaeGratuity({ basicSalary: s, years: y }).total))]);
    return tableWrap(a.caption || "Gratuity in AED (rounded to the nearest dirham)", ["Service", ...salaries.map((s) => `Basic ${fmt0.format(s)}`)], rows);
  },
  /** English: effect of unpaid leave days on UAE gratuity */
  "uae-unpaid-impact-en"(a) {
    const basic = Number(a.basic || 6000);
    const start = a.start || "2021-01-01";
    const end = a.end || "2025-12-31";
    const days = listNums(a.days, [0, 30, 60, 90, 180, 365]);
    const rows = days.map((u) => {
      const d = calc.serviceDuration(start, end, u);
      const g = calc.uaeGratuity({ basicSalary: basic, years: d.decimalYears });
      return [fmt0.format(u), `${d.years} y ${d.months} m ${d.days} d`, g.eligible ? fmt0.format(g.total) : "Not due"];
    });
    return tableWrap(a.caption || "", ["Unpaid days", "Service counted", "Gratuity (AED)"], rows);
  },
  /** أثر أيام الإجازة بدون راتب على المكافأة الإماراتية */
  "uae-unpaid-impact"(a) {
    const basic = Number(a.basic || 6000);
    const start = a.start || "2021-01-01";
    const end = a.end || "2025-12-31";
    const days = listNums(a.days, [0, 30, 60, 90, 180, 365]);
    const rows = days.map((u) => {
      const d = calc.serviceDuration(start, end, u);
      const g = calc.uaeGratuity({ basicSalary: basic, years: d.decimalYears });
      return [fmt0.format(u), `${d.years} س ${d.months} ش ${d.days} ي`, g.eligible ? fmt0.format(g.total) : "لا تُستحق"];
    });
    return tableWrap(a.caption || "", ["أيام بدون راتب", "مدة الخدمة المحتسبة", "المكافأة (درهم)"], rows);
  },
  /** السعودية: المكافأة الكاملة مقابل مكافأة الاستقالة */
  "ksa-resignation-grid"(a) {
    const wage = Number(a.wage || 10000);
    const years = listNums(a.years, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12]);
    const rows = years.map((y) => {
      const full = calc.ksaEndOfService({ wage, years: y, reason: "contract_end" });
      const res = calc.ksaEndOfService({ wage, years: y, reason: "resignation" });
      const frac = res.fraction === 1 ? "كاملة" : res.fraction === 0 ? "لا شيء" : res.fraction > 0.5 ? "الثلثان" : "الثلث";
      return [yearsLabel(y), fmt0.format(full.total), frac, fmt0.format(res.total), fmt0.format(full.total - res.total)];
    });
    return tableWrap(a.caption || `أجر فعلي أخير ${fmt0.format(wage)} ريال`, ["مدة الخدمة", "المكافأة الكاملة", "نسبة الاستقالة", "مكافأة الاستقالة", "الفرق"], rows);
  },
  /** السعودية: اللحظات الفاصلة في الاستقالة */
  "ksa-resignation-thresholds"(a) {
    const wage = Number(a.wage || 10000);
    const pairs = [
      [1 + 11 / 12, 2],
      [5, 5 + 1 / 12],
      [9 + 11 / 12, 10],
    ];
    const rows = pairs.map(([y1, y2]) => {
      const r1 = calc.ksaEndOfService({ wage, years: y1, reason: "resignation" }).total;
      const r2 = calc.ksaEndOfService({ wage, years: y2, reason: "resignation" }).total;
      return [`${yearsLabel(y1)} ← ${yearsLabel(y2)}`, fmt0.format(r1), fmt0.format(r2), `+${fmt0.format(r2 - r1)}`];
    });
    return tableWrap(a.caption || `أجر ${fmt0.format(wage)} ريال`, ["الانتقال", "قبل", "بعد", "الزيادة"], rows);
  },
  /** English: Saudi full award vs resignation award */
  "ksa-resignation-grid-en"(a) {
    const wage = Number(a.wage || 10000);
    const years = listNums(a.years, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12]);
    const yl = (y) => `${fmt0.format(y)} ${y === 1 ? "year" : "years"}`;
    const rows = years.map((y) => {
      const full = calc.ksaEndOfService({ wage, years: y, reason: "contract_end" });
      const res = calc.ksaEndOfService({ wage, years: y, reason: "resignation" });
      const frac = res.fraction === 1 ? "Full" : res.fraction === 0 ? "None" : res.fraction > 0.5 ? "Two thirds" : "One third";
      return [yl(y), fmt0.format(full.total), frac, fmt0.format(res.total), fmt0.format(full.total - res.total)];
    });
    return tableWrap(a.caption || `Last actual wage SAR ${fmt0.format(wage)}`, ["Service", "Full award", "Resignation share", "Resignation award", "Difference"], rows);
  },
  /** English: Saudi resignation thresholds */
  "ksa-resignation-thresholds-en"(a) {
    const wage = Number(a.wage || 10000);
    const yl = (y) => {
      const whole = Math.floor(y + 1e-9);
      const m = Math.round((y - whole) * 12);
      return [whole ? `${whole} ${whole === 1 ? "year" : "years"}` : "", m ? `${m} ${m === 1 ? "month" : "months"}` : ""].filter(Boolean).join(" ");
    };
    const pairs = [
      [1 + 11 / 12, 2],
      [5, 5 + 1 / 12],
      [9 + 11 / 12, 10],
    ];
    const rows = pairs.map(([y1, y2]) => {
      const r1 = calc.ksaEndOfService({ wage, years: y1, reason: "resignation" }).total;
      const r2 = calc.ksaEndOfService({ wage, years: y2, reason: "resignation" }).total;
      return [`${yl(y1)} → ${yl(y2)}`, fmt0.format(r1), fmt0.format(r2), `+${fmt0.format(r2 - r1)}`];
    });
    return tableWrap(a.caption || `Wage SAR ${fmt0.format(wage)}`, ["Step", "Before", "After", "Increase"], rows);
  },
  /** مقارنة دول الخليج الست لأجر 10,000 بالعملة المحلية */
  "gcc-compare"(a) {
    const w = Number(a.wage || 10000);
    const years = listNums(a.years, [1, 3.5, 5, 12, 25]);
    const om = (y) => w * y * rules.om.eos.currentMonthsPerYear;
    const bh = (y) => w * (Math.min(y, rules.bh.eos.firstYears) * rules.bh.eos.monthsFirst + Math.max(0, y - rules.bh.eos.firstYears) * rules.bh.eos.monthsAfter);
    const rowsFor = (reason) =>
      years.map((y) => [
        yearsLabel(y),
        fmt0.format(calc.uaeGratuity({ basicSalary: w, years: y }).total),
        fmt0.format(calc.ksaEndOfService({ wage: w, years: y, reason: reason === "resignation" ? "resignation" : "contract_end" }).total),
        fmt0.format(calc.qatarGratuity({ basicSalary: w, years: y }).total),
        fmt0.format(calc.kuwaitIndemnity({ wage: w, years: y, reason }).total),
        fmt0.format(om(y)),
        fmt0.format(bh(y)),
      ]);
    const head = ["مدة الخدمة", "الإمارات", "السعودية", "قطر", "الكويت", "عُمان", "البحرين"];
    return (
      tableWrap(`إنهاء من صاحب العمل أو انتهاء العقد — أجر ${fmt0.format(w)} بالعملة المحلية`, head, rowsFor("employer")) +
      tableWrap(`استقالة العامل — أجر ${fmt0.format(w)} بالعملة المحلية`, head, rowsFor("resignation"))
    );
  },
  /** النسخة الإنجليزية من مقارنة الخليج */
  "gcc-compare-en"(a) {
    const w = Number(a.wage || 10000);
    const years = listNums(a.years, [1, 3.5, 5, 12, 25]);
    const om = (y) => w * y * rules.om.eos.currentMonthsPerYear;
    const bh = (y) => w * (Math.min(y, rules.bh.eos.firstYears) * rules.bh.eos.monthsFirst + Math.max(0, y - rules.bh.eos.firstYears) * rules.bh.eos.monthsAfter);
    const label = (y) => {
      const whole = Math.floor(y + 1e-9), months = Math.round((y - whole) * 12);
      return [whole ? `${whole} year${whole === 1 ? "" : "s"}` : "", months ? `${months} month${months === 1 ? "" : "s"}` : ""].filter(Boolean).join(" ") || "0";
    };
    const rowsFor = (reason) =>
      years.map((y) => [
        label(y),
        fmt0.format(calc.uaeGratuity({ basicSalary: w, years: y }).total),
        fmt0.format(calc.ksaEndOfService({ wage: w, years: y, reason: reason === "resignation" ? "resignation" : "contract_end" }).total),
        fmt0.format(calc.qatarGratuity({ basicSalary: w, years: y }).total),
        fmt0.format(calc.kuwaitIndemnity({ wage: w, years: y, reason }).total),
        fmt0.format(om(y)),
        fmt0.format(bh(y)),
      ]);
    const head = ["Service", "UAE", "Saudi Arabia", "Qatar", "Kuwait", "Oman", "Bahrain"];
    return (
      tableWrap(`Terminated by the employer or contract ended — wage ${fmt0.format(w)} in local currency`, head, rowsFor("employer")) +
      tableWrap(`Employee resigns — wage ${fmt0.format(w)} in local currency`, head, rowsFor("resignation"))
    );
  },
  /** السعودية: استقالة عادية مقابل استثناء المادة 87 */
  /** السعودية: فاتورة الكهرباء الشهرية بالتعرفة الجديدة والسابقة حسب الاستهلاك (سكني، شاملة الضريبة) */
  "ksa-electricity-grid"(a) {
    const en = a.lang === "en";
    const kwh = listNums(a.kwh, [500, 1000, 1500, 2000, 3000, 4000, 5000, 6000, 8000, 10000]);
    const amps = Number(a.amps || 60);
    const rows = kwh.map((k) => {
      const n = calc.ksaElectricityBill({ kwh: k, sector: "residential", amps, tariff: "new" });
      const o = calc.ksaElectricityBill({ kwh: k, sector: "residential", tariff: "old", fixedOverride: 0 });
      return [fmt0.format(k), fmt2.format(o.total), fmt2.format(n.total), `+${fmt2.format(n.total - o.total)}`];
    });
    return tableWrap(
      a.caption || (en ? "Monthly bill including 15% VAT (SAR), breaker under 100 A" : "الفاتورة الشهرية شاملة الضريبة 15% (ريال)، قاطع أقل من 100 أمبير"),
      en ? ["kWh a month", "Previous tariff", "2027 tariff", "Difference"] : ["الاستهلاك (ك.و.س)", "التعرفة السابقة", "تعرفة 2027", "الفرق"],
      rows
    );
  },
  /** السعودية: فاتورة المياه الشهرية بالتعرفة الجديدة والسابقة حسب الاستهلاك (سكني، عداد حتى 20 مم، شاملة الضريبة) */
  "ksa-water-grid"(a) {
    const en = a.lang === "en";
    const m3 = listNums(a.m3, [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 80]);
    const sewer = a.sewer !== "no";
    const rows = m3.map((q) => {
      const n = calc.ksaWaterBill({ m3: q, sewer });
      const o = calc.ksaWaterBill({ m3: q, sewer, tariff: "current" });
      return [fmt0.format(q), fmt2.format(o.total), fmt2.format(n.total), `+${fmt2.format(n.total - o.total)}`];
    });
    return tableWrap(
      a.caption || (en ? "Monthly bill including 15% VAT (SAR), meter up to 20 mm, connected to sewage" : "الفاتورة الشهرية شاملة الضريبة 15% (ريال)، عداد حتى 20 مم، متصل بالصرف"),
      en ? ["m³ a month", "Previous tariff", "2027 tariff", "Difference"] : ["الاستهلاك (م³)", "التعرفة السابقة", "تعرفة 2027", "الفرق"],
      rows
    );
  },
  /** السعودية: معاش التأمينات حسب سنوات الاشتراك والأجر (النظام السابق أو الجديد) مع الحد الأدنى */
  "ksa-pension-grid"(a) {
    const en = a.lang === "en";
    const P = rules.sa.pension;
    const isNew = a.system === "new";
    const salaries = listNums(a.salaries, [4000, 6000, 8000, 10000, 15000, 20000, 30000]);
    const years = listNums(a.years, isNew ? [15, 20, 25, 30, 35, 40] : [10, 15, 20, 25, 30, 35, 40]);
    const cell = (S, y) => {
      const m = y * 12;
      if (isNew) {
        const N = P.new;
        const base = Math.min(N.maxPct * S, N.accrualPerYear * S * y);
        const mm = Math.min(m, N.minPensionFullMonths);
        const minimum = N.minPensionFull - (N.minPensionFullMonths - mm) * ((N.minPensionFull - N.minPensionFloor) / (N.minPensionFullMonths - N.minPensionFloorMonths));
        return base < minimum ? `${fmt0.format(minimum)}*` : fmt0.format(base);
      }
      const L = P.legacy;
      const base = Math.min(L.maxPct * S, (S * m) / L.divisorMonths);
      return base < L.minPension ? `${fmt0.format(L.minPension)}*` : fmt0.format(base);
    };
    const yl = (y) => (en ? `${fmt0.format(y)} years` : yearsLabel(y));
    const rows = years.map((y) => [yl(y), ...salaries.map((S) => cell(S, y))]);
    return tableWrap(
      a.caption || (en ? (isNew ? "New system (from 3 July 2024) at age 65 — SAR a month" : "Previous system — SAR a month") : isNew ? "النظام الجديد (من 3 يوليو 2024) عند سن 65 — ريال شهرياً" : "النظام السابق — ريال شهرياً"),
      [en ? "Contribution period" : "مدة الاشتراك", ...salaries.map((S) => (en ? `Average ${fmt0.format(S)}` : `متوسط ${fmt0.format(S)}`))],
      rows
    );
  },
  /** الإمارات: معاش المواطن حسب سنوات الخدمة وراتب حساب المعاش (القانون القديم أو الجديد، أو صندوق أبوظبي system=ad) */
  "uae-pension-grid"(a) {
    const en = a.lang === "en";
    const isAd = a.system === "ad";
    const isNew = a.system === "new";
    const A = rules.ae.pension;
    const D = rules.ae.abuDhabiPension;
    const L = isNew ? A.new : A.legacy;
    const salaries = listNums(a.salaries, [10000, 15000, 20000, 30000, 40000, 50000, 70000]);
    const years = listNums(a.years, [15, 20, 25, 30, 35]);
    const pct = (y) =>
      isAd
        ? Math.min(D.maxPct, D.accrualFirst * Math.min(y, D.firstYears) + D.accrualAfter * Math.max(0, Math.min(y, D.maxYears) - D.firstYears))
        : isNew
        ? Math.min(L.maxPct, Math.min(y, L.breakYears) * L.accrualUpTo30 + Math.max(0, y - L.breakYears) * L.accrualOver30)
        : Math.min(L.maxPct, L.basePct + (y - L.baseYears) * L.stepPct);
    const cell = (S, y) => {
      const base = Math.min(S, isAd ? D.existing.cap : L.salaryMax);
      const v = base * pct(y);
      const min = isAd ? D.minPension : isNew ? L.minPension : 0;
      if (min && v < min) return `${fmt0.format(min)}*`;
      return fmt0.format(v);
    };
    const yl = (y) => (en ? `${fmt0.format(y)} years` : yearsLabel(y));
    const rows = years.map((y) => [`${yl(y)} (${fmt2.format(pct(y) * 100).replace(/\.?0+$/, "")}%)`, ...salaries.map((S) => cell(S, y))]);
    const cap = en
      ? isAd ? "Abu Dhabi Pension Fund (after Law 18/2023) — AED a month" : isNew ? "New law (from 31 October 2023) — AED a month" : "Old law (registered before 31 October 2023) — AED a month"
      : isAd ? "صندوق أبوظبي للمعاشات (بعد القانون 18/2023) — درهم شهرياً" : isNew ? "القانون الجديد (من 31 أكتوبر 2023) — درهم شهرياً" : "القانون القديم (المسجلون قبل 31 أكتوبر 2023) — درهم شهرياً";
    return tableWrap(
      a.caption || cap,
      [en ? "Service (percentage)" : "مدة الخدمة (النسبة)", ...salaries.map((S) => (en ? `Salary ${fmt0.format(S)}` : `راتب ${fmt0.format(S)}`))],
      rows
    );
  },
  /** السعودية: مكافأة نهاية الخدمة الكاملة (المادة 84) حسب سنوات الخدمة والأجر */
  "ksa-eos-grid"(a) {
    const en = a.lang === "en";
    const reason = a.reason || "contract_end";
    const wages = listNums(a.wages, [4000, 6000, 8000, 10000, 15000, 20000, 30000]);
    const years = listNums(a.years, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 30]);
    const yl = (y) => (en ? `${fmt0.format(y)} ${y === 1 ? "year" : "years"}` : yearsLabel(y));
    const rows = years.map((y) => [yl(y), ...wages.map((w) => fmt0.format(calc.ksaEndOfService({ wage: w, years: y, reason }).total))]);
    return tableWrap(
      a.caption || (en ? "End-of-service award in SAR (rounded)" : "المكافأة بالريال (مقرّبة لأقرب ريال)"),
      [en ? "Service" : "مدة الخدمة", ...wages.map((w) => (en ? `Wage ${fmt0.format(w)}` : `أجر ${fmt0.format(w)}`))],
      rows
    );
  },
  /** الكويت: مكافأة نهاية الخدمة (المادة 51) حسب الأجر وسنوات الخدمة، أو الاستقالة (المادة 53) */
  "kw-eos-grid"(a) {
    const en = a.lang === "en";
    const reason = a.reason || "employer";
    const wages = listNums(a.wages, [300, 500, 800, 1000, 1500, 2000, 3000]);
    const years = listNums(a.years, [1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20, 25]);
    const yl = (y) => (en ? `${fmt0.format(y)} ${y === 1 ? "year" : "years"}` : yearsLabel(y));
    const rows = years.map((y) => [yl(y), ...wages.map((w) => fmt0.format(calc.kuwaitIndemnity({ wage: w, years: y, reason }).total))]);
    return tableWrap(
      a.caption || (en ? "Indemnity in KWD (rounded), daily wage = monthly ÷ 26" : "المكافأة بالدينار (مقرّبة)، الأجر اليومي = الشهري ÷ 26"),
      [en ? "Service" : "مدة الخدمة", ...wages.map((w) => (en ? `Wage ${fmt0.format(w)}` : `أجر ${fmt0.format(w)}`))],
      rows
    );
  },
  /** قطر: مكافأة نهاية الخدمة (المادة 54) حسب الأجر الأساسي وسنوات الخدمة */
  "qa-eos-grid"(a) {
    const en = a.lang === "en";
    const salaries = listNums(a.salaries, [1000, 2000, 3000, 5000, 8000, 10000, 15000, 20000]);
    const years = listNums(a.years, [1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20, 25]);
    const yl = (y) => (en ? `${fmt0.format(y)} ${y === 1 ? "year" : "years"}` : yearsLabel(y));
    const rows = years.map((y) => [yl(y), ...salaries.map((sv) => fmt0.format(calc.qatarGratuity({ basicSalary: sv, years: y }).total))]);
    return tableWrap(
      a.caption || (en ? "Gratuity in QAR (rounded): 21 days of basic salary per year" : "المكافأة بالريال القطري (مقرّبة): 21 يوماً من الأجر الأساسي عن كل سنة"),
      [en ? "Service" : "مدة الخدمة", ...salaries.map((sv) => (en ? `Basic ${fmt0.format(sv)}` : `أساسي ${fmt0.format(sv)}`))],
      rows
    );
  },
  /** البحرين: مكافأة نهاية الخدمة لغير البحرينيين (المادة 116) — نصف شهر عن كل سنة من أول 3 ثم شهر، على الأجر الأخير */
  "bh-eos-grid"(a) {
    const en = a.lang === "en";
    const B = rules.bh.eos;
    const wages = listNums(a.wages, [200, 300, 400, 500, 800, 1000, 1500, 2000]);
    const years = listNums(a.years, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25]);
    const months = (y) => Math.min(y, B.firstYears) * B.monthsFirst + Math.max(0, y - B.firstYears) * B.monthsAfter;
    const yl = (y) => (en ? `${fmt0.format(y)} ${y === 1 ? "year" : "years"}` : yearsLabel(y));
    const rows = years.map((y) => [`${yl(y)} (${fmt2.format(months(y)).replace(/\.?0+$/, "")} ${en ? "mo." : "شهر"})`, ...wages.map((w) => fmt0.format(months(y) * w))]);
    return tableWrap(
      a.caption || (en ? "Gratuity in BHD (rounded): half a month per year for the first 3 years, then a month" : "المكافأة بالدينار البحريني (مقرّبة): نصف شهر عن كل سنة من أول 3 سنوات ثم شهر"),
      [en ? "Service (months of wage)" : "مدة الخدمة (أشهر الأجر)", ...wages.map((w) => (en ? `Wage ${fmt0.format(w)}` : `أجر ${fmt0.format(w)}`))],
      rows
    );
  },
  /** العطل الرسمية لدولة: الاسم، الأيام، ما تبقى من 2026، و2027 (رسمي أو متوقع).
   *  from=YYYY-MM-DD يُسقط الأيام السابقة له، فيبقى الجدول الثابت صحيحاً بعد انتهاء عطلة دون بناء جديد. */
  holidays(a) {
    const en = a.lang === "en";
    const H = rules[a.country].holidays;
    const from = /^\d{4}-\d{2}-\d{2}$/.test(a.from || "") ? a.from : "";
    const upto = (list) => (from && list ? list.filter((iso) => iso >= from) : list);
    const fmt = new Intl.DateTimeFormat(en ? "en-GB" : "ar-u-nu-latn", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
    const D = (iso) => fmt.format(new Date(`${iso}T00:00:00Z`));
    const runs = (list) => calc.dateRuns(list || []).map((r) => (r.days === 1 ? D(r.start) : `${D(r.start)} – ${D(r.end)}`));
    const cell = (list, alt, official) => {
      if (!list || !list.length) return "—";
      let txt = runs(list).join(en ? "; " : " و");
      if (alt && alt.length && alt.join() !== list.join()) txt += en ? ` (or ${runs(alt).join("; ")})` : ` (أو ${runs(alt).join(" و")})`;
      return txt + (official ? "" : en ? " · expected" : " · متوقع");
    };
    const daysLabel = (it) => {
      const n = it.daysMax ? `${it.days}–${it.daysMax}` : String(it.days);
      return en ? `${n} ${it.days === 1 && !it.daysMax ? "day" : "days"}` : it.daysMax ? `${n} أيام` : it.days === 1 ? "يوم" : it.days === 2 ? "يومان" : `${it.days} أيام`;
    };
    const rows = H.items.map((it) => [en ? it.en : it.ar, daysLabel(it), cell(upto(it.d2026), null, it.official2026), cell(upto(it.d2027), upto(it.alt2027), it.official2027)]);
    return tableWrap(a.caption || "", en ? ["Holiday", "Days", "Rest of 2026", "2027"] : ["العطلة", "الأيام", "ما تبقى من 2026", "2027"], rows);
  },
  /** التقويم الهجري لسنة كاملة بتقويم أم القرى: أول كل شهر بالميلادي وعدد أيامه */
  "hijri-year"(a) {
    const en = a.lang === "en";
    const y = Number(a.year || 1448);
    const AR = ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة", "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"];
    const EN = ["Muharram", "Safar", "Rabi al-Awwal", "Rabi al-Thani", "Jumada al-Ula", "Jumada al-Akhirah", "Rajab", "Sha'ban", "Ramadan", "Shawwal", "Dhu al-Qa'dah", "Dhu al-Hijjah"];
    const fmt = new Intl.DateTimeFormat(en ? "en-GB" : "ar-u-nu-latn", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    const rows = AR.map((name, i) => {
      const g = calc.hijriMonthGrid({ year: y, month: i + 1 });
      return [`${en ? EN[i] : name} ${y}`, fmt.format(new Date(`${g.start}T00:00:00Z`)), fmt.format(new Date(`${g.end}T00:00:00Z`)), en ? `${g.length} days` : `${g.length} يوماً`];
    });
    return tableWrap(a.caption || "", en ? ["Hijri month", "First day", "Last day", "Length"] : ["الشهر الهجري", "أوله", "آخره", "عدد أيامه"], rows);
  },
  "school-calendar"(a) {
    const en = a.lang === "en";
    const S = calc.schoolEvents({ country: a.country || "sa", variant: a.variant });
    const df = new Intl.DateTimeFormat(en ? "en-GB" : "ar-u-nu-latn", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
    const D = (iso) => df.format(new Date(`${iso}T00:00:00Z`));
    const cnt = (n) => (en ? `${n} ${n === 1 ? "day" : "days"}` : n === 1 ? "يوم واحد" : n === 2 ? "يومان" : n <= 10 ? `${n} أيام` : `${n} يوماً`);
    const aud = a.audience || "students";
    const rows = S.events
      .filter((e) => !e.official && e.type !== "exams" && (aud === "teachers" ? e.audience !== "students" : e.audience !== "teachers"))
      .map((e) => {
        const days = Math.round((new Date(`${e.end}T00:00:00Z`) - new Date(`${e.start}T00:00:00Z`)) / 86400000) + 1;
        const when = e.start === e.end ? D(e.start) : `${D(e.start)} – ${D(e.end)}`;
        const len = e.type === "break" || e.type === "holiday" ? cnt(days) : "—";
        const back = e.returnDate ? (en ? `Back ${D(e.returnDate)}` : `العودة ${D(e.returnDate)}`) : "";
        return [en ? e.nameEn || e.nameAr : e.nameAr, when, len, back || "—"];
      });
    return tableWrap(a.caption || "", en ? ["Event", "Dates", "Length", "Return"] : ["الحدث", "التاريخ", "المدة", "العودة"], rows);
  },
  "ksa-transfer-fees"(a) {
    const en = a.lang === "en";
    const T = calc.rules.sa.transferFees;
    const f = (n) => fmt0.format(n);
    const rows = en
      ? [
          ["1st transfer", f(T.fees[0]), f(T.fees[0])],
          ["2nd transfer", f(T.fees[1]), f(T.fees[1])],
          ["3rd transfer", f(T.fees[2]), f(T.fees[2])],
          ["4th transfer", `${f(T.fees[2])} (cap)`, `${f(T.fees[2])} (assumed; not published)`],
          ["5th and later", `${f(T.fees[2])} (cap)`, `Not allowed (max ${T.domesticMaxTransfers} transfers)`],
        ]
      : [
          ["النقل الأول", f(T.fees[0]), f(T.fees[0])],
          ["النقل الثاني", f(T.fees[1]), f(T.fees[1])],
          ["النقل الثالث", f(T.fees[2]), f(T.fees[2])],
          ["النقل الرابع", `${f(T.fees[2])} (حدٌّ أعلى)`, `${f(T.fees[2])} (مفترض، لم يُنشر)`],
          ["الخامس فأكثر", `${f(T.fees[2])} (حدٌّ أعلى)`, `غير متاح (${T.domesticMaxTransfers} نقلات حداً أقصى)`],
        ];
    return tableWrap(a.caption || "", en ? ["Transfer", "Establishment worker (SAR)", "Domestic worker (SAR)"] : ["النقل", "عامل منشأة (ريال)", "عامل منزلي (ريال)"], rows);
  },
  "ksa-domestic-transfer-caps"(a) {
    const en = a.lang === "en";
    const caps = calc.rules.sa.transferFees.domesticCaps2023;
    const N = en
      ? { PH: "Philippines", ID: "Indonesia", LK: "Sri Lanka", BD: "Bangladesh", KE: "Kenya", UG: "Uganda", SL: "Sierra Leone", BI: "Burundi", ET: "Ethiopia" }
      : { PH: "الفلبين", ID: "إندونيسيا", LK: "سريلانكا", BD: "بنغلاديش", KE: "كينيا", UG: "أوغندا", SL: "سيراليون", BI: "بوروندي", ET: "إثيوبيا" };
    const rows = Object.entries(caps).sort((x, y) => y[1] - x[1]).map(([k, v]) => [N[k] || k, fmt0.format(v)]);
    const cap = en
      ? "Musaned transfer-cost caps announced at launch (August 2023); they may have changed, so check the cap shown in Musaned"
      : "سقف تكلفة النقل في مساند كما أُعلن عند إطلاق الخدمة (أغسطس 2023)، وقد يكون عُدّل، فتحقق من السقف الظاهر في مساند";
    return tableWrap(a.caption || cap, en ? ["Nationality", "Cap (SAR)"] : ["الجنسية", "السقف (ريال)"], rows);
  },
  "ksa-recruit-caps"(a) {
    const en = a.lang === "en";
    const R = calc.rules.sa.recruitCost;
    const N = en
      ? { PH: "Philippines", LK: "Sri Lanka", BD: "Bangladesh", TH: "Thailand", KE: "Kenya", UG: "Uganda", SL: "Sierra Leone", BI: "Burundi", ET: "Ethiopia", TZ: "Tanzania" }
      : { PH: "الفلبين", LK: "سريلانكا", BD: "بنغلاديش", TH: "تايلاند", KE: "كينيا", UG: "أوغندا", SL: "سيراليون", BI: "بوروندي", ET: "إثيوبيا", TZ: "تنزانيا" };
    const f2 = (n) => (Number.isInteger(n) ? fmt0.format(n) : n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
    const df = new Intl.DateTimeFormat(en ? "en-GB" : "ar-u-nu-latn", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    const rows = R.caps.map((c) => {
      const gross = c.vatIncluded ? c.max : Math.round(c.max * (1 + R.vatRate) * 100) / 100;
      const avg = R.avgJul2026[c.nat];
      return [N[c.nat], `${fmt0.format(c.max)}${c.vatIncluded ? (en ? " (incl. VAT)" : " (شامل الضريبة)") : ""}`, f2(gross), avg ? fmt0.format(avg) : "—", df.format(new Date(`${c.since}T00:00:00Z`))];
    });
    return tableWrap(
      a.caption || (en ? "Amounts in SAR. Averages are Musaned's July 2026 contract averages, including VAT." : "المبالغ بالريال. المتوسط من بيانات مساند لعقود يوليو 2026 شاملاً الضريبة."),
      en ? ["Nationality", "Cap", "Cap with 15% VAT", "Average paid (Jul 2026)", "Cap set on"] : ["الجنسية", "السقف", "السقف مع الضريبة 15%", "متوسط المدفوع (يوليو 2026)", "تاريخ السقف"],
      rows
    );
  },
  "qa-recruit-caps"(a) {
    const en = a.lang === "en";
    const Q = calc.rules.qa.recruitCost;
    const N = en ? { ID: "Indonesia", LK: "Sri Lanka", PH: "Philippines", BD: "Bangladesh", IN: "India", KE: "Kenya", ET: "Ethiopia" } : { ID: "إندونيسيا", LK: "سريلانكا", PH: "الفلبين", BD: "بنغلاديش", IN: "الهند", KE: "كينيا", ET: "إثيوبيا" };
    const rows = Object.entries(Q.caps).map(([k, v]) => [N[k], fmt0.format(v), fmt0.format((v * Q.depositPct) / 100)]);
    return tableWrap(a.caption || (en ? "Amounts in QAR, covering all recruitment costs and fees except quarantine" : "المبالغ بالريال القطري، وتشمل كل تكاليف الاستقدام ورسومه عدا الحجر الصحي"), en ? ["Nationality", "Maximum price", "50% due at contract"] : ["الجنسية", "الحد الأعلى للسعر", "50% عند التعاقد"], rows);
  },
  "qa-recruit-refund"(a) {
    const en = a.lang === "en";
    const cost = Number(a.cost || 15000);
    const Q = calc.rules.qa.recruitCost;
    const rows = [];
    for (let m = 1; m <= Q.preliminaryMonths + Q.additionalMonths; m++) {
      const r = calc.qaRecruitRefund({ cost, month: m });
      rows.push([en ? `Month ${m}` : `الشهر ${m}`, `${r.pct}%`, fmt0.format(r.refund) + (r.stage === "preliminary" ? (en ? " minus government fees" : " ناقص الرسوم الحكومية") : "")]);
    }
    rows.push([en ? "After month 9" : "بعد الشهر 9", "0%", en ? "No refund" : "لا استرداد"]);
    return tableWrap(a.caption || (en ? `Refund on a recruitment cost of QAR ${fmt0.format(cost)}` : `المسترد من تكلفة استقدام ${fmt0.format(cost)} ريال`), en ? ["When the case occurs", "Share refunded", "Refund (QAR)"] : ["متى وقعت الحالة", "النسبة المستردة", "المسترد (ريال)"], rows);
  },
  "kw-recruit-residence"(a) {
    const en = a.lang === "en";
    const rows = [1, 2, 3, 4, 5].map((n) => {
      const k = calc.kwDomesticResidenceFee({ sponsor: "kuwaiti", n }).fee;
      const e = calc.kwDomesticResidenceFee({ sponsor: "expat", n });
      return [en ? `Worker no. ${n}` : `العامل ${n}`, fmt0.format(k), n === 5 ? (en ? `${fmt0.format(e.fee)} (assumed)` : `${fmt0.format(e.fee)} (مفترض)`) : fmt0.format(e.fee)];
    });
    return tableWrap(a.caption || (en ? "Annual residence fee per domestic worker in KWD, in force from 23 December 2025" : "رسم الإقامة السنوي لكل عامل منزلي بالدينار، النافذ من 23 ديسمبر 2025"), en ? ["Worker", "Kuwaiti family", "Expat family"] : ["العامل", "أسرة كويتية", "أسرة وافدة"], rows);
  },
  "ksa-health-scale"(a) {
    const en = a.lang === "en";
    const H = calc.rules.sa.healthScale;
    const C = H.cats[a.cat || "specialist"];
    const rows = Object.keys(C.levels).sort((x, y) => x - y).map((lv) => {
      const L = C.levels[lv];
      return [en ? `Level ${lv}` : `المستوى ${lv}`, ...L.steps.map((n) => fmt0.format(n)), fmt0.format(L.increment), `${Math.round(C.fullTime[lv - 1] * 100)}%`];
    });
    const head = en ? ["Level", "Step 1", "Step 2", "Step 3", "Step 4", "Increment", "Full-time allowance"] : ["المستوى", "الدرجة 1", "الدرجة 2", "الدرجة 3", "الدرجة 4", "العلاوة", "بدل التفرغ"];
    return tableWrap(a.caption || (en ? `${C.nameEn}: basic salary in SAR` : `${C.nameAr}: الراتب الأساسي بالريال`), head, rows);
  },
  "ksa-military-enlisted-scale"(a) {
    const en = a.lang === "en";
    const M = calc.rules.sa.militaryScale;
    const ranks = M.order.map((k) => M.enlisted[k]);
    const rows = [];
    for (let i = 0; i < 15; i++) rows.push([en ? `Step ${i + 1}` : `الدرجة ${i + 1}`, ...ranks.map((R) => fmt0.format(R.steps[i]))]);
    rows.push([en ? "Annual increment" : "العلاوة السنوية", ...ranks.map((R) => fmt0.format(R.increment))]);
    rows.push([en ? "Transport allowance" : "بدل النقل", ...ranks.map((R) => fmt0.format(R.transport))]);
    return tableWrap(a.caption || (en ? "Basic monthly salary in SAR (circulated table, not officially published)" : "الراتب الأساسي الشهري بالريال (جدول متداول غير منشور رسمياً)"), [en ? "Step" : "الدرجة", ...ranks.map((R) => (en ? R.nameEn : R.nameAr))], rows);
  },
  "gcc-recruit-compare"(a) {
    const en = a.lang === "en";
    const S = calc.rules.sa.recruitCost, Q = calc.rules.qa.recruitCost, K = calc.rules.kw.recruitCost;
    const sa = (nat) => {
      const c = S.caps.find((x) => x.nat === nat);
      if (!c) return "—";
      const g = c.vatIncluded ? c.max : Math.round(c.max * (1 + S.vatRate) * 100) / 100;
      return Number.isInteger(g) ? fmt0.format(g) : g.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };
    const qa = (nat) => (Q.caps[nat] ? fmt0.format(Q.caps[nat]) : "—");
    const africa = ["KE", "ET", "UG", "TZ", "BI", "SL"];
    const kw = (nat) => fmt0.format(africa.includes(nat) ? K.caps.africa : K.caps.asia);
    const N = en
      ? { PH: "Philippines", LK: "Sri Lanka", BD: "Bangladesh", IN: "India", ID: "Indonesia", KE: "Kenya", ET: "Ethiopia", UG: "Uganda", TZ: "Tanzania" }
      : { PH: "الفلبين", LK: "سريلانكا", BD: "بنغلاديش", IN: "الهند", ID: "إندونيسيا", KE: "كينيا", ET: "إثيوبيا", UG: "أوغندا", TZ: "تنزانيا" };
    const rows = Object.keys(N).map((k) => [N[k], sa(k), qa(k), kw(k)]);
    return tableWrap(
      a.caption || (en ? "Maximum recruitment price. Saudi caps shown with 15% VAT; Kuwait's cap is by region and includes the ticket" : "الحد الأعلى لسعر الاستقدام. سقف السعودية معروض مع الضريبة 15%، وسقف الكويت بحسب المنطقة شاملاً التذكرة"),
      en ? ["Nationality", "Saudi Arabia (SAR)", "Qatar (QAR)", "Kuwait (KWD)"] : ["الجنسية", "السعودية (ريال)", "قطر (ريال قطري)", "الكويت (دينار)"],
      rows
    );
  },
  "om-civil-scale"(a) {
    const en = a.lang === "en";
    const G = calc.rules.om.civilScale.grades;
    const rows = Object.keys(G).sort((x, y) => x - y).map((g) => {
      const v = G[g];
      const al = v.housing + v.electricity + v.water + v.phone + v.transport + v.costOfLiving;
      return [en ? `Grade ${g}` : `الدرجة ${g}`, fmt0.format(v.basicStart), fmt0.format(v.increment), fmt0.format(v.housing), fmt0.format(v.electricity), fmt0.format(v.water), fmt0.format(v.phone), fmt0.format(v.transport), fmt0.format(v.costOfLiving), fmt0.format(v.basicStart + al)];
    });
    return tableWrap(
      a.caption || (en ? "OMR per month (Royal Decree 78/2013, in force since 1 January 2014). Grade 1 is the highest" : "بالريال العُماني شهرياً (المرسوم السلطاني 78/2013، نافذ منذ 1 يناير 2014). الدرجة 1 هي الأعلى"),
      en ? ["Grade", "Starting basic", "Annual increment", "Housing", "Electricity", "Water", "Phone", "Transport", "Cost of living", "Starting total"] : ["الدرجة", "الأساسي (البداية)", "العلاوة الدورية", "السكن", "الكهرباء", "الماء", "الهاتف", "الانتقال", "غلاء المعيشة", "الإجمالي عند البداية"],
      rows
    );
  },
  "ae-federal-scale"(a) {
    const en = a.lang === "en";
    const G = calc.rules.ae.federalScale.grades;
    const rows = Object.keys(G).sort((x, y) => x - y).map((g) => {
      const v = G[g];
      const fix = g === "11" || g === "13" ? "*" : "";
      return [en ? `Grade ${g}${fix}` : `الدرجة ${g}${fix}`, fmt0.format(v.basic), `${fmt0.format(v.housingSingle)} / ${fmt0.format(v.housingMarried)}`, fmt0.format(v.costOfLiving), fmt0.format(v.social), fmt0.format(v.transport), fmt0.format(v.annual), fmt0.format(v.basic + v.housingSingle + v.costOfLiving + v.social + v.transport), fmt0.format(v.basic + v.housingMarried + v.costOfLiving + v.social + v.transport)];
    });
    return tableWrap(
      a.caption || (en ? "AED per month (Cabinet Resolution 23/2012, table 1, UAE nationals). * corrected cell: grade 11 basic printed 2,925 and grade 13 single housing printed 818 in the translation" : "بالدرهم شهرياً (قرار مجلس الوزراء 23/2012، الجدول 1 للمواطنين). * خلية مصححة: أساسي الدرجة 11 مطبوع 2,925، وسكن الأعزب في الدرجة 13 مطبوع 818 في الترجمة"),
      en ? ["Grade", "Basic", "Housing single / married", "Cost of living", "Social", "Transport incl. President's grant", "Annual increment", "Total single", "Total married"] : ["الدرجة", "الأساسي", "السكن أعزب / متزوج", "غلاء المعيشة", "العلاوة الاجتماعية", "المواصلات شاملة منحة الرئيس", "العلاوة السنوية", "الإجمالي أعزب", "الإجمالي متزوج"],
      rows
    );
  },
  "kw-civil-scale"(a) {
    const en = a.lang === "en";
    const S = calc.rules.kw.civilScale;
    const GN = en ? { leadership: "Leadership", general: "General", technicalAux: "Technical auxiliary", aux: "Auxiliary" } : { leadership: "القيادية", general: "العامة", technicalAux: "الفنية المساعدة", aux: "المعاونة" };
    const rows = S.grades.map((g) => [`${en ? g.nameEn : g.nameAr}`, GN[g.group] || g.group, fmt0.format(g.start), g.increment ? fmt0.format(g.increment) : "—", fmt0.format(g.start + (g.steps - 1) * g.increment), fmt0.format(g.steps), `${fmt0.format(g.socialSingle)} / ${fmt0.format(g.socialMarried)}`]);
    return tableWrap(
      a.caption || (en ? "KWD per month. Circulated general salary table (medium confidence); social allowance single / married" : "بالدينار شهرياً. جدول المرتبات العام المتداول (ثقة متوسطة)، والعلاوة الاجتماعية أعزب / متزوج"),
      en ? ["Grade", "Group", "Starting basic", "Increment", "Top of grade", "Steps", "Social allowance"] : ["الدرجة", "المجموعة", "أول المربوط", "العلاوة", "آخر المربوط", "الخطوات", "العلاوة الاجتماعية"],
      rows
    );
  },
  "qa-civil-scale"(a) {
    const en = a.lang === "en";
    const S = calc.rules.qa.civilScale;
    const rows = S.grades.map((g) => [en ? g.nameEn : g.nameAr, fmt0.format(g.start), fmt0.format(g.increment), fmt0.format(g.max), `${fmt0.format(g.socialMarried)} / ${fmt0.format(g.socialSingle)}`, `${fmt0.format(g.housingMarried)} / ${fmt0.format(g.housingSingle)}`]);
    rows.unshift([en ? "Undersecretary" : "وكيل وزارة", fmt0.format(S.fixed.undersecretary), "—", "—", "6,400 / 4,000", "6,000 / 3,500"], [en ? "Assistant undersecretary" : "وكيل وزارة مساعد", fmt0.format(S.fixed.assistantUndersecretary), "—", "—", "6,400 / 4,000", "6,000 / 3,500"]);
    return tableWrap(
      a.caption || (en ? "QAR per month for Qatari employees (Law 15/2016, table 1; allowances under Cabinet Decision 34/2025): married / single" : "بالريال القطري شهرياً للموظف القطري (القانون 15/2016، الجدول 1؛ البدلات بقرار مجلس الوزراء 34/2025): متزوج / أعزب"),
      en ? ["Grade", "Start", "Annual increment", "Top of grade", "Social allowance", "Housing allowance"] : ["الدرجة", "البداية", "العلاوة الدورية", "نهاية المربوط", "العلاوة الاجتماعية", "بدل السكن"],
      rows
    );
  },
  "bh-civil-scale"(a) {
    const en = a.lang === "en";
    const T = calc.rules.bh.civilScale.scales[a.scale || "generalRegular"];
    const rows = Object.keys(T.grades).sort((x, y) => x - y).map((g) => {
      const v = T.grades[g];
      return [en ? `Grade ${g}` : `الدرجة ${g}`, fmt0.format(v.values[0]), fmt0.format(v.increment), fmt0.format(v.values[v.values.length - 1]), v.ranked ? fmt0.format(v.values.length) : `${fmt0.format(v.values.length)}${en ? " (published values)" : " (القيم المنشورة)"}`];
    });
    return tableWrap(a.caption || (en ? `BHD per month — table ${T.tableNo}` : `بالدينار شهرياً — الجدول ${T.tableNo}: ${T.nameAr}`), en ? ["Grade", "Minimum", "Increment", "Maximum (rank 15)", "Values"] : ["الدرجة", "الحد الأدنى", "العلاوة", "الحد الأعلى (الرتبة 15)", "عدد القيم"], rows);
  },
  "ksa-engineering-scale"(a) {
    const en = a.lang === "en";
    const E = calc.rules.sa.engineeringScale;
    const C = E.cats[a.cat || "engineer"];
    const rows = Object.keys(C.levels).map((k) => {
      const L = C.levels[k];
      return [en ? `Level ${k}` : `المستوى ${k}`, ...L.steps.map((v) => fmt0.format(v)), fmt0.format(L.increment), fmt0.format(L.civilRank)];
    });
    return tableWrap(
      a.caption || (en ? `SAR per month — ${C.nameEn} (transport ${fmt0.format(C.transport)})` : `بالريال شهرياً — فئة ${C.nameAr} (بدل النقل ${fmt0.format(C.transport)})`),
      en ? ["Level", "Step 1", "Step 2", "Step 3", "Step 4", "Increment", "Equivalent civil rank"] : ["المستوى", "الدرجة 1", "الدرجة 2", "الدرجة 3", "الدرجة 4", "العلاوة", "المرتبة المعادلة"],
      rows
    );
  },
  "ksa-officers-scale"(a) {
    const en = a.lang === "en";
    const O = calc.rules.sa.militaryScale.officers;
    if (a.view === "full") {
      const max = Math.max(...O.order.map((k) => O.ranks[k].steps.length));
      const rows = [];
      for (let i = 0; i < max; i++) rows.push([en ? `Step ${i + 1}` : `الدرجة ${i + 1}`, ...O.order.map((k) => (O.ranks[k].steps[i] ? fmt0.format(O.ranks[k].steps[i]) : "—"))]);
      return tableWrap(a.caption || (en ? "Estimated basic salary, SAR per month" : "الراتب الأساسي التقديري بالريال شهرياً"), [en ? "Step" : "الدرجة", ...O.order.map((k) => (en ? O.ranks[k].nameEn : O.ranks[k].nameAr))], rows);
    }
    const rows = O.order.map((k) => {
      const R = O.ranks[k];
      const st = R.steps;
      const inc = k === "naqib" ? (en ? "495 then 265 from step 8" : "495 ثم 265 من الدرجة 8") : fmt0.format(st[1] - st[0]);
      const tr = R.transport === null ? (en ? "As civil rank 15 (car or 2,000)" : "كالمرتبة 15 (سيارة أو 2,000)") : fmt0.format(R.transport);
      return [en ? R.nameEn : R.nameAr, fmt0.format(st[0]), inc, fmt0.format(st[st.length - 1]), fmt0.format(st.length), tr];
    });
    return tableWrap(a.caption || (en ? "SAR per month (estimate)" : "بالريال شهرياً (تقديري)"), en ? ["Rank", "Step 1", "Annual increment", "Last step", "Steps", "Transport allowance"] : ["الرتبة", "الدرجة 1", "العلاوة السنوية", "آخر درجة", "عدد الدرجات", "بدل النقل"], rows);
  },
  "bh-col-brackets"(a) {
    const en = a.lang === "en";
    const C = calc.rules.bh.costOfLiving;
    let lo = 0;
    const rows = C.brackets.map((b, i) => {
      const label = i === 0 ? (en ? `Up to ${fmt0.format(b.max)}` : `حتى ${fmt0.format(b.max)}`) : (en ? `${fmt0.format(lo + 1)} – ${fmt0.format(b.max)}` : `${fmt0.format(lo + 1)} – ${fmt0.format(b.max)}`);
      lo = b.max;
      return [label, fmt0.format(b.amount), fmt0.format(b.amount * 12), fmt0.format(b.prev), fmt0.format(b.old), fmt0.format(C.beneficiariesMar2026[i])];
    });
    rows.push([en ? `Above ${fmt0.format(C.ceiling)}` : `أكثر من ${fmt0.format(C.ceiling)}`, "0", "0", "0", "0", "—"]);
    return tableWrap(
      a.caption || (en ? "BHD by the head of household's monthly income" : "بالدينار حسب دخل رب الأسرة الشهري"),
      en ? ["Head of household's income", "Monthly from Jan 2026", "Yearly", "2022–2025", "Before 2022", "Beneficiaries (Mar 2026)"] : ["دخل رب الأسرة", "الشهري من يناير 2026", "السنوي", "2022–2025", "قبل 2022", "المستفيدون (مارس 2026)"],
      rows
    );
  },
  "om-fis-targets"(a) {
    const en = a.lang === "en";
    const F = calc.rules.om.socialProtection.fis;
    const f3 = new Intl.NumberFormat("en-US", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
    const rows = [];
    for (let n = 1; n <= Number(a.max || 10); n++) rows.push([fmt0.format(n), f3.format(Math.round(F.base * Math.sqrt(n) * 100) / 100), fmt0.format(n === 1 ? F.minOne : F.minTwoPlus)]);
    return tableWrap(a.caption || (en ? "OMR per month: support = target − household income" : "بالريال العماني شهرياً: المنفعة = القيمة المستهدفة − دخل الأسرة"), en ? ["Household members", "Target value", "Minimum payment"] : ["عدد الأفراد", "القيمة المستهدفة", "الحد الأدنى للمنفعة"], rows);
  },
  "om-benefits"(a) {
    const en = a.lang === "en";
    const S = calc.rules.om.socialProtection;
    const rows = en
      ? [
          ["Elderly (60+)", fmt0.format(S.elderly.amount), `Full up to income ${fmt0.format(S.elderly.fullMax)}, none from ${fmt0.format(S.elderly.zeroFrom)} (from April 2026)`],
          ["Child (under 18)", fmt0.format(S.child.amount), `${fmt0.format(S.child.student)} for school students in families on income support (from February 2026)`],
          ["Persons with disabilities", fmt0.format(S.disability), "Disability card and set criteria; the higher one with the child or elderly benefit"],
          ["Widow", fmt0.format(S.orphanWidow.widow), "Below 60; tops up any survivor pension; stops on remarriage"],
          ["Orphan of both parents", fmt0.format(S.orphanWidow.orphanBoth), `Under 18; tops up any pension, minimum ${fmt0.format(S.orphanWidow.min)}`],
          ["Orphan of one parent", fmt0.format(S.orphanWidow.orphanOne), "Under 18; tops up any pension"],
          ["Family income support", en ? `${fmt0.format(S.fis.base)} × √members − income` : "", `Minimum ${fmt0.format(S.fis.minTwoPlus)} (or ${fmt0.format(S.fis.minOne)} for one person)`],
        ]
      : [
          ["كبار السن (60 فأكثر)", fmt0.format(S.elderly.amount), `كاملة حتى دخل ${fmt0.format(S.elderly.fullMax)}، ولا شيء من ${fmt0.format(S.elderly.zeroFrom)} (من أبريل 2026)`],
          ["الطفولة (دون 18)", fmt0.format(S.child.amount), `${fmt0.format(S.child.student)} لطلاب المدارس من أسر دعم الدخل (من فبراير 2026)`],
          ["الأشخاص ذوو الإعاقة", fmt0.format(S.disability), "بطاقة إعاقة ومعايير محددة، ويُصرف الأعلى مع الطفولة أو كبار السن"],
          ["الأرملة", fmt0.format(S.orphanWidow.widow), "دون 60، وتُكمل معاش الوفاة إن وُجد، وتقف بالزواج"],
          ["يتيم الأبوين", fmt0.format(S.orphanWidow.orphanBoth), `دون 18، وتُكمل المعاش إن وُجد، بحد أدنى ${fmt0.format(S.orphanWidow.min)}`],
          ["يتيم أحد الأبوين", fmt0.format(S.orphanWidow.orphanOne), "دون 18، وتُكمل المعاش إن وُجد"],
          ["دعم دخل الأسر", `${fmt0.format(S.fis.base)} × √عدد الأفراد − الدخل`, `بحد أدنى ${fmt0.format(S.fis.minTwoPlus)} (أو ${fmt0.format(S.fis.minOne)} للفرد)`],
        ];
    return tableWrap(a.caption || (en ? "OMR per month" : "بالريال العماني شهرياً"), en ? ["Benefit", "Amount", "Conditions"] : ["المنفعة", "المبلغ", "الشروط"], rows);
  },
  "uae-pay-dates"(a) {
    const en = a.lang === "en";
    const [fy, fm] = String(a.from || "2026-11").split("-").map(Number);
    const count = Number(a.count || 14);
    const loc = en ? "en-GB" : "ar-u-nu-latn";
    const mf = new Intl.DateTimeFormat(loc, { month: "long", year: "numeric", timeZone: "UTC" });
    const df = new Intl.DateTimeFormat(loc, { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    const wf = new Intl.DateTimeFormat(loc, { weekday: "long", timeZone: "UTC" });
    const D = (iso) => new Date(`${iso}T00:00:00Z`);
    const rows = [];
    for (let i = 0; i < count; i++) {
      const y = fy + Math.floor((fm - 1 + i) / 12), m = ((fm - 1 + i) % 12) + 1;
      const p = calc.uaePayDate({ item: a.item || "federal", year: y, month: m });
      const notes = [];
      if (p.official) notes.push(en ? "Official GPSSA schedule" : "جدول الهيئة الرسمي");
      if (p.reason === "holiday") notes.push(en ? "Public holiday, moved earlier" : "عطلة رسمية، فيُقدَّم");
      else if (p.shifted && !p.official) notes.push(en ? `${p.nominal.slice(8)} is a ${wf.format(D(p.nominal))}, moved earlier` : `يوم ${Number(p.nominal.slice(8))} يوافق ${wf.format(D(p.nominal))}، فيُقدَّم`);
      if (p.estimate) notes.push(en ? "Estimate" : "تقديري");
      if (p.unsure) notes.push(en ? `Falls on a ${p.holiday ? p.holiday.en + " holiday" : wf.format(D(p.date))}; rule not published` : `يوافق ${p.holiday ? "عطلة " + p.holiday.ar : wf.format(D(p.date))}، والقاعدة غير منشورة`);
      rows.push([mf.format(D(`${y}-${String(m).padStart(2, "0")}-01`)), `<strong>${df.format(D(p.date))}</strong>`, notes.join(en ? "; " : "، ") || "—"]);
    }
    return tableWrap(a.caption || "", en ? ["Month", "Payment date", "Note"] : ["الشهر", "موعد الصرف", "ملاحظة"], rows);
  },
  "gcc-fuel-table"(a) {
    const en = a.lang === "en";
    const N = { ae: ["الإمارات", "UAE"], sa: ["السعودية", "Saudi Arabia"], qa: ["قطر", "Qatar"], om: ["عُمان", "Oman"], kw: ["الكويت", "Kuwait"], bh: ["البحرين", "Bahrain"] };
    const CUR = { AED: ["درهم", "AED"], SAR: ["ريال", "SAR"], QAR: ["ريال قطري", "QAR"], OMR: ["ريال عُماني", "OMR"], KWD: ["دينار", "KWD"], BHD: ["دينار", "BHD"] };
    const mf = new Intl.DateTimeFormat(en ? "en-GB" : "ar-u-nu-latn", { month: "long", year: "numeric", timeZone: "UTC" });
    const asOf = (c, F) => (F.current ? mf.format(new Date(`${F.current}-01T00:00:00Z`)) : F.periodLabel ? F.periodLabel[en ? "en" : "ar"] : F.since ? (en ? `since ${F.since}` : `منذ ${F.since}`) : "");
    const fxd = (n, d) => (n === undefined ? "—" : n.toFixed(d));
    const aedMode = a.mode === "aed";
    const order = calc.gccFuelCompare({ grade: "95" }).rows.map((x) => x.country);
    const rows = order.map((c) => {
      const F = calc.rules[c].fuel;
      const P = F.months ? F.months[F.current] : F.prices;
      const cur = calc.rules[c].currency;
      const d = F.decimals || 2;
      const k = (g) => calc.GCC_FUEL_GRADES[c][g];
      const v = (g) => (k(g) && P[k(g)] !== undefined ? (aedMode ? fxd(P[k(g)] * calc.rules.gcc.fx.aedPer[cur], 2) : fxd(P[k(g)], d)) : "—");
      const M = (ym) => mf.format(new Date(`${ym}-01T00:00:00Z`));
      const o98 = c === "om" && F.g98 ? (en ? `; 98: ${F.g98.brand} at ${F.g98.seller}, ${M(F.g98.month)}` : `؛ 98: ‏${F.g98.brand} لدى ${F.g98.seller}، ${M(F.g98.month)}`) : "";
      const label = c === "sa" ? (en ? `petrol per Aramco's page, ${M(F.aramcoMonth)}; diesel since ${M(F.since.slice(0, 7))}` : `البنزين بحسب صفحة أرامكو، ${M(F.aramcoMonth)}؛ الديزل منذ ${M(F.since.slice(0, 7))}`) : c === "om" ? (F.dieselMonthly ? (en ? `M91/M95: Oct 2021 cap; diesel: ${M(F.dieselMonthly.month)}${o98}` : `M91 وM95: سقف أكتوبر 2021؛ الديزل: ${M(F.dieselMonthly.month)}${o98}`) : en ? `cap since Oct 2021${o98}` : `سقف منذ أكتوبر 2021${o98}`) : asOf(c, F);
      return [`<strong>${N[c][en ? 1 : 0]}</strong>`, v("91"), v("95"), v("98"), v("diesel"), aedMode ? label : `${CUR[cur][en ? 1 : 0]} · ${label}`];
    });
    const head = en ? ["Country", "91", "95", "98", "Diesel", aedMode ? "Price date" : "Currency · date"] : ["الدولة", "91", "95", "98", "ديزل", aedMode ? "تاريخ السعر" : "العملة · التاريخ"];
    return tableWrap(a.caption || "", head, rows);
  },
  "fuel-history"(a) {
    const en = a.lang === "en";
    const F = calc.rules[a.country].fuel;
    const N = { premium91: ["ممتاز 91", "Premium 91"], super95: ["سوبر 95", "Super 95"], diesel: ["ديزل", "Diesel"], m91: ["M91", "M91"], m95: ["M95", "M95"] };
    const mf = new Intl.DateTimeFormat(en ? "en-GB" : "ar-u-nu-latn", { month: "long", year: "numeric", timeZone: "UTC" });
    const keys = Object.keys(F.months).sort().reverse();
    const fx = (n) => n.toFixed(F.decimals || 2);
    const rows = keys.map((k) => {
      const label = mf.format(new Date(`${k}-01T00:00:00Z`));
      return [k === F.current ? `<strong>${label}</strong>` : label, ...F.keys.map((g) => fx(F.months[k][g]))];
    });
    return tableWrap(a.caption || "", [en ? "Month" : "الشهر", ...F.keys.map((g) => N[g][en ? 1 : 0])], rows);
  },
  "uae-fuel-history"(a) {
    const en = a.lang === "en";
    const F = calc.rules.ae.fuel;
    const mf = new Intl.DateTimeFormat(en ? "en-GB" : "ar-u-nu-latn", { month: "long", year: "numeric", timeZone: "UTC" });
    const keys = Object.keys(F.months).sort().reverse();
    const f2 = (n) => n.toFixed(2);
    const rows = keys.map((k) => {
      const p = F.months[k];
      const label = mf.format(new Date(`${k}-01T00:00:00Z`));
      return [k === F.current ? `<strong>${label}</strong>` : label, f2(p.super98), f2(p.special95), f2(p.eplus91), f2(p.diesel)];
    });
    return tableWrap(a.caption || "", en ? ["Month", "Super 98", "Special 95", "E-Plus 91", "Diesel"] : ["الشهر", "سوبر 98", "خاص 95", "إي بلس 91", "ديزل"], rows);
  },
  "eid-holidays"(a) {
    const en = a.lang === "en";
    const ids = a.id === "eidAlAdha" ? ["arafat", "eidAlAdha"] : ["eidAlFitr"];
    const C = en ? { sa: "Saudi Arabia", ae: "UAE", qa: "Qatar", kw: "Kuwait", om: "Oman", bh: "Bahrain" } : { sa: "السعودية", ae: "الإمارات", qa: "قطر", kw: "الكويت", om: "عُمان", bh: "البحرين" };
    const df = new Intl.DateTimeFormat(en ? "en-GB" : "ar-u-nu-latn", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
    const D = (iso) => df.format(new Date(`${iso}T00:00:00Z`));
    const span = (list) => (list.length ? (list.length === 1 ? D(list[0]) : `${D(list[0])} – ${D(list[list.length - 1])}`) : "—");
    const cnt = (n) => (en ? `${n} ${n === 1 ? "day" : "days"}` : n === 1 ? "يوم واحد" : n === 2 ? "يومان" : n <= 10 ? `${n} أيام` : `${n} يوماً`);
    const rows = Object.keys(C).map((c) => {
      const items = (calc.rules[c].holidays?.items || []).filter((it) => ids.includes(it.id));
      const main = items.flatMap((it) => it.d2027 || []).sort();
      const alt = items.flatMap((it) => it.alt2027 || it.d2027 || []).sort();
      const same = alt.join() === main.join();
      return [C[c], `${span(main)} (${cnt(main.length)})`, same ? (en ? "Same" : "نفسها") : `${span(alt)} (${cnt(alt.length)})`];
    });
    return tableWrap(a.caption || "", en ? ["Country", "Expected private-sector holiday", "If the month completes 30 days"] : ["الدولة", "الإجازة المتوقعة للقطاع الخاص", "إن اكتمل الشهر 30 يوماً"], rows);
  },
  "ksa-pay-dates"(a) {
    const en = a.lang === "en";
    const [fy, fm] = String(a.from || "2026-11").split("-").map(Number);
    const count = Number(a.count || 14);
    const HM = en ? ["Muharram", "Safar", "Rabi al-Awwal", "Rabi al-Thani", "Jumada al-Ula", "Jumada al-Akhirah", "Rajab", "Sha'ban", "Ramadan", "Shawwal", "Dhu al-Qa'dah", "Dhu al-Hijjah"] : calc.HIJRI_MONTHS;
    const loc = en ? "en-GB" : "ar-u-nu-latn";
    const mf = new Intl.DateTimeFormat(loc, { month: "long", year: "numeric", timeZone: "UTC" });
    const df = new Intl.DateTimeFormat(loc, { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    const wf = new Intl.DateTimeFormat(loc, { weekday: "long", timeZone: "UTC" });
    const D = (iso) => new Date(`${iso}T00:00:00Z`);
    const rows = [];
    for (let i = 0; i < count; i++) {
      const y = fy + Math.floor((fm - 1 + i) / 12), m = ((fm - 1 + i) % 12) + 1;
      const p = calc.ksaPayDate({ item: a.item || "salary", year: y, month: m });
      const h = p.hijri;
      let why = "";
      if (p.announced) why = en ? "Date announced by the authority" : "موعد أعلنته الجهة";
      else if (p.reason === "holiday") why = en ? "Public holiday, so it moves to the last working day before" : "عطلة رسمية، فيُقدَّم إلى آخر يوم عمل قبلها";
      else if (p.shifted) why = en ? `${wf.format(D(p.nominal))} ${p.nominal.slice(8)} is a weekend day, so it moves to the ${p.date < p.nominal ? "day before" : "day after"}` : `يوم ${Number(p.nominal.slice(8))} يوافق ${wf.format(D(p.nominal))}، ${p.date < p.nominal ? "فيُقدَّم" : "فيُؤخَّر"} إلى ${wf.format(D(p.date))}`;
      else if (p.unsure) why = en ? `Falls on a ${wf.format(D(p.date))}; another date is announced` : `يوافق ${wf.format(D(p.date))}، ويُعلن موعد آخر`;
      if (p.holiday) why += (why ? (en ? "; " : "، و") : "") + (en ? `falls in the ${p.holiday.en} holiday` : `يوافق عطلة ${p.holiday.ar}`);
      rows.push([mf.format(D(`${y}-${String(m).padStart(2, "0")}-01`)), `<strong>${df.format(D(p.date))}</strong>`, h ? `${h.day} ${HM[h.month - 1]} ${h.year}` : "", why || "—"]);
    }
    return tableWrap(a.caption || "", en ? ["Month", "Payment date", "Hijri (Umm al-Qura)", "Note"] : ["الشهر", "موعد الصرف", "بالهجري (أم القرى)", "ملاحظة"], rows);
  },
  "ksa-pay-calendar"(a) {
    const en = a.lang === "en";
    const [fy, fm] = String(a.from || "2026-11").split("-").map(Number);
    const count = Number(a.count || 14);
    const items = String(a.items || "salary,citizen,pension,hafiz,sakani,disability").split(",");
    const NAME = en ? { salary: "Government salaries", citizen: "Citizen's Account", social: "Social security", hafiz: "Hafiz", pension: "Pensions, SANED and social security", saned: "SANED", disability: "Disability allowance", sakani: "Housing support" } : { salary: "رواتب الدولة", citizen: "حساب المواطن", social: "الضمان المطور", hafiz: "حافز", pension: "التقاعد وساند والضمان", saned: "ساند", disability: "التأهيل الشامل", sakani: "الدعم السكني" };
    const loc = en ? "en-GB" : "ar-u-nu-latn";
    const mf = new Intl.DateTimeFormat(loc, { month: "long", year: "numeric", timeZone: "UTC" });
    const df = new Intl.DateTimeFormat(loc, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
    const D = (iso) => new Date(`${iso}T00:00:00Z`);
    const rows = [];
    for (let i = 0; i < count; i++) {
      const y = fy + Math.floor((fm - 1 + i) / 12), m = ((fm - 1 + i) % 12) + 1;
      rows.push([mf.format(D(`${y}-${String(m).padStart(2, "0")}-01`)), ...items.map((it) => {
        const p = calc.ksaPayDate({ item: it, year: y, month: m });
        return df.format(D(p.date)) + (p.unsure || p.holiday ? " *" : "");
      })]);
    }
    return tableWrap(a.caption || "", [en ? "Month" : "الشهر", ...items.map((it) => NAME[it])], rows);
  },
  "ksa-art87-compare"(a) {
    const en = a.lang === "en";
    const wage = Number(a.wage || 8000);
    const years = listNums(a.years, [1, 2, 3, 4, 6, 8]);
    const yl = (y) => (en ? `${fmt0.format(y)} ${y === 1 ? "year" : "years"}` : yearsLabel(y));
    const rows = years.map((y) => {
      const res = calc.ksaEndOfService({ wage, years: y, reason: "resignation" }).total;
      const a87 = calc.ksaEndOfService({ wage, years: y, reason: "resignation_marriage" }).total;
      return [yl(y), fmt0.format(res), fmt0.format(a87), `+${fmt0.format(a87 - res)}`];
    });
    return tableWrap(
      a.caption || (en ? `Actual wage SAR ${fmt0.format(wage)}` : `أجر فعلي ${fmt0.format(wage)} ريال`),
      en ? ["Service", "Ordinary resignation (Art. 85)", "Marriage or childbirth (Art. 87)", "Difference"] : ["مدة الخدمة", "استقالة عادية (م85)", "زواج أو وضع (م87)", "الفرق"],
      rows
    );
  },
};

function expandBlocks(body) {
  return body
    .replace(/\{\{partial:([\w-]+)([^}]*)\}\}/g, (_, name, args) => renderPartial(name, parseArgs(args)))
    .replace(/\{\{table:([\w-]+)([^}]*)\}\}/g, (_, name, args) => {
      if (!TABLES[name]) throw new Error(`جدول غير معروف: ${name}`);
      return TABLES[name](parseArgs(args));
    });
}

/* ------------------------------------------------------------------ */
/* التنقل: مسار التنقل، المحاور، الصفحات ذات الصلة                     */
/* ------------------------------------------------------------------ */

function crumbsFor(meta, pages) {
  const L = T[langOf(meta)];
  const items = [{ name: L.home, page: pages.find((p) => p.meta.slug === homeSlug(langOf(meta))).meta }];
  const hub = pages.find((p) => p.meta.hub && p.meta.hub === meta.country && langOf(p.meta) === langOf(meta));
  if (meta.hub) {
    // المحور نفسه
  } else if (hub) items.push({ name: L.countries[meta.country], page: hub.meta });
  else items.push({ name: L.countries[meta.country] || L.countries.gcc });
  const parent = meta.parent && pages.find((p) => p.meta.slug === meta.parent);
  if (parent) items.push({ name: parent.meta.h1 || parent.meta.title, page: parent.meta });
  items.push({ name: meta.h1 || meta.title, current: true });
  return items;
}

function crumbsHtml(items, root, lang = "ar") {
  return `<nav class="crumbs" aria-label="${T[lang].crumbs}">${items
    .map((it) =>
      it.current
        ? `<span aria-current="page">${esc(it.name)}</span>`
        : it.page
        ? `<a href="${root}${pageUrl(it.page)}">${esc(it.name)}</a>`
        : `<span>${esc(it.name)}</span>`
    )
    .join("<span>›</span>")}</nav>`;
}

function relatedFor(meta, pages) {
  const by = new Map(pages.map((p) => [p.meta.slug, p.meta]));
  const out = [];
  const add = (slug) => {
    const m = by.get(slug);
    if (!m || slug === meta.slug || out.includes(slug) || !isContent(m) || m.hub || langOf(m) !== langOf(meta)) return;
    out.push(slug);
  };
  if (meta.parent) {
    add(meta.parent);
    pages.filter((p) => p.meta.parent === meta.parent).forEach((p) => add(p.meta.slug));
  }
  (meta.related || []).forEach(add);
  pages.filter((p) => p.meta.tool && p.meta.country === meta.country && p.meta.category === meta.category).forEach((p) => add(p.meta.slug));
  return out.slice(0, 6).map((s) => by.get(s));
}

function relatedHtml(meta, pages, root) {
  const list = relatedFor(meta, pages);
  const L = T[langOf(meta)];
  const hub = pages.find((p) => p.meta.hub && p.meta.hub === meta.country && !meta.hub && langOf(p.meta) === langOf(meta));
  if (!list.length && !hub) return "";
  const items = list.map((m) => `<li><a href="${root}${pageUrl(m)}">${esc(m.h1 || m.title)}</a></li>`).join("");
  const hubLink = hub ? `<p class="hub-link"><a href="${root}${pageUrl(hub.meta)}">${esc(L.allIn(L.countries[meta.country]))}</a></p>` : "";
  return `<section class="related" aria-labelledby="rel-h"><h2 id="rel-h">${L.related}</h2>${items ? `<ul>${items}</ul>` : ""}${hubLink}</section>`;
}

function scenariosHtml(meta, pages, root) {
  const kids = pages.filter((p) => p.meta.parent === meta.slug && isContent(p.meta));
  if (!kids.length) return "";
  return `<section class="scenarios" aria-labelledby="sc-h"><h2 id="sc-h">${T[langOf(meta)].scenarios}</h2><div class="cards">${kids
    .map((p) => `<a class="card" href="${root}${pageUrl(p.meta)}"><strong>${esc(p.meta.h1 || p.meta.title)}</strong><span class="muted">${esc(p.meta.short || p.meta.description)}</span></a>`)
    .join("")}</div></section>`;
}

function card(m, root) {
  const C = T[langOf(m)].countries;
  return `<a class="card" href="${root}${pageUrl(m)}">
  <span class="chip chip-${m.country || "gcc"}">${C[m.country] || C.gcc}</span>
  <strong>${esc(m.h1 || m.title)}</strong>
  <span class="muted">${esc(m.short || m.description)}</span>
</a>`;
}

function toolCards(pages, root, filter) {
  return pages
    .filter((p) => p.meta.tool && langOf(p.meta) === "ar" && filter(p.meta))
    .map((p) => card(p.meta, root))
    .join("\n");
}

function homeSections(pages, root) {
  return CATEGORY_ORDER.map((cat) => {
    const cards = toolCards(pages, root, (m) => m.category === cat);
    if (!cards) return "";
    return `<section class="group" aria-labelledby="g-${cat}"><h2 id="g-${cat}">${CATEGORY_NAMES[cat]}</h2><div class="cards">${cards}</div></section>`;
  }).join("\n");
}

function homeHubs(pages, root) {
  const hubs = pages.filter((p) => p.meta.hub && langOf(p.meta) === "ar");
  if (!hubs.length) return "";
  return `<section class="group hubs" aria-labelledby="g-hubs"><h2 id="g-hubs">ابدأ من دولتك</h2><div class="cards">${hubs
    .map((p) => `<a class="card card-hub" href="${root}${pageUrl(p.meta)}"><span class="chip chip-${p.meta.hub}">${esc(COUNTRY_NAMES[p.meta.hub])}</span><strong>${esc(p.meta.h1)}</strong><span class="muted">${esc(p.meta.short || "")}</span></a>`)
    .join("")}</div></section>`;
}

function hubList(meta, pages, root) {
  const c = meta.hub;
  const lang = langOf(meta);
  const NO_VAT = ["qa", "kw"]; // لا ضريبة قيمة مضافة في قطر والكويت
  const mine = pages.filter((p) => isContent(p.meta) && langOf(p.meta) === lang && !p.meta.hub && (p.meta.country === c || (p.meta.country === "gcc" && p.meta.tool)) && !(NO_VAT.includes(c) && p.meta.category === "tax"));
  return CATEGORY_ORDER.map((cat) => {
    const inCat = mine.filter((p) => p.meta.category === cat);
    if (!inCat.length) return "";
    // الحاسبة أولاً ثم سيناريوهاتها
    const ordered = [];
    inCat.filter((p) => !p.meta.parent).forEach((p) => {
      ordered.push(p);
      inCat.filter((k) => k.meta.parent === p.meta.slug).forEach((k) => ordered.push(k));
    });
    inCat.filter((p) => p.meta.parent && !ordered.includes(p)).forEach((p) => ordered.push(p));
    return `<section class="group" aria-labelledby="h-${cat}"><h2 id="h-${cat}">${T[lang].categories[cat]}</h2><div class="cards">${ordered.map((p) => card(p.meta, root)).join("")}</div></section>`;
  }).join("\n");
}

function embedBox(meta, pages) {
  if (!meta.embed) return "";
  const e = pages.find((p) => p.meta.slug === meta.embed);
  if (!e) return "";
  const src = `${site.domain}/${pagePath(e.meta)}/`;
  const page = `${site.domain}/${pagePath(meta)}/`;
  const code = `<iframe src="${src}" title="${esc(meta.h1)} — ${esc(site.name)}" width="100%" height="980" style="border:0;max-width:760px" loading="lazy"></iframe>\n<p style="font-size:13px">المصدر: <a href="${page}">${esc(meta.h1)} من ${esc(site.name)}</a></p>`;
  return `<section class="embed-box" aria-labelledby="emb-h"><h2 id="emb-h">أضف هذه الحاسبة إلى موقعك</h2><p>مجانية وبلا إعلانات داخلها، وتتحدّث تلقائياً عند أي تعديل قانوني. انسخ الكود والصقه في صفحتك أو مدوّنتك:</p><textarea id="embed-code" class="code" rows="4" readonly dir="ltr">${esc(code)}</textarea><div class="actions"><button class="btn secondary" type="button" data-copy="#embed-code">نسخ الكود</button></div></section>`;
}

/* ------------------------------------------------------------------ */
/* البيانات المنظمة (JSON-LD)                                         */
/* ------------------------------------------------------------------ */

function faqHtml(meta) {
  if (!meta.faq || !meta.faq.length) return "";
  return `<section class="faq" aria-labelledby="faq-h"><h2 id="faq-h">${T[langOf(meta)].faq}</h2>${meta.faq
    .map((q) => `<details><summary>${esc(q.q)}</summary><div class="faq-a"><p>${esc(q.a)}</p></div></details>`)
    .join("")}</section>`;
}

function sourcesHtml(meta) {
  if (!meta.sources || !meta.sources.length) return "";
  return `<section class="sources" aria-labelledby="src-h"><h2 id="src-h">${T[langOf(meta)].sources}</h2><ul>${meta.sources
    .map((s) => `<li><a href="${esc(s.u)}" rel="noopener nofollow" target="_blank">${esc(s.t)}</a>${s.d ? ` <span class="muted">(${esc(s.d)})</span>` : ""}</li>`)
    .join("")}</ul><p class="muted small">${esc(T[langOf(meta)].lastReview(meta.updated))}</p></section>`;
}

function jsonLd(meta, abs, crumbs) {
  const lang = langOf(meta);
  const orgId = site.domain + "/#org";
  const org = {
    "@type": "Organization",
    "@id": orgId,
    name: site.name,
    url: site.domain + "/",
    logo: site.domain + "/assets/favicon.svg",
    email: site.contactEmail,
  };
  const graph = [org];
  const isHome = meta.slug === "index";
  if (isHome) {
    graph.push({ "@type": "WebSite", "@id": site.domain + "/#website", url: site.domain + "/", name: site.name, description: site.tagline, inLanguage: "ar", publisher: { "@id": orgId } });
  }
  if (meta.script && !meta.embedOf) {
    graph.push({
      "@type": "WebApplication",
      name: meta.h1 || meta.title,
      url: abs,
      description: meta.description,
      applicationCategory: "FinanceApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      inLanguage: lang,
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: CURRENCY[meta.country] || "AED" },
      publisher: { "@id": orgId },
      dateModified: meta.updated,
    });
  }
  if (isContent(meta)) {
    if (meta.hub) {
      graph.push({ "@type": "CollectionPage", name: meta.h1, url: abs, description: meta.description, inLanguage: lang, publisher: { "@id": orgId }, dateModified: meta.updated });
    } else {
      graph.push({
        "@type": "Article",
        headline: String(meta.h1 || meta.title).slice(0, 110),
        description: meta.description,
        inLanguage: lang,
        mainEntityOfPage: abs,
        author: { "@type": "Organization", name: SITE_NAME[lang], url: site.domain + "/about/" },
        publisher: { "@id": orgId },
        datePublished: meta.published || meta.updated,
        dateModified: meta.updated,
      });
    }
  }
  if (!isHome && crumbs) {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: crumbs
        .filter((c) => c.page || c.current)
        .map((c, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: c.page && c.page.slug === homeSlug(lang) ? SITE_NAME[lang] : c.name,
          item: c.current ? abs : site.domain + "/" + (c.page.slug === "index" ? "" : pagePath(c.page) + "/"),
        })),
    });
  }
  if (meta.faq && meta.faq.length) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: meta.faq.map((q) => ({ "@type": "Question", name: q.q, acceptedAnswer: { "@type": "Answer", text: q.a } })),
    });
  }
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  return `<script type="application/ld+json">${json}</script>`;
}

/* ------------------------------------------------------------------ */
/* البناء                                                             */
/* ------------------------------------------------------------------ */

async function build({ check = false, preview = false } = {}) {
  PREVIEW = preview;
  DIST = preview ? path.join(ROOT, "dist-preview") : path.join(ROOT, "dist");
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });
  // الأصول: نولّد rules.js من rules.json حتى تستورده الحاسبات مباشرة
  fs.writeFileSync(
    path.join(SRC, "assets", "rules.js"),
    `// ملف مولّد آلياً من src/rules.json — لا تعدّله يدوياً\nexport default ${JSON.stringify(rules, null, 2)};\n`
  );
  fs.cpSync(path.join(SRC, "assets"), path.join(DIST, "assets"), { recursive: true });
  calc = await import(pathToFileURL(path.join(SRC, "assets", "calc.js")).href);

  const pages = readPages();
  const slugs = new Set(pages.map((p) => p.meta.slug));
  for (const p of pages) {
    for (const k of ["parent", "embed", "embedOf"]) if (p.meta[k] && !slugs.has(p.meta[k])) throw new Error(`${p.meta.slug}: ${k} يشير إلى صفحة غير موجودة (${p.meta[k]})`);
  }
  const urls = [];
  // الصفحات المترجمة: meta.alternate في الصفحة الإنجليزية يشير إلى نظيرتها العربية (والعكس يُستنتج)
  const bySlug = new Map(pages.map((p) => [p.meta.slug, p.meta]));
  const twin = new Map();
  for (const p of pages) {
    if (!p.meta.alternate) continue;
    if (!bySlug.has(p.meta.alternate)) throw new Error(`${p.meta.slug}: alternate يشير إلى صفحة غير موجودة (${p.meta.alternate})`);
    twin.set(p.meta.slug, p.meta.alternate);
    twin.set(p.meta.alternate, p.meta.slug);
  }
  const absOf = (m) => site.domain + "/" + (m.slug === "index" ? "" : pagePath(m) + "/");
  // البند 120: كل مسار في القائمة صفحة قائمة، لا رئيسية ولا فهرس ولا صفحة مستبعدة من الفهرس أصلاً
  const byPath = new Map(pages.map((p) => [pagePath(p.meta), p.meta]));
  for (const p of LOW_NOINDEX) {
    const m = byPath.get(p);
    if (!m) throw new Error(`noindex-low-impressions.json: لا صفحة بالمسار ${p}`);
    if (m.slug === "index" || m.home || m.hub || m.noindex || m.embedOf || m.slug === "404")
      throw new Error(`noindex-low-impressions.json: ${p} رئيسية أو فهرس أو مستبعدة من الفهرس أصلاً`);
  }
  // البند 128: كل مسار معاد إلى الفهرس صفحة قائمة خارج pages، وتاريخ إعادته YYYY-MM-DD
  for (const [p, on] of REINDEXED) {
    if (!byPath.has(p)) throw new Error(`noindex-low-impressions.json: reindexed: لا صفحة بالمسار ${p}`);
    if (LOW_NOINDEX.has(p)) throw new Error(`noindex-low-impressions.json: ${p} في pages وفي reindexed معاً`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(on || "")) throw new Error(`noindex-low-impressions.json: reindexed ${p}: on ليس تاريخاً YYYY-MM-DD`);
  }
  const lowNoindex = (m) => !!m && LOW_NOINDEX.has(pagePath(m));
  const sitemapLastmod = (m) => {
    const on = REINDEXED.get(pagePath(m));
    return on && on > m.updated ? on : m.updated;
  };

  for (const p of pages) {
    const { meta } = p;
    const lang = langOf(meta);
    const L = T[lang];
    const isHome = meta.slug === "index";
    const isHomeLike = isHome || !!meta.home;
    const isNotFound = meta.slug === "404";
    // صفحة 404 تُقدَّم من أي مسار، فروابطها مطلقة
    const root = rootFor(meta);
    const abs = site.domain + "/" + (isHome ? "" : pagePath(meta) + "/");
    let body = expandBlocks(p.body);

    // أقسام يولّدها البناء
    body = body
      .replace("{{home_hubs}}", isHome ? homeHubs(pages, root) : "")
      .replace("{{home_sections}}", isHome ? homeSections(pages, root) : "")
      .replace("{{hub_list}}", meta.hub ? hubList(meta, pages, root) : "")
      .replace(/\{\{root\}\}/g, root)
      .replace(/\{\{ix\}\}/g, ix())
      .replace(/\{\{email\}\}/g, site.contactEmail)
      .replace(/\{\{domain\}\}/g, site.domain);

    if (meta.embedOf) {
      const parent = pages.find((x) => x.meta.slug === meta.embedOf).meta;
      const html = render(layoutEmbed, {
        lang: site.lang,
        title: esc(meta.title),
        root,
        siteName: esc(site.name),
        main: body,
        parentUrl: site.domain + "/" + pagePath(parent) + "/",
        parentTitle: esc(parent.h1 || parent.title),
        pageScript: meta.script ? `<script type="module" src="${root}assets/pages/${meta.script}"></script>` : "",
      });
      const outDir = path.join(DIST, pagePath(meta));
      fs.mkdirSync(outDir, { recursive: true });
      fs.writeFileSync(path.join(outDir, "index.html"), html);
      continue;
    }

    const crumbs = isHomeLike || isNotFound ? null : crumbsFor(meta, pages);
    const main = isHomeLike || isNotFound ? body : `${body}${scenariosHtml(meta, pages, root)}${faqHtml(meta)}${embedBox(meta, pages)}${sourcesHtml(meta)}${relatedHtml(meta, pages, root)}`;
    const other = twin.has(meta.slug) ? bySlug.get(twin.get(meta.slug)) : null;
    const arM = other ? (lang === "ar" ? meta : other) : null;
    const enM = other ? (lang === "en" ? meta : other) : null;
    const alternates = other && !lowNoindex(meta) && !lowNoindex(other)
      ? `<link rel="alternate" hreflang="ar" href="${absOf(arM)}">\n<link rel="alternate" hreflang="en" href="${absOf(enM)}">\n<link rel="alternate" hreflang="x-default" href="${absOf(arM)}">`
      : "";
    const switchTo = other || (lang === "en" ? bySlug.get("index") : null);
    const langSwitch = switchTo
      ? `<a class="lang-switch" href="${root}${pageUrl(switchTo)}" hreflang="${langOf(switchTo)}" lang="${langOf(switchTo)}">${langOf(switchTo) === "en" ? "English" : "العربية"}</a>`
      : "";
    const enHome = bySlug.get("en-index");

    const html = render(lang === "en" ? layoutEn : layout, {
      lang,
      alternates,
      langSwitch,
      enHome: enHome ? root + pageUrl(enHome) : "",
      title: esc(meta.title),
      description: esc(meta.description),
      canonical: abs,
      root,
      home: lang === "en" && enHome ? root + pageUrl(enHome) : root + ix() || "./",
      ix: ix(),
      siteName: esc(SITE_NAME[lang]),
      tagline: esc(site.tagline),
      h1: esc(meta.h1 || meta.title),
      lead: meta.lead ? `<p class="lead">${esc(meta.lead)}</p>` : "",
      byline: isContent(meta)
        ? `<p class="byline">${L.byline(`<a href="${root}${lang === "en" && enHome ? pageUrl(enHome) + "#about" : "about/" + ix()}">${esc(L.team(SITE_NAME[lang]))}</a>`, `<time datetime="${esc(meta.updated)}">${esc(meta.updated)}</time>`)}</p>`
        : "",
      breadcrumb: crumbs ? crumbsHtml(crumbs, root, lang) : "",
      main,
      jsonld: jsonLd(meta, abs, crumbs),
      year: String(new Date().getFullYear()),
      updated: esc(meta.updated),
      bodyClass: isHomeLike ? "home" : `page page-${meta.slug}`,
      pageScript: meta.script ? `<script type="module" src="${root}assets/pages/${meta.script}"></script>` : "",
      noindex: meta.noindex ? '<meta name="robots" content="noindex">' : lowNoindex(meta) ? '<meta name="robots" content="noindex,follow">' : "",
      ogImage: fs.existsSync(path.join(SRC, "assets", "og", `${meta.slug}.jpg`))
        ? `<meta property="og:image" content="${site.domain}/assets/og/${meta.slug}.jpg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="${esc(meta.h1 || meta.title)}">\n<meta name="twitter:card" content="summary_large_image">`
        : "",
      adsense: site.adsense
        ? `<meta name="google-adsense-account" content="${site.adsense}">\n<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${site.adsense}" crossorigin="anonymous"></script>`
        : "",
    });

    if (isNotFound) {
      fs.writeFileSync(path.join(DIST, "404.html"), html);
      continue;
    }
    const outDir = isHome ? DIST : path.join(DIST, pagePath(meta));
    fs.mkdirSync(outDir, { recursive: true });
    let out = html;
    if (isHome && preview) {
      // صفحة المعاينة الرئيسية تُغلَّف بهيكل المضيف، فنكتفي بمحتوى الرأس والجسم
      const head = html.match(/<head>([\s\S]*?)<\/head>/)[1].replace(/<meta charset[^>]*>|<meta name="viewport"[^>]*>|<title>[\s\S]*?<\/title>/g, "");
      const bodyHtml = html.match(/<body[^>]*>([\s\S]*?)<\/body>/)[1];
      out = `<title>${esc(site.name)}</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n${head}\n<div dir="rtl" lang="ar" class="home">${bodyHtml}</div>`;
    }
    fs.writeFileSync(path.join(outDir, "index.html"), out);
    if (!meta.noindex && !lowNoindex(meta)) {
      const priority = isHome ? "1.0" : meta.home ? "0.9" : meta.tool || meta.hub ? "0.8" : isContent(meta) ? "0.7" : "0.3";
      urls.push({ loc: abs, lastmod: sitemapLastmod(meta), priority, alt: other && !other.noindex && !lowNoindex(other) ? { ar: absOf(arM), en: absOf(enM) } : null });
    }
  }

  // sitemap + robots + 404
  // hreflang في خريطة الموقع أيضاً: كل صفحة لها نظيرة تُدرج الثلاثة (ar وen وx-default)
  const altXml = (a) =>
    a ? `<xhtml:link rel="alternate" hreflang="ar" href="${a.ar}"/><xhtml:link rel="alternate" hreflang="en" href="${a.en}"/><xhtml:link rel="alternate" hreflang="x-default" href="${a.ar}"/>` : "";
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls
    .map((u) => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod><priority>${u.priority}</priority>${altXml(u.alt)}</url>`)
    .join("\n")}\n</urlset>\n`;
  fs.writeFileSync(path.join(DIST, "sitemap.xml"), sitemap);
  fs.writeFileSync(path.join(DIST, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${site.domain}/sitemap.xml\n`);
  // ملفات إثبات الملكية (Google Search Console وغيره) من site.json → verification: ["googleXXXX.html", ...]
  for (const v of site.verification || []) fs.writeFileSync(path.join(DIST, v), `google-site-verification: ${v}`);
  // مفتاح IndexNow (Bing وYandex وغيرهما): ملف نصي باسم المفتاح في الجذر
  if (site.indexnow) fs.writeFileSync(path.join(DIST, `${site.indexnow}.txt`), site.indexnow);
  // ads.txt لـ Google AdSense (يُعرَّف الناشر من site.json → adsense: "ca-pub-…")
  if (site.adsense) fs.writeFileSync(path.join(DIST, "ads.txt"), `google.com, ${site.adsense.replace(/^ca-/, "")}, DIRECT, f08c47fec0942fa0\n`);
  // صفحات /embed/ تُعرض داخل مواقع أخرى، فتُستثنى من منع الإطارات
  fs.writeFileSync(
    path.join(DIST, "_headers"),
    `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: SAMEORIGIN\n\n/embed/*\n  ! X-Frame-Options\n  Content-Security-Policy: frame-ancestors *\n  X-Robots-Tag: noindex\n`
  );

  if (check) checkLinks(pages);
  console.log(`تم البناء: ${pages.length} صفحة (${urls.length} في خريطة الموقع) → ${path.relative(ROOT, DIST)}/`);
}

function checkLinks(pages) {
  const known = new Set(pages.map((p) => pagePath(p.meta)));
  let bad = 0;
  const files = [];
  const walk = (d) => {
    for (const f of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, f.name);
      if (f.isDirectory()) walk(full);
      else if (f.name.endsWith(".html")) files.push(full);
    }
  };
  walk(DIST);
  // كل slug في related يجب أن يشير إلى صفحة موجودة (relatedFor يتجاهل المفقود بصمت)
  const slugs = new Set(pages.map((p) => p.meta.slug));
  for (const p of pages)
    for (const r of p.meta.related || [])
      if (!slugs.has(r)) {
        console.error(`related في ${p.meta.slug} يشير إلى صفحة غير موجودة: ${r}`);
        bad++;
      }
  for (const file of files) {
    const html = fs.readFileSync(file, "utf8");
    const rel = path.relative(DIST, path.dirname(file));
    for (const m of html.matchAll(/href="((?:\.\.\/)*|\.\/|\/)?([a-z0-9-]+(?:\/[a-z0-9-]+)*)\/(?:index\.html)?(?:#[\w-]*)?"/g)) {
      const prefix = m[1] || "";
      if (m[2].startsWith("assets")) continue;
      let target;
      if (prefix === "/") target = m[2];
      else {
        const up = (prefix.match(/\.\.\//g) || []).length;
        const base = rel === "" ? [] : rel.split(path.sep);
        target = [...base.slice(0, Math.max(0, base.length - up)), m[2]].join("/");
      }
      if (!known.has(target)) {
        console.error(`رابط داخلي مكسور في ${path.relative(DIST, file)}: ${m[0]}`);
        bad++;
      }
    }
    // كل JSON-LD يجب أن يكون JSON صالحاً
    for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      try {
        JSON.parse(m[1]);
      } catch (e) {
        console.error(`JSON-LD غير صالح في ${path.relative(DIST, file)}: ${e.message}`);
        bad++;
      }
    }
    if (/\{\{[\w:-]+/.test(html)) {
      console.error(`عنصر نائب لم يُستبدل في ${path.relative(DIST, file)}: ${html.match(/\{\{[^}]*\}\}/)[0]}`);
      bad++;
    }
  }
  if (bad) {
    console.error(`${bad} مشكلة`);
    process.exit(1);
  }
  console.log(`كل الروابط الداخلية والبيانات المنظمة سليمة (${files.length} ملف).`);
}

await build({ check: process.argv.includes("--check"), preview: process.argv.includes("--preview") });
