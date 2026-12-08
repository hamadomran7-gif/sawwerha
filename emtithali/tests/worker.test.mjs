// اختبارات عامل امتثالي (emtithali/site/_worker.js): cd emtithali && npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../site/_worker.js";

// m: المفتاح ← القيمة، وo: المفتاح ← الخيار الثالث لـput (فيه metadata)
const kv = () => { const m = new Map(), o = new Map(); return { m, o, put: async (k, v, opts) => { m.set(k, v); o.set(k, opts); } }; };
const assets = { fetch: async (req) => new Response("asset:" + new URL(req.url).pathname, { status: 200 }) };
const lead = {
  name: "اختبار", company: "شركة اختبار", phone: "0500000000", invoices_per_month: "لا أعرف",
  current_system: "برنامج آخر", consent: "نعم: حتى ثلاثة مزوّدين معتمدين", source: "direct", sent_at: "2026-11-18T15:00:00.000Z",
};
const post = (body, headers = {}) => new Request("https://emtithali.com/api/submit", {
  method: "POST", headers: { "content-type": "application/json", accept: "application/json", ...headers },
  body: typeof body === "string" ? body : JSON.stringify(body),
});

test("طلب صالح يُحفظ بمفتاح lead:YYYYMMDDHHMMSS-xxxxxxxx وشكل السجل نفسه", async () => {
  const store = kv();
  const r = await worker.fetch(post({ ...lead, email: "a@example.com", extra: "drop me" }), { LEADS: store, ASSETS: assets });
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("content-type"), "application/json; charset=utf-8");
  assert.deepEqual(await r.json(), { success: true });
  assert.equal(store.m.size, 1);
  const [k, v] = [...store.m][0];
  assert.match(k, /^lead:\d{14}-[0-9a-f]{8}$/);
  const rec = JSON.parse(v);
  assert.deepEqual(Object.keys(rec), ["name", "company", "phone", "invoices_per_month", "current_system", "consent", "source", "sent_at", "email", "received_at", "site"]);
  assert.equal(rec.site, "emtithali.com");
  assert.equal(rec.extra, undefined);
  // المفتاح بتوقيت received_at نفسه
  assert.equal(k.slice(5, 19), rec.received_at.replace(/[-:T]/g, "").slice(0, 14));
});

test("حقل إلزامي ناقص أو JSON معطوب: 400 دون حفظ", async () => {
  const store = kv();
  const r1 = await worker.fetch(post({ ...lead, phone: "  " }), { LEADS: store, ASSETS: assets });
  assert.equal(r1.status, 400);
  assert.equal((await r1.json()).success, false);
  const r2 = await worker.fetch(post("x"), { LEADS: store, ASSETS: assets });
  assert.equal(r2.status, 400);
  assert.equal(await r2.text(), '{"success":false,"message":"Bad JSON"}');
  const r3 = await worker.fetch(post({ ...lead, name: 5 }), { LEADS: store, ASSETS: assets });
  assert.equal(r3.status, 400);
  const r4 = await worker.fetch(post("x".repeat(20001)), { LEADS: store, ASSETS: assets });
  assert.equal(r4.status, 413);
  assert.equal(store.m.size, 0);
});

test("x-dry-run: 1 يرد بالنجاح دون كتابة، ولو بلا ربط KV", async () => {
  const store = kv();
  const r = await worker.fetch(post(lead, { "x-dry-run": "1" }), { LEADS: store, ASSETS: assets });
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { success: true, dry_run: true });
  assert.equal(store.m.size, 0);
  const r2 = await worker.fetch(post(lead, { "x-dry-run": "1" }), { ASSETS: assets });
  assert.equal(r2.status, 200);
});

test("GET وغيره: 405 بالنص الأصلي", async () => {
  const r = await worker.fetch(new Request("https://emtithali.com/api/submit"), { LEADS: kv(), ASSETS: assets });
  assert.equal(r.status, 405);
  assert.equal(r.headers.get("cache-control"), "no-store");
  assert.equal(await r.text(), '{"success":false,"message":"Use POST"}');
});

test("بلا ربط LEADS: 503 JSON", async () => {
  const r = await worker.fetch(post(lead), { ASSETS: assets });
  assert.equal(r.status, 503);
  assert.equal((await r.json()).success, false);
});

