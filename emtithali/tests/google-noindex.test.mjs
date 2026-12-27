// حجب صفحات المزوّدين بلا ظهور عن Google وحده (البند 183، 25 ديسمبر 2026). القائمة في gen/providers-google-noindex.txt:
// كل صفحة فيها تحمل وسم googlebot وتخرج من الخريطة، وكل صفحة خارجها بلا الوسم وفي الخريطة. وإفراغ القائمة تراجع سليم.
// الوسم googlebot لا robots: عامل «emtithali-seo» أمام النطاق يحذف meta robots من كل HTML، فوسم robots لا يصل إلى Google.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = new URL("../", import.meta.url).pathname;
const SITE = process.env.SITE_DIR || join(ROOT, "site");
const TAG = '<meta name="googlebot" content="noindex,follow">';
const hidden = readFileSync(join(ROOT, "gen/providers-google-noindex.txt"), "utf8")
  .split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
const htmlFiles = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? htmlFiles(p) : n.endsWith(".html") ? [p] : [];
});
const pages = htmlFiles(SITE).map((p) => [relative(SITE, p).slice(0, -5), readFileSync(p, "utf8")]);
const sitemap = readFileSync(join(SITE, "sitemap.xml"), "utf8");
const inMap = (path) => sitemap.includes(`<loc>https://emtithali.com/${path === "index" ? "" : path}</loc>`);

test("القائمة بلا تكرار، وكل اسم فيها صفحة مزوّد قائمة", () => {
  assert.equal(new Set(hidden).size, hidden.length);
  const names = new Set(pages.map(([p]) => p));
  assert.deepEqual(hidden.filter((s) => !names.has(`providers/${s}`)), []);
});

test("وسم googlebot على صفحات القائمة وحدها، وهي وحدها (مع 404) خارج الخريطة", () => {
  const want = hidden.map((s) => `providers/${s}`).sort();
  assert.deepEqual(pages.filter(([, s]) => s.includes(TAG)).map(([p]) => p).sort(), want);
  assert.deepEqual(pages.filter(([, s]) => /name="googlebot"/.test(s.replace(TAG, ""))).map(([p]) => p), [], "صيغة أخرى للوسم");
  assert.deepEqual(pages.filter(([p]) => !inMap(p)).map(([p]) => p).sort(), ["404", ...want].sort());
});
