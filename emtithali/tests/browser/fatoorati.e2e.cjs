// فحص سلوكي لأداة ‎/fatoorati‎ (البند 134) في Chromium (Playwright)، خارج npm test لأن CI بلا متصفح:
//   node emtithali/tests/browser/fatoorati.e2e.cjs
// على أصل وهمي تخدمه page.route من site/، و‎/api/*‎ يمر بالعامل الحقيقي مع KV وهمي. يتحقق من: تحويل نص البيع إلى البنود والعميل،
// وتنزيل PDF، وحفظ المنشأة والعميل والسجل والملخص في المتصفح، ورقم الفاتورة التالي، وطلب العدّاد بالرمز وحده، وبقاء ذلك بعد إعادة التحميل.
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");
const site = path.join(__dirname, "..", "..", "site");
const ORIGIN = "https://emtithali.test";
const T = "0123456789abcdef0123456789abcdef";

(async () => {
  const worker = (await import(pathToFileURL(path.join(site, "_worker.js")).href)).default;
  const m = new Map(), md = new Map();
  const env = { LEADS: { put: async (k, v, o) => { m.set(k, v); md.set(k, o && o.metadata); }, getWithMetadata: async (k) => ({ value: m.get(k) || null, metadata: md.get(k) || null }) }, ASSETS: { fetch: async () => new Response("") } };
  const api = [];
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ acceptDownloads: true });
  const page = await ctx.newPage();
  await page.route(`${ORIGIN}/**`, async (route) => {
    const req = route.request(), url = new URL(req.url());
    if (url.pathname.startsWith("/api/")) {
      api.push([url.pathname, req.postData()]);
      const res = await worker.fetch(new Request(req.url(), { method: req.method(), headers: req.headers(), body: req.postData() }), env);
      return route.fulfill({ status: res.status, headers: { "content-type": "application/json" }, body: res.status === 204 ? "" : await res.text() });
    }
    const file = url.pathname === "/fatoorati" ? "fatoorati.html" : url.pathname.slice(1);
    const p = path.join(site, file);
    if (!fs.existsSync(p)) return route.fulfill({ status: 404, body: "" });
    const type = p.endsWith(".css") ? "text/css" : p.endsWith(".js") ? "text/javascript" : p.endsWith(".woff2") ? "font/woff2" : p.endsWith(".svg") ? "image/svg+xml" : "text/html";
    return route.fulfill({ status: 200, headers: { "content-type": type }, body: fs.readFileSync(p) });
  });
  const fail = (x) => { console.error("FAIL:", x); process.exitCode = 1; };
  await page.goto(`${ORIGIN}/fatoorati?t=${T}`);
  await page.waitForFunction(() => window.__ig && window.__fq);
  if (!(await page.isHidden("#fq-reg")) || await page.isHidden("#fq-reg-ok")) fail("حالة التسجيل");
  const no1 = await page.inputValue("#ig-no");
  if (!/^INV-\d{4}-0001$/.test(no1)) fail(`الرقم الأول ${no1}`);

  await page.fill("#fq-text", "بعت لشركة الندى 10 كراتين ماء بـ12 درهم للكرتون و5 علب عصير بـ8 دراهم");
  await page.click("#fq-go");
  const rows = await page.$$eval("#ig-items .item", (rs) => rs.map((r) => ["desc", "qty", "price"].map((k) => r.querySelector(`[data-k="${k}"]`).value)));
  if (JSON.stringify(rows) !== JSON.stringify([["كراتين ماء", "10", "12"], ["علب عصير", "5", "8"]])) fail(`البنود ${JSON.stringify(rows)}`);
  if ((await page.inputValue("#ig-b-name")) !== "شركة الندى") fail("اسم العميل");
  if (!/أكمل: بيانات منشأتك/.test(await page.textContent("#fq-msg"))) fail(`الرسالة ${await page.textContent("#fq-msg")}`);

  await page.fill("#ig-s-name", "TEST Trading");
  await page.fill("#ig-s-addr", "Ajman");
  await page.fill("#ig-s-trn", "100000000000003");
  await page.fill("#ig-b-addr", "Sharjah");
  const [dl] = await Promise.all([page.waitForEvent("download", { timeout: 15000 }), page.click("#ig-pdf")]);
  if (!/^invoice-INV-\d{4}-0001\.pdf$/.test(dl.suggestedFilename())) fail(`اسم الملف ${dl.suggestedFilename()}`);
  await page.waitForTimeout(1800);
  if (!/^INV-\d{4}-0002$/.test(await page.inputValue("#ig-no"))) fail("الرقم التالي");
  const month = await page.$$eval("#fh-month tr", (rs) => rs.map((r) => r.textContent));
  if (month.length !== 1 || !/160\.00/.test(month[0]) || !/8\.00/.test(month[0]) || !/168\.00/.test(month[0])) fail(`الملخص ${JSON.stringify(month)}`);
  const uses = api.filter((a) => a[0] === "/api/fatoorati/use");
  if (uses.length !== 1 || uses[0][1] !== JSON.stringify({ t: T })) fail(`العدّاد ${JSON.stringify(uses)}`);
  if (m.get("use:" + T) !== "1") fail(`KV ${m.get("use:" + T)}`);

  // بعد إعادة التحميل: المنشأة والسجل محفوظان، ودفتر العملاء يملأ العنوان
  await page.goto(`${ORIGIN}/fatoorati`);
  await page.waitForFunction(() => window.__ig && window.__fq);
  if ((await page.inputValue("#ig-s-name")) !== "TEST Trading") fail("المنشأة لم تُحفظ");
  if ((await page.$$("#fh-list tr")).length !== 1) fail("السجل");
  await page.fill("#fq-text", "لشركة الندى 2 كراتين ماء بـ12");
  await page.click("#fq-go");
  if ((await page.inputValue("#ig-b-addr")) !== "Sharjah") fail("دفتر العملاء");
  await browser.close();
  if (!process.exitCode) console.log("OK: أداة «فاتورتي» (التحويل والتنزيل والسجل والعدّاد والحفظ)");
})().catch((e) => { console.error(e); process.exit(1); });