test("ما عدا ‎/api/submit‎ يمر إلى الأصول الثابتة", async () => {
  const r = await worker.fetch(new Request("https://emtithali.com/api/other"), { LEADS: kv(), ASSETS: assets });
  assert.equal(await r.text(), "asset:/api/other");
  const r2 = await worker.fetch(new Request("https://emtithali.com/scope"), { LEADS: kv(), ASSETS: assets });
  assert.equal(await r2.text(), "asset:/scope");
});

test("metadata ‏{src, inv} فقط مع الطلب، بلا بيانات شخصية، والقيمة بالشكل القديم نفسه", async () => {
  const store = kv();
  const sent = { ...lead, source: "?src=free-zones", email: "a@example.com" };
  const r = await worker.fetch(post(sent), { LEADS: store, ASSETS: assets });
  assert.deepStrictEqual(await r.json(), { success: true });
  assert.equal(store.m.size, 1);
  const [k, v] = [...store.m][0];
  const opts = store.o.get(k);
  assert.deepStrictEqual(Object.keys(opts), ["metadata"]); // لا خيار آخر، كـexpirationTtl الذي يمحو الطلبات
  assert.deepStrictEqual(opts.metadata, { src: "?src=free-zones", inv: lead.invoices_per_month });
  for (const f of ["name", "company", "phone", "email"]) assert.equal(f in opts.metadata, false);
  for (const s of [sent.name, sent.company, sent.phone, sent.email]) assert.equal(JSON.stringify(opts.metadata).includes(s), false);
  assert.equal(v, JSON.stringify({ ...sent, received_at: JSON.parse(v).received_at, site: "emtithali.com" }));
});

test("source من 300 محرف تحكم: metadata دون حد KV ‏(1024 بايت)", async () => {
  const store = kv();
  // trim لا يزيل \u0001، وJSON.stringify يكتب كلاً منها 6 بايت: 300 منها 1800 بايت لولا الحدّ
  const r = await worker.fetch(post({ ...lead, source: "\u0001".repeat(300), invoices_per_month: "\u0001".repeat(100) }), { LEADS: store, ASSETS: assets });
  assert.deepStrictEqual(await r.json(), { success: true });
  const [k, v] = [...store.m][0];
  const { source } = JSON.parse(v);
  assert.equal(source, "\u0001".repeat(300)); // القيمة كما هي
  assert.ok(Buffer.byteLength(JSON.stringify({ src: source })) > 1024); // المدخل يتجاوز الحد فعلاً لولا القص
  const { metadata } = store.o.get(k);
  assert.deepStrictEqual(metadata, { src: "\u0001".repeat(100), inv: "\u0001".repeat(30) });
  assert.ok(Buffer.byteLength(JSON.stringify(metadata)) <= 1024);
});

test("إن رمى put مع metadata خطأً: يُحفظ الطلب بلا metadata ويرد بالنجاح", async () => {
  const store = kv(), tries = [];
  const put = store.put;
  store.put = async (k, v, opts) => { tries.push([k, opts]); if (opts?.metadata) throw new Error("KV PUT failed: 413 metadata too large"); return put(k, v, opts); };
  // بلا source ولا عدد فواتير: src = "direct" ولا inv
  const { source, invoices_per_month, ...bare } = lead;
  const r = await worker.fetch(post(bare), { LEADS: store, ASSETS: assets });
  assert.equal(r.status, 200);
  assert.deepStrictEqual(await r.json(), { success: true });
  assert.equal(store.m.size, 1);
  const [k, v] = [...store.m][0];
  // المحاولة الأولى بـmetadata رُفضت، والثانية بالمفتاح نفسه بلا خيارات
  assert.deepStrictEqual(tries, [[k, { metadata: { src: "direct" } }], [k, undefined]]);
  assert.equal(store.o.get(k), undefined);
  assert.equal(v, JSON.stringify({ ...bare, received_at: JSON.parse(v).received_at, site: "emtithali.com" }));
});

// ---- البند 84: طلب «أريد المدقق كواجهة API» وعدّاد فحوص المدقق ----
const apiReq = {
  company: "شركة اختبار", email: "api@example.com", invoices_per_month: "من 50 إلى 500",
  consent: "نعم: التواصل بشأن واجهة API لمدقق PINT AE فقط، بلا إحالة إلى أي مزوّد", source: "?src=validator-api",
  sent_at: "2026-11-26T15:00:00.000Z", kind: "validator-api",
};

