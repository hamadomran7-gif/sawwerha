// البند 128: ما تعرضه الرئيسية أولاً يُفهرس. كل بطاقة مكتوبة باليد في src/pages/index.html (قسم «الأكثر طلباً الآن»)
// تقود إلى صفحة مبنية بلا وسم robots ‏noindex؛ أما أقسام الرئيسية المولّدة ({{home_sections}}) فتسرد كل الحاسبات، ومنها
// صفحات البند 120، عمداً. والرئيسية الإنجليزية (src/pages/en-index.html) أقسامها كلها مكتوبة باليد، فيُفحص منها ما قبل
// <div id="all"> وحده، أي قسما «Start with your country» و«Popular right now» (البند 132)؛ أما أقسام البلدان بعده فتسرد كل
// الحاسبات، ومنها صفحات البند 120، عمداً.
// والصفحات المعادة إلى الفهرس (reindexed في src/noindex-low-impressions.json) في الخريطة بـlastmod لا يسبق تاريخ إعادتها،
// وروابط hreflang في كل الصفحات وفي الخريطة متبادلة بين الصفحة ونظيرتها، ولا تشير إلى صفحة noindex.
// يقرأ dist/ بعد البناء: node build.js --check && npm test (وهكذا يعمل الفحص في CI).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const site = JSON.parse(fs.readFileSync(path.join(ROOT, "site.json"), "utf8"));
const list = JSON.parse(fs.readFileSync(path.join(ROOT, "src", "noindex-low-impressions.json"), "utf8"));
const reindexed = (list.reindexed && list.reindexed.pages) || [];
const HOME_SRC = fs.readFileSync(path.join(ROOT, "src", "pages", "index.html"), "utf8");
const HOME_EN_SRC = fs.readFileSync(path.join(ROOT, "src", "pages", "en-index.html"), "utf8");

// البند 132: ما تعرضه الرئيسية الإنجليزية أولاً = ما قبل <div id="all"></div> (قسما البلدان المختصر و«Popular right now»)
const ALL_MARK = '<div id="all"></div>';
function enHomeTop(src) {
  const i = src.indexOf(ALL_MARK);
  if (i < 0) throw new Error(`en-index.html: لا ${ALL_MARK}`);
  return src.slice(0, i);
}

// مسارات البطاقات المكتوبة في مصدر صفحة: <a class="card" href="{{root}}<المسار>/{{ix}}">
function cardTargets(src) {
  return [...src.matchAll(/<a class="card[^"]*" href="\{\{root\}\}([^"{}#]*)\{\{ix\}\}(?:#[^"]*)?"/g)].map((m) => m[1].replace(/\/$/, ""));
}

// محتوى وسم robots في الصفحة المبنية: null إن لم تُبنَ، و"" إن لم يكن فيها وسم
function robotsOf(p) {
  const f = path.join(DIST, p, "index.html");
  if (!fs.existsSync(f)) return null;
  const m = fs.readFileSync(f, "utf8").match(/<meta name="robots" content="([^"]+)">/);
  return m ? m[1] : "";
}

function noindexCards(src) {
  return cardTargets(src).flatMap((p) => {
    const r = robotsOf(p);
    if (r === null) return [`${p}: لا صفحة مبنية`];
    return /noindex/.test(r) ? [`${p}: ${r}`] : [];
  });
}

function htmlFiles(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) htmlFiles(f, out);
    else if (e.name === "index.html") out.push(f);
  }
  return out;
}

// كل صفحة مبنية بعنوانها المرجعي (canonical): وسم robots وروابط hreflang ورابط تبديل اللغة
function builtPages() {
  const pages = new Map();
  for (const f of htmlFiles(DIST)) {
    const html = fs.readFileSync(f, "utf8");
    const canonical = (html.match(/<link rel="canonical" href="([^"]+)">/) || [])[1];
    if (!canonical) continue;
    const alts = {};
    for (const m of html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)) alts[m[1]] = m[2];
    const robots = (html.match(/<meta name="robots" content="([^"]+)">/) || [])[1] || "";
    const sw = (html.match(/<a class="lang-switch" href="([^"]+)"/) || [])[1];
    pages.set(canonical, { file: path.relative(DIST, f), alts, robots, langSwitch: sw ? new URL(sw, canonical).href : null });
  }
  return pages;
}

