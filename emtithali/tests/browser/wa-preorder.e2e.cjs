// فحص سلوكي لنموذج الحجز المسبق في ‎/whatsapp-e-invoicing‎ (البند 133) في Chromium (Playwright)، خارج npm test لأن CI بلا متصفح:
//   node emtithali/tests/browser/wa-preorder.e2e.cjs
// الصفحة على أصل وهمي تخدمه page.route من site/، و‎/api/submit‎ يمر بالعامل الحقيقي (site/_worker.js) مع KV وهمي.
// (1) رقم ضريبي ناقص: رسالة خطأ ولا طلب. (2) أرقام عربية ومسافات في الرقم الضريبي: تُطبَّع إلى 15 رقماً لاتينياً،
// ويصل الطلب بالنوع preorder-wa والمصدر مع utm، ويُحفظ، وتظهر رسالة «وصل حجزك». (3) الحقل الخفي المملوء: لا طلب.
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");
const site = path.join(__dirname, "..", "..", "site");
const ORIGIN = "https://emtithali.test";

(async () => {
  const worker = (await import(pathToFileURL(path.join(site, "_worker.js")).href)).default;
  const store = new Map();
  const env = { LEADS: { put: async (k, v) => { store.set(k, v); } }, ASSETS: { fetch: async () => new Response("") } };
  const sent = [];
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.route(`${ORIGIN}/**`, async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.pathname === "/api/submit") {
      sent.push(req.postData());
      const res = await worker.fetch(new Request(req.url(), { method: req.method(), headers: req.headers(), body: req.postData() }), env);
      return route.fulfill({ status: res.status, headers: { "content-type": "application/json" }, body: await res.text() });
    }
    const file = url.pathname === "/whatsapp-e-invoicing" ? "whatsapp-e-invoicing.html" : url.pathname.slice(1);
    const p = path.join(site, file);
    if (!fs.existsSync(p)) return route.fulfill({ status: 404, body: "" });
    const type = p.endsWith(".css") ? "text/css" : p.endsWith(".woff2") ? "font/woff2" : p.endsWith(".svg") ? "image/svg+xml" : "text/html";
    return route.fulfill({ status: 200, headers: { "content-type": type }, body: fs.readFileSync(p) });
  });
  await page.goto(`${ORIGIN}/whatsapp-e-invoicing?utm_source=google&utm_campaign=wa-preorder`);
  const fill = async (trn) => {
    await page.fill("#wa-name", "TEST");
    await page.fill("#wa-company", "TEST LLC");
    await page.fill("#wa-trn", trn);
    await page.fill("#wa-phone", "+971 50 000 0000");
    await page.selectOption("#wa-volume", "10-50");
    await page.selectOption("#wa-system", "manual");
    if (!(await page.isChecked("#wa-consent"))) await page.check("#wa-consent");
  };
  const fail = (m) => { console.error("FAIL:", m); process.exitCode = 1; };

  // (1) رقم ضريبي ناقص
  await fill("12345");
  await page.click("#wa-submit");
  const e1 = await page.textContent("#err-wa-trn");
  if (e1 !== "رقم التسجيل الضريبي 15 رقماً.") fail(`رسالة الخطأ: ${e1}`);
  if (sent.length !== 0) fail("أُرسل طلب برقم ناقص");

  // (2) أرقام عربية ومسافات
  await fill("١٠٠ ١٢٣ ٤٥٦ ٧٠٠ ٠٠٣");
  await page.click("#wa-submit");
  await page.waitForSelector("#wa-done:not([hidden])", { timeout: 5000 });
  if (sent.length !== 1) fail(`عدد الطلبات ${sent.length}`);
  const body = JSON.parse(sent[0]);
  const want = { name: "TEST", company: "TEST LLC", trn: "100123456700003", kind: "preorder-wa", invoices_per_month: "من 10 إلى 50", current_system: "ورقياً أو في Word أو Excel" };
  for (const [k, v] of Object.entries(want)) if (body[k] !== v) fail(`${k}: ${body[k]}`);
  if (body.source !== "?src=whatsapp-e-invoicing&utm_source=google&utm_campaign=wa-preorder") fail(`source: ${body.source}`);
  if ("email" in body) fail("أُرسل بريد فارغ");
  if (store.size !== 1) fail(`المحفوظ ${store.size}`);
  const rec = JSON.parse([...store.values()][0]);
  if (rec.trn !== "100123456700003" || rec.kind !== "preorder-wa") fail(`السجل: ${JSON.stringify(rec)}`);
  if (!/^[a-f0-9]{32}$/.test(body.ref || "")) fail(`ref: ${body.ref}`);
  const go = await page.getAttribute("#wa-go", "href");
  if (go !== "/fatoorati?t=" + body.ref) fail(`رابط الأداة: ${go}`);

  // (2ب) بلا رقم ضريبي: يُقبل (اختياري منذ البند 134)
  await page.goto(`${ORIGIN}/whatsapp-e-invoicing`);
  await fill("");
  await page.click("#wa-submit");
  await page.waitForSelector("#wa-done:not([hidden])", { timeout: 5000 });
  if (sent.length !== 2 || "trn" in JSON.parse(sent[1])) fail("التسجيل بلا رقم ضريبي");

  // (3) الحقل الخفي المملوء: لا طلب
  await page.goto(`${ORIGIN}/whatsapp-e-invoicing`);
  await fill("100123456700003");
  await page.evaluate(() => { document.getElementById("wa-website").value = "bot"; });
  await page.click("#wa-submit");
  await page.waitForSelector("#wa-done:not([hidden])", { timeout: 5000 });
  if (sent.length !== 2) fail("أُرسل طلب من برنامج آلي");

  await browser.close();
  if (!process.exitCode) console.log("OK: نموذج التسجيل في «فاتورتي» (4 حالات)");
})().catch((e) => { console.error(e); process.exit(1); });