test("طلب validator-api يُحفظ بلا اسم ولا جوال، وmetadata ‏{src, inv} نفسها، والسجل بالحقل kind", async () => {
  const store = kv();
  const r = await worker.fetch(post(apiReq), { LEADS: store, ASSETS: assets });
  assert.equal(r.status, 200);
  assert.deepStrictEqual(await r.json(), { success: true });
  assert.equal(store.m.size, 1);
  const [k, v] = [...store.m][0];
  assert.match(k, /^lead:\d{14}-[0-9a-f]{8}$/);
  const rec = JSON.parse(v);
  assert.deepEqual(Object.keys(rec), ["company", "invoices_per_month", "consent", "source", "sent_at", "email", "kind", "received_at", "site"]);
  assert.equal(rec.kind, "validator-api");
  assert.deepStrictEqual(store.o.get(k).metadata, { src: "?src=validator-api", inv: apiReq.invoices_per_month });
  assert.equal(JSON.stringify(store.o.get(k).metadata).includes(apiReq.email), false);
});

test("validator-api بلا بريد أو ببريد معطوب أو بلا موافقة أو بلا شركة، ونوع غير معروف: 400 دون حفظ", async () => {
  const store = kv();
  for (const bad of [
    { ...apiReq, email: "" }, { ...apiReq, email: "not-an-email" }, { ...apiReq, consent: " " },
    { ...apiReq, company: "" }, { ...apiReq, kind: "other" }, { ...lead, kind: "provider" },
  ]) {
    const r = await worker.fetch(post(bad), { LEADS: store, ASSETS: assets });
    assert.equal(r.status, 400, JSON.stringify(bad));
    assert.equal((await r.json()).success, false);
  }
  assert.equal(store.m.size, 0);
  // وطلب العروض العادي بلا kind ما زال يشترط الاسم والجوال
  const r2 = await worker.fetch(post({ company: "شركة", email: "a@example.com", consent: "نعم" }), { LEADS: store, ASSETS: assets });
  assert.equal(r2.status, 400);
  assert.equal(store.m.size, 0);
});

const check = (body, headers = {}, method = "POST") => new Request("https://emtithali.com/api/pint-check", {
  method, headers: { "content-type": "application/json", ...headers },
  body: method === "GET" ? undefined : typeof body === "string" ? body : JSON.stringify(body),
});

test("‎/api/pint-check‎: الحدث الصالح 204 ويُحفظ في CHECKS وحده بقيمة فارغة وmetadata ‏{ok, n}", async () => {
  const leads = kv(), checks = kv();
  for (const ev of [{ ok: true, n: 0 }, { ok: false, n: 6 }]) {
    const r = await worker.fetch(check(ev), { LEADS: leads, CHECKS: checks, ASSETS: assets });
    assert.equal(r.status, 204);
    assert.equal(r.headers.get("cache-control"), "no-store");
    assert.equal(await r.text(), "");
  }
  assert.equal(leads.m.size, 0);
  assert.equal(checks.m.size, 2);
  const entries = [...checks.m];
  for (const [k, v] of entries) { assert.match(k, /^check:\d{14}-[0-9a-f]{8}$/); assert.equal(v, ""); assert.deepStrictEqual(Object.keys(checks.o.get(k)), ["metadata"]); }
  assert.deepStrictEqual(entries.map(([k]) => checks.o.get(k).metadata), [{ ok: 1, n: 0 }, { ok: 0, n: 6 }]);
});

test("‎/api/pint-check‎: أي حقل زائد أو نوع خاطئ أو نتيجة متناقضة أو جسم كبير يُرفض دون حفظ، وGET ‏405", async () => {
  const checks = kv();
  for (const bad of [
    { ok: true, n: 0, name: "x" }, { ok: true, n: 0, xml: "<Invoice/>" }, { ok: "true", n: 0 }, { ok: true, n: "0" },
    { ok: true, n: 1 }, { ok: false, n: 0 }, { ok: false, n: -1 }, { ok: false, n: 1.5 }, { ok: false, n: 1001 }, { ok: true }, [true, 0], "x",
  ]) {
    const r = await worker.fetch(check(bad), { CHECKS: checks, ASSETS: assets });
    assert.equal(r.status, 400, JSON.stringify(bad));
  }
  const big = await worker.fetch(check(" ".repeat(65)), { CHECKS: checks, ASSETS: assets });
  assert.equal(big.status, 413);
  const get = await worker.fetch(check(null, {}, "GET"), { CHECKS: checks, ASSETS: assets });
  assert.equal(get.status, 405);
  assert.equal(checks.m.size, 0);
});

