// البند 120: صفحات src/noindex-low-impressions.json تُبنى بنصها كما هو وبوسم robots ‏noindex,follow،
// وتغيب عن sitemap.xml وعن روابط hreflang كلها (في رأسها ورأس نظيرتها وفي الخريطة).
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
const paths = list.pages.map((p) => p.path);
const abs = (p) => `${site.domain}/${p}/`;

function htmlFiles(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) htmlFiles(f, out);
    else if (e.name.endsWith(".html")) out.push(f);
  }
  return out;
}

test("القائمة: مسارات فريدة، وكل صفحة فيها ظهورها أقل من العتبة", () => {
  assert.equal(new Set(paths).size, paths.length);
  for (const p of list.pages) assert.ok(p.impressions < list.threshold, `${p.path}: ${p.impressions}`);
});

test("كل صفحة في القائمة مبنية بوسم noindex,follow وبلا hreflang، وغائبة عن الخريطة", () => {
  const sitemap = fs.readFileSync(path.join(DIST, "sitemap.xml"), "utf8");
  for (const p of paths) {
    const html = fs.readFileSync(path.join(DIST, p, "index.html"), "utf8");
    assert.match(html, /<meta name="robots" content="noindex,follow">/, p);
    assert.doesNotMatch(html, /<link rel="alternate" hreflang=/, p);
    assert.ok(!sitemap.includes(`>${abs(p)}<`) && !sitemap.includes(`"${abs(p)}"`), `${p} ما زالت في sitemap.xml`);
  }
});

test("لا صفحة خارج القائمة بوسم noindex,follow، ولا رابط hreflang في أي صفحة يشير إلى صفحة من القائمة", () => {
  const targets = new Set(paths.map(abs));
  const listed = new Set(paths.map((p) => path.join(DIST, p, "index.html")));
  const extra = [];
  const bad = [];
  for (const f of htmlFiles(DIST)) {
    const html = fs.readFileSync(f, "utf8");
    if (html.includes('<meta name="robots" content="noindex,follow">') && !listed.has(f)) extra.push(path.relative(DIST, f));
    for (const m of html.matchAll(/<link rel="alternate" hreflang="[^"]+" href="([^"]+)">/g)) if (targets.has(m[1])) bad.push(`${path.relative(DIST, f)} → ${m[1]}`);
  }
  assert.deepEqual(extra, []);
  assert.deepEqual(bad, []);
});