function sitemapUrls() {
  const xml = fs.readFileSync(path.join(DIST, "sitemap.xml"), "utf8");
  const urls = new Map();
  for (const m of xml.matchAll(/<url><loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod><priority>[^<]+<\/priority>(.*?)<\/url>/g)) {
    const alts = {};
    for (const a of m[3].matchAll(/<xhtml:link rel="alternate" hreflang="([^"]+)" href="([^"]+)"\/>/g)) alts[a[1]] = a[2];
    urls.set(m[1], { lastmod: m[2], alts });
  }
  return urls;
}

const altKey = (a) => ["ar", "en", "x-default"].map((k) => a[k] || "").join(" ");

test("كل بطاقة مكتوبة في الرئيسية تقود إلى صفحة مبنية بلا noindex", () => {
  const targets = cardTargets(HOME_SRC);
  // حارس: لو تعطّل الاستخراج لنجح الفحص بلا معنى
  assert.ok(targets.length >= 20, `بطاقات الرئيسية المكتوبة ${targets.length} فقط`);
  assert.deepEqual(noindexCards(HOME_SRC), [], "أخرج الصفحة من pages في src/noindex-low-impressions.json أو استبدل البطاقة");
});

test("بطاقة مزروعة إلى صفحة noindex أو صفحة غير موجودة تفشل، وإلى صفحة مفهرسة تمر", () => {
  // صفحة مبنية بوسم noindex: أول صفحة في pages، أو صفحة التضمين إن أُفرغت القائمة (تراجع البند 120)
  const bad = list.pages.length ? list.pages[0].path : "embed/uae-gratuity";
  const robots = robotsOf(bad);
  assert.match(robots || "", /noindex/, `${bad} يُفترض أنها noindex في البناء`);
  const good = reindexed.length ? reindexed[0].path : "about";
  const planted = [bad, good, "no-such-page"].map((p) => `<a class="card" href="{{root}}${p}/{{ix}}"><strong>${p}</strong></a>`).join("\n");
  assert.deepEqual(cardTargets(planted), [bad, good, "no-such-page"]);
  assert.deepEqual(noindexCards(planted), [`${bad}: ${robots}`, "no-such-page: لا صفحة مبنية"]);
  assert.deepEqual(noindexCards(`<a class="card" href="{{root}}${good}/{{ix}}"><strong>x</strong></a>`), []);
});

test("كل بطاقة في الرئيسية الإنجليزية قبل #all (البلدان و«Popular right now») تقود إلى صفحة مبنية بلا noindex", () => {
  const top = enHomeTop(HOME_EN_SRC);
  // حارس: 6 بطاقات للبلدان و18 في «Popular right now» يوم البند 132
  assert.ok(cardTargets(top).length >= 20, `بطاقات الرئيسية الإنجليزية قبل #all ${cardTargets(top).length} فقط`);
  assert.match(top, /<h2 id="popular">Popular right now<\/h2>/, "قسم Popular right now خارج ما يُفحص");
  assert.deepEqual(noindexCards(top), [], "أخرج الصفحة من pages في src/noindex-low-impressions.json أو استبدل البطاقة");
});

test("الرئيسية الإنجليزية: بطاقة مزروعة قبل #all إلى صفحة noindex أو غير موجودة تفشل، وبعد #all لا تُفحص", () => {
  // صفحة إنجليزية مبنية بوسم noindex: أول صفحة en/ في pages، أو صفحة التضمين إن خلت القائمة منها
  const enLow = list.pages.find((p) => p.path.startsWith("en/"));
  const bad = enLow ? enLow.path : "embed/uae-gratuity";
  const robots = robotsOf(bad);
  assert.match(robots || "", /noindex/, `${bad} يُفترض أنها noindex في البناء`);
  const enRe = reindexed.find((p) => p.path.startsWith("en/"));
  const good = enRe ? enRe.path : "en/about";
  const card = (p) => `<a class="card" href="{{root}}${p}/{{ix}}"><span class="chip chip-ae">UAE</span><strong>${p}</strong></a>`;
  const planted = `<section class="group" aria-labelledby="popular">\n  <h2 id="popular">Popular right now</h2>\n${[bad, good, "en/no-such-page"].map(card).join("\n")}\n</section>\n${ALL_MARK}\n${card(bad)}\n`;
  assert.deepEqual(cardTargets(enHomeTop(planted)), [bad, good, "en/no-such-page"]);
  assert.deepEqual(noindexCards(enHomeTop(planted)), [`${bad}: ${robots}`, "en/no-such-page: لا صفحة مبنية"]);
  assert.deepEqual(noindexCards(enHomeTop(`${card(good)}\n${ALL_MARK}\n${card(bad)}`)), []);
  assert.throws(() => enHomeTop(card(good)), /لا <div id="all">/);
});