test("‎/api/pint-check‎ بلا ربط CHECKS أو بـx-dry-run: 204 دون أي كتابة، ولا يمس LEADS أبداً", async () => {
  const leads = kv(), checks = kv();
  const r1 = await worker.fetch(check({ ok: true, n: 0 }), { LEADS: leads, ASSETS: assets });
  assert.equal(r1.status, 204);
  const r2 = await worker.fetch(check({ ok: false, n: 2 }, { "x-dry-run": "1" }), { LEADS: leads, CHECKS: checks, ASSETS: assets });
  assert.equal(r2.status, 204);
  assert.equal(leads.m.size + checks.m.size, 0);
});

test("‎/api/pint-check‎: خطأ الكتابة لا يصل إلى الزائر، وحد 30 كتابة في الساعة لكل نسخة عامل", async () => {
  const fresh = (await import("../site/_worker.js?cap")).default; // نسخة مستقلة من الوحدة بعدّاد صفري
  const throwing = { put: async () => { throw new Error("KV PUT failed: 429"); } };
  const r = await fresh.fetch(check({ ok: true, n: 0 }), { CHECKS: throwing, ASSETS: assets });
  assert.equal(r.status, 204);
  const checks = kv();
  for (let i = 0; i < 40; i++) {
    const x = await fresh.fetch(check({ ok: i % 2 === 0, n: i % 2 === 0 ? 0 : 3 }), { CHECKS: checks, ASSETS: assets });
    assert.equal(x.status, 204);
  }
  // المحاولة المرمية الأولى تُحتسب، فيبقى 29 في الساعة نفسها (إلا إن عبر الاختبار رأس الساعة)
  assert.ok(checks.m.size === 29 || checks.m.size === 30, String(checks.m.size));
});

// ---- البند 133: الحجز المسبق «فاتورتك عبر واتساب» (‎/whatsapp-e-invoicing‎) ----
const waReq = {
  name: "اختبار", company: "شركة اختبار", trn: "100123456700003", phone: "0500000000",
  invoices_per_month: "من 10 إلى 50", current_system: "برنامج محاسبة",
  consent: "نعم: التواصل بشأن إطلاق الفوترة عبر واتساب وحده، بلا إحالة إلى أي مزوّد",
  source: "?src=whatsapp-e-invoicing&utm_source=google", sent_at: "2026-12-04T10:00:00.000Z", kind: "preorder-wa",
};

test("حجز preorder-wa يُحفظ والرقم الضريبي في القيمة وحدها، وmetadata ‏{src, inv}، والبريد اختياري", async () => {
  const store = kv();
  const r = await worker.fetch(post(waReq), { LEADS: store, ASSETS: assets });
  assert.equal(r.status, 200);
  assert.deepStrictEqual(await r.json(), { success: true });
  assert.equal(store.m.size, 1);
  const [k, v] = [...store.m][0];
  const rec = JSON.parse(v);
  assert.deepEqual(Object.keys(rec), ["name", "company", "phone", "invoices_per_month", "current_system", "consent", "source", "sent_at", "kind", "trn", "received_at", "site"]);
  assert.equal(rec.trn, waReq.trn);
  assert.deepStrictEqual(store.o.get(k).metadata, { src: waReq.source, inv: waReq.invoices_per_month });
  assert.equal(JSON.stringify(store.o.get(k).metadata).includes(waReq.trn), false);
  const r2 = await worker.fetch(post({ ...waReq, email: "a@example.com" }), { LEADS: store, ASSETS: assets });
  assert.equal(r2.status, 200);
  assert.equal(store.m.size, 2);
});

test("preorder-wa برقم ضريبي غير 15 رقماً أو بلا اسم أو جوال أو موافقة أو ببريد معطوب، وtrn خارج هذا النوع: 400 دون حفظ", async () => {
  const store = kv();
  for (const bad of [
    { ...waReq, trn: "12345" }, { ...waReq, trn: "1001234567000031" }, { ...waReq, trn: "10012345670000a" },
    { ...waReq, name: "" }, { ...waReq, phone: " " }, { ...waReq, consent: "" }, { ...waReq, email: "bad" },
    { ...lead, trn: "100123456700003" }, { ...apiReq, trn: "100123456700003" },
  ]) {
    const r = await worker.fetch(post(bad), { LEADS: store, ASSETS: assets });
    assert.equal(r.status, 400, JSON.stringify(bad));
    assert.equal((await r.json()).success, false);
  }
  assert.equal(store.m.size, 0);
});

