// فحص الرابط السياقي إلى ‎/accredited-service-provider‎ (البند 103، وكيل البناء 29 نوفمبر 2026): في كل صفحة مزوّد
// (يولّدها gen/providers.py من ASP_LINK) وفي ‎/prices‎ (مكتوبة يدوياً) رابط واحد بالنص الثابت نفسه، في قسم hero بعد الجملة
// الافتتاحية (class="lead") مباشرة، فلا يتكرر النص في الصفحة ولا يُنقل إلى أسفلها؛ وعنوان صفحة المزوّد وH1 بلا تغيير في صيغتهما.
// التشغيل: cd emtithali && npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const SITE = process.env.SITE_DIR || new URL("../site/", import.meta.url).pathname;
const TEXT = "ما هو مزوّد الخدمة المعتمد للفوترة الإلكترونية في الإمارات؟";
const LINK = `<a href="/accredited-service-provider">${TEXT}</a>`;
const providers = readdirSync(join(SITE, "providers")).filter((n) => n.endsWith(".html")).map((n) => join("providers", n));

const check = (rel) => {
  const s = readFileSync(join(SITE, rel), "utf8");
  assert.equal(s.split(TEXT).length - 1, 1, `${rel}: النص ليس مرة واحدة`);
  const hero = s.match(/<section class="hero"[^>]*>([\s\S]*?)<\/section>/);
  assert.ok(hero, `${rel}: لا قسم hero`);
  assert.match(hero[1], new RegExp(`<p class="lead">[^\\n]*</p>\\n\\s*<p>${LINK} `), `${rel}: الرابط ليس بعد الجملة الافتتاحية مباشرة`);
  return s;
};

test("صفحات المزوّدين: رابط واحد بعد الجملة الافتتاحية، والعنوان وH1 بصيغتهما", () => {
  assert.ok(providers.length >= 88, `صفحات الدليل ${providers.length}`);
  for (const rel of providers) {
    const s = check(rel);
    assert.match(s, /<title>[^<]+: مزوّد فوترة إلكترونية معتمد في الإمارات، رقم الاعتماد \d+ \| امتثالي<\/title>/, `${rel}: العنوان`);
    assert.match(s, /<h1 id="page-title"><span dir="ltr">[^<]+<\/span>: مزوّد خدمات فوترة إلكترونية معتمد، رقم الاعتماد \d+<\/h1>/, `${rel}: H1`);
  }
});

test("‎/prices‎: الرابط نفسه بعد مقدمتها", () => {
  check("prices.html");
});