test("المعادة إلى الفهرس: خارج pages، بلا وسم robots، وفي الخريطة بـlastmod لا يسبق تاريخ إعادتها", () => {
  const low = new Set(list.pages.map((p) => p.path));
  const urls = sitemapUrls();
  for (const p of reindexed) {
    assert.ok(!low.has(p.path), `${p.path} ما زالت في pages`);
    assert.match(p.on, /^\d{4}-\d{2}-\d{2}$/, p.path);
    assert.equal(robotsOf(p.path), "", `${p.path}: وسم robots`);
    const u = urls.get(`${site.domain}/${p.path}/`);
    assert.ok(u, `${p.path} غائبة عن sitemap.xml`);
    assert.ok(u.lastmod >= p.on, `${p.path}: lastmod ${u.lastmod} يسبق ${p.on}`);
  }
});

test("المعادة إلى الفهرس ونظيراتها: hreflang متبادل إن كانت النظيرة مفهرسة، ولا hreflang إن كانت noindex", () => {
  const pages = builtPages();
  for (const p of reindexed) {
    const self = pages.get(`${site.domain}/${p.path}/`);
    assert.ok(self, `${p.path} غير مبنية`);
    const twin = self.langSwitch ? pages.get(self.langSwitch) : null;
    if (!twin) {
      assert.deepEqual(self.alts, {}, `${p.path}: hreflang بلا نظيرة`);
      continue;
    }
    if (/noindex/.test(twin.robots)) {
      assert.deepEqual(self.alts, {}, `${p.path}: hreflang إلى نظيرة noindex`);
      assert.deepEqual(twin.alts, {}, `${twin.file}: hreflang من نظيرة noindex`);
    } else {
      assert.equal(altKey(self.alts), altKey(twin.alts), `${p.path} ونظيرتها ${twin.file}`);
      assert.ok([self.alts.ar, self.alts.en].includes(`${site.domain}/${p.path}/`) && [self.alts.ar, self.alts.en].includes(self.langSwitch), p.path);
    }
  }
});

test("hreflang في كل الصفحات وفي الخريطة: ثلاثي كامل متبادل بين صفحتين مفهرستين", () => {
  const pages = builtPages();
  const urls = sitemapUrls();
  const bad = [];
  for (const [url, pg] of pages) {
    const keys = Object.keys(pg.alts);
    if (!keys.length) continue;
    const { ar, en } = pg.alts;
    if (altKey(pg.alts).split(" ").some((x) => !x) || keys.length !== 3 || pg.alts["x-default"] !== ar) bad.push(`${pg.file}: ثلاثي ناقص ${keys}`);
    else if (![ar, en].includes(url)) bad.push(`${pg.file}: لا يشير إلى نفسه`);
    else {
      const other = pages.get(url === ar ? en : ar);
      if (!other) bad.push(`${pg.file}: نظيرة غير مبنية`);
      else if (altKey(other.alts) !== altKey(pg.alts)) bad.push(`${pg.file}: غير متبادل مع ${other.file}`);
      if (/noindex/.test(pg.robots) || (other && /noindex/.test(other.robots))) bad.push(`${pg.file}: hreflang مع noindex`);
    }
    const u = urls.get(url);
    if (!u) bad.push(`${pg.file}: في رأسها hreflang وليست في الخريطة`);
    else if (altKey(u.alts) !== altKey(pg.alts)) bad.push(`${pg.file}: hreflang الخريطة يخالف رأس الصفحة`);
  }
  for (const [url, u] of urls) if (Object.keys(u.alts).length && altKey(u.alts) !== altKey((pages.get(url) || { alts: {} }).alts)) bad.push(`${url}: hreflang في الخريطة وحدها`);
  assert.ok(pages.size > 400, `صفحات مبنية ${pages.size} فقط`);
  assert.deepEqual(bad, []);
});