// ---- البند 134: «فاتورتي» — الرقم الضريبي اختياري، ورمز المسجّل ref، وعدّاد ‎/api/fatoorati/use‎ ----
test("preorder-wa بلا رقم ضريبي يُحفظ، وref الصحيح يُحفظ في القيمة وحدها، وref المعطوب أو خارج النوع 400", async () => {
  const store = kv();
  const { trn, ...noTrn } = waReq;
  const r1 = await worker.fetch(post({ ...noTrn, ref: "0123456789abcdef0123456789abcdef" }), { LEADS: store, ASSETS: assets });
  assert.equal(r1.status, 200);
  const [k, v] = [...store.m][0];
  const rec = JSON.parse(v);
  assert.equal(rec.trn, undefined);
  assert.equal(rec.ref, "0123456789abcdef0123456789abcdef");
  assert.deepStrictEqual(store.o.get(k).metadata, { src: waReq.source, inv: waReq.invoices_per_month });
  for (const bad of [{ ...noTrn, ref: "XYZ" }, { ...noTrn, ref: "0123" }, { ...lead, ref: "0123456789abcdef" }, { ...apiReq, ref: "0123456789abcdef" }]) {
    const r = await worker.fetch(post(bad), { LEADS: store, ASSETS: assets });
    assert.equal(r.status, 400, JSON.stringify(bad));
  }
  assert.equal(store.m.size, 1);
});

const kvm = () => { const m = new Map(), md = new Map(); return { m, md,
  getWithMetadata: async (k) => m.has(k) ? { value: m.get(k), metadata: md.get(k) } : { value: null, metadata: null },
  put: async (k, v, opts) => { m.set(k, v); md.set(k, opts && opts.metadata); } }; };
const use = (body, headers = {}, method = "POST") => new Request("https://emtithali.com/api/fatoorati/use", {
  method, headers: { "content-type": "application/json", ...headers }, body: method === "GET" ? undefined : typeof body === "string" ? body : JSON.stringify(body),
});

test("‎/api/fatoorati/use‎: يزيد عدّاد use:<الرمز> ويرد 204، بلا محتوى فاتورة", async () => {
  const store = kvm(), t = "a1b2c3d4e5f60718";
  for (let i = 0; i < 3; i++) {
    const r = await worker.fetch(use({ t }), { LEADS: store, ASSETS: assets });
    assert.equal(r.status, 204);
  }
  assert.equal(store.m.get("use:" + t), "3");
  assert.deepStrictEqual(store.md.get("use:" + t), { n: 3 });
  assert.equal(store.m.size, 1);
});

test("‎/api/fatoorati/use‎: حقل زائد أو رمز معطوب 400، وGET ‏405، وx-dry-run وبلا ربط 204 دون حفظ", async () => {
  const store = kvm();
  for (const bad of [{ t: "a1b2c3d4e5f60718", total: 500 }, { t: "short" }, { t: 5 }, { x: "a1b2c3d4e5f60718" }, ["a1b2c3d4e5f60718"], "x"]) {
    const r = await worker.fetch(use(bad), { LEADS: store, ASSETS: assets });
    assert.equal(r.status, 400, JSON.stringify(bad));
  }
  assert.equal((await worker.fetch(use(null, {}, "GET"), { LEADS: store, ASSETS: assets })).status, 405);
  assert.equal((await worker.fetch(use({ t: "a1b2c3d4e5f60718" }, { "x-dry-run": "1" }), { LEADS: store, ASSETS: assets })).status, 204);
  assert.equal((await worker.fetch(use({ t: "a1b2c3d4e5f60718" }), { ASSETS: assets })).status, 204);
  assert.equal(store.m.size, 0);
});

