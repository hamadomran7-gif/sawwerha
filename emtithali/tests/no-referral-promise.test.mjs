// وعد الإحالة قبل بدئها (البند 142، الجودة 7 و8 ديسمبر 2026): ما دامت الرئيسية في وضع التجربة ("staging": true في CONFIG)
// فلا تقول صفحةٌ «نحيل طلبك»، لأن الإحالة إلى المزوّدين لم تبدأ. والصيغة في دعوة المقارنة بصفحات الدليل والمزوّدين:
// «فنحفظ طلبك ونتواصل معك عند بدء الإحالة، قبل إرساله إلى ما يصل إلى ثلاثة مزوّدين معتمدين…» كما في الرئيسية (how-send).
// المولّد gen/providers.py يكتب صفحات المزوّدين، فيُفحص معها. يُعاد النظر في هذا الفحص حين تبدأ الإحالة وتصير staging=false.
// التشغيل: cd emtithali && npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = new URL("../", import.meta.url).pathname;
const SITE = process.env.SITE_DIR || join(ROOT, "site");
const htmlFiles = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? htmlFiles(p) : n.endsWith(".html") ? [p] : [];
});
const pages = htmlFiles(SITE);
const staging = /"staging":\s*true/.test(readFileSync(join(SITE, "index.html"), "utf8"));

test("لا «نحيل طلبك» في الصفحات ولا في مولّد المزوّدين ما دامت الخدمة تجريبية", { skip: !staging && "staging=false" }, () => {
  const bad = [...pages, join(ROOT, "gen/providers.py")]
    .filter((p) => readFileSync(p, "utf8").includes("نحيل طلبك"))
    .map((p) => relative(ROOT, p));
  assert.deepEqual(bad, []);
});

test("كل دعوة «أدخل بيانات منشأتك مرة واحدة… ما يصل إلى ثلاثة» تقول إنّا نحفظ الطلب حتى بدء الإحالة", { skip: !staging && "staging=false" }, () => {
  let n = 0;
  const bad = [];
  for (const p of pages) {
    for (const [para] of readFileSync(p, "utf8").matchAll(/<p>[^<]*أدخل بيانات منشأتك مرة واحدة[^<]*<\/p>/g)) {
      if (!para.includes("ما يصل إلى ثلاثة")) continue;   // مثل om.html: «ويصلنا طلبك… معلَّماً بأنه لعُمان» بلا وعد إحالة
      n++;
      if (!para.includes("نحفظ طلبك ونتواصل معك عند بدء الإحالة")) bad.push(relative(SITE, p));
    }
  }
  assert.ok(n > 0, "لا دعوة في الصفحات: تغيّر القالب فيُراجَع هذا الفحص");
  assert.deepEqual(bad, []);
});