// ---- صفحة مكاتب المحاسبة ‎/accountant-partners‎: الانضمام شريكاً (partner-join) وإحالة عميل (partner-referral) ----
const joinReq = {
  company: "مكتب محاسبة اختبار", name: "اختبار", email: "partner@example.com", phone: "0500000000",
  consent: "I agree that Emtithali may keep these details and contact me about the partnership.",
  source: "?src=accountant-partners", sent_at: "2026-12-08T08:00:00.000Z", kind: "partner-join",
};
const referralReq = {
  email: "accountant@example.com", company: "شركة العميل", name: "مسؤول العميل", phone: "0500000001",
  invoices_per_month: "10 to 50", current_system: "Accounting software",
  consent: "The client agreed that Emtithali may contact them about an e-invoicing provider.",
  source: "?src=accountant-partners&utm_source=linkedin", sent_at: "2026-12-08T08:00:00.000Z", kind: "partner-referral",
};

test("partner-join وpartner-referral يُحفظان بالحقل kind، وmetadata ‏{src, inv} بلا بيانات شخصية", async () => {
  const store = kv();
  for (const req of [joinReq, referralReq]) {
    const r = await worker.fetch(post(req), { LEADS: store, ASSETS: assets });
    assert.equal(r.status, 200, req.kind);
    assert.deepStrictEqual(await r.json(), { success: true });
  }
  assert.equal(store.m.size, 2);
  const recs = [...store.m].map(([k, v]) => [k, JSON.parse(v)]);
  const [jk, join] = recs.find(([, rec]) => rec.kind === "partner-join");
  const [rk, ref] = recs.find(([, rec]) => rec.kind === "partner-referral");
  for (const k of [jk, rk]) assert.match(k, /^lead:\d{14}-[0-9a-f]{8}$/);
  assert.deepEqual(Object.keys(join), ["name", "company", "phone", "consent", "source", "sent_at", "email", "kind", "received_at", "site"]);
  assert.deepEqual(Object.keys(ref), ["name", "company", "phone", "invoices_per_month", "current_system", "consent", "source", "sent_at", "email", "kind", "received_at", "site"]);
  assert.equal(join.email, joinReq.email);
  assert.equal(ref.email, referralReq.email);
  assert.deepStrictEqual(store.o.get(jk).metadata, { src: joinReq.source });
  assert.deepStrictEqual(store.o.get(rk).metadata, { src: referralReq.source, inv: referralReq.invoices_per_month });
  for (const k of [jk, rk]) for (const s of [joinReq.email, joinReq.phone, joinReq.name, referralReq.email, referralReq.phone, referralReq.name])
    assert.equal(JSON.stringify(store.o.get(k).metadata).includes(s), false);
});

test("partner-join وpartner-referral بحقل إلزامي ناقص أو ببريد معطوب، أو بـtrn وref: 400 دون حفظ", async () => {
  const store = kv();
  const { email, ...noEmail } = referralReq;
  for (const bad of [
    ...["company", "name", "email", "phone", "consent"].map((f) => ({ ...joinReq, [f]: " " })),
    ...["email", "company", "name", "phone", "consent"].map((f) => ({ ...referralReq, [f]: "" })),
    noEmail, { ...joinReq, email: "not-an-email" }, { ...referralReq, email: "a@b" }, { ...referralReq, email: "two words@example.com" },
    { ...joinReq, trn: "100123456700003" }, { ...referralReq, ref: "0123456789abcdef" },
  ]) {
    const r = await worker.fetch(post(bad), { LEADS: store, ASSETS: assets });
    assert.equal(r.status, 400, JSON.stringify(bad));
    assert.equal((await r.json()).success, false);
  }
  assert.equal(store.m.size, 0);
});

test("partner-referral: بريد العميل في phone يُحفظ كاملاً حتى 200 محرف، وحدّ 40 باقٍ في الأنواع الأخرى", async () => {
  const store = kv();
  const contact = `accounts.department@${"a".repeat(40)}.example.ae`;
  assert.ok(contact.length > 40 && contact.length <= 200);
  for (const req of [{ ...referralReq, phone: contact }, { ...joinReq, phone: "1".repeat(60) }, { ...lead, phone: "2".repeat(60) }]) {
    const r = await worker.fetch(post(req), { LEADS: store, ASSETS: assets });
    assert.equal(r.status, 200, JSON.stringify(req));
  }
  assert.deepEqual([...store.m.values()].map((v) => JSON.parse(v).phone), [contact, "1".repeat(40), "2".repeat(40)]);
  const r = await worker.fetch(post({ ...referralReq, phone: "x".repeat(250) }), { LEADS: store, ASSETS: assets });
  assert.equal(r.status, 200);
  assert.equal(JSON.parse([...store.m.values()].at(-1)).phone, "x".repeat(200));
});
