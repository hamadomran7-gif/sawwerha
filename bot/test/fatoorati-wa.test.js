// «فاتورتي» عبر واتساب (البند 136، الجزء 2): المحادثة خلف FATOORATI_WA، وبيانات المنشأة ورقم الفاتورة في D1،
// والفاتورة PDF مستنداً في المحادثة؛ مع Worker كامل ومحاكاة D1 (node:sqlite) وواجهة واتساب كما في integration.test.js.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";
import worker from "../src/index.js";
import { enabled, splitAddr, gulfToday, invoiceNo, T } from "../src/fatoorati-wa.js";
import { money, qtyText } from "../src/invoice-pdf.js";

/* ---------- محاكاة D1 وKV ---------- */
function makeD1() {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(fs.readFileSync(new URL("../schema.sql", import.meta.url), "utf8"));
  const wrap = (sql) => {
    let params = [];
    const stmt = () => sqlite.prepare(sql);
    return {
      bind(...p) {
        params = p.map((v) => (v === undefined ? null : v));
        return this;
      },
      async first() {
        return stmt().get(...params) ?? null;
      },
      async run() {
        const r = stmt().run(...params);
        return { success: true, meta: { changes: r.changes, last_row_id: r.lastInsertRowid } };
      },
      async all() {
        return { results: stmt().all(...params) };
      },
    };
  };
  return { prepare: wrap, _raw: sqlite };
}
function makeR2() {
  const store = new Map();
  return {
    async put(key, body, opts) {
      store.set(key, { bytes: body, meta: opts?.httpMetadata || {} });
    },
    async get(key) {
      const o = store.get(key);
      return o ? { arrayBuffer: async () => o.bytes, body: o.bytes, httpMetadata: { contentType: o.meta.contentType } } : null;
    },
  };
}

/* ---------- محاكاة واتساب: الرسائل المرسلة والملفات المرفوعة ---------- */
const sent = [];
const uploads = [];
let failUploads = 0;
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init = {}) => {
  const u = String(url);
  if (u.includes("graph.facebook.com")) {
    if (u.endsWith("/messages")) {
      sent.push(JSON.parse(init.body));
      return new Response(JSON.stringify({ messages: [{ id: "wamid.out" }] }), { status: 200 });
    }
    if (u.endsWith("/media")) {
      if (failUploads > 0) {
        failUploads--;
        return new Response(JSON.stringify({ error: { message: "temporary" } }), { status: 500 });
      }
      const file = init.body.get("file");
      uploads.push({ type: init.body.get("type"), product: init.body.get("messaging_product"), name: file.name, bytes: new Uint8Array(await file.arrayBuffer()) });
      return new Response(JSON.stringify({ id: "MEDIA_UP" }), { status: 200 });
    }
    return new Response(JSON.stringify({ url: "https://cdn.example/x.jpg", mime_type: "image/jpeg" }), { status: 200 });
  }
  if (u.startsWith("https://cdn.example/")) return new Response(new Uint8Array([255, 216, 255, 1, 2, 3]).buffer, { status: 200 });
  return realFetch(url, init);
};

const base = {
  BRAND: "صوّرها",
  WA_TOKEN: "t",
  WA_PHONE_ID: "PHONE",
  WA_APP_SECRET: "",
  OWNER_PHONE: "971500000001",
  PRICE_SINGLE: "149",
  PRICE_LAUNCH: "499",
  PRICE_SUB_LITE: "499",
  PRICE_SUB_CONTENT: "899",
  FREE_SAMPLES_PER_PHONE: "1",
};
const env = { ...base, DB: makeD1(), MEDIA: makeR2(), FATOORATI_WA: "on" };
const raw = env.DB._raw;
const YEAR = Number(gulfToday().slice(0, 4));

let waCounter = 0;
async function inbound(e, from, message) {
  const waits = [];
  const c = { waitUntil: (p) => waits.push(p) };
  const payload = { entry: [{ changes: [{ value: { contacts: [{ wa_id: from, profile: { name: "بائع" } }], messages: [{ id: `wamid.fx${++waCounter}`, from, timestamp: "1700000000", ...message }] } }] }] };
  const res = await worker.fetch(new Request("https://bot.test/webhook", { method: "POST", body: JSON.stringify(payload) }), e, c);
  assert.equal(res.status, 200);
  await Promise.all(waits);
}
const say = (e, from, body) => inbound(e, from, { type: "text", text: { body } });
const press = (e, from, id) => inbound(e, from, { type: "interactive", interactive: { type: "button_reply", button_reply: { id, title: id } } });
const lastTo = (to, type) => [...sent].reverse().find((m) => m.to === to && (!type || m.type === type));
const lastText = (to) => lastTo(to, "text")?.text?.body || "";
const seller = (phone) => raw.prepare("SELECT * FROM fatoorati_sellers WHERE phone = ?").get(phone);
const invoices = (phone) => raw.prepare("SELECT * FROM fatoorati_invoices WHERE phone = ? ORDER BY id").all(phone);

async function onboard(phone) {
  await say(env, phone, "فاتورتي");
  await say(env, phone, "مؤسسة الأمل");
  await say(env, phone, "دبي، القصيص");
  await say(env, phone, "100123456700003");
}

test("المتغير: on وحدها تفعّل، وبلاه تذهب «فاتورتي» إلى مسار صوّرها ولا يُكتب شيء في جداولها", async () => {
  assert.equal(enabled({ FATOORATI_WA: "ON" }), true);
  assert.equal(enabled({ FATOORATI_WA: "off" }), false);
  assert.equal(enabled({}), false);
  const off = { ...base, DB: makeD1(), MEDIA: makeR2() };
  await say(off, "971500000100", "فاتورتي");
  assert.match(lastText("971500000100"), /أرسل صورة/);
  assert.equal(off.DB._raw.prepare("SELECT COUNT(*) AS n FROM fatoorati_sellers").get().n, 0);
  assert.ok(off.DB._raw.prepare("SELECT state FROM customers WHERE phone = '971500000100'").get(), "مسار صوّرها أنشأ العميل");
});

test("رحلة كاملة: المنشأة ← البيع ← عنوان العميل ← المسودة ← إصدار INV-<السنة>-0001 مستنداً PDF", async () => {
  const P = "971500000101";
  await say(env, P, "فاتورتي");
  assert.equal(lastText(P), T.name);
  await say(env, P, "مؤسسة الأمل");
  assert.equal(lastText(P), T.addr);
  await say(env, P, "دبي، القصيص");
  assert.equal(lastText(P), T.trn);
  await say(env, P, "12345");
  assert.equal(lastText(P), T.trnBad);
  await say(env, P, "١٠٠١٢٣٤٥٦٧٠٠٠٠٣");
  assert.equal(seller(P).trn, "100123456700003", "الأرقام العربية تُحفظ لاتينية");
  assert.equal(seller(P).state, "ready");
  assert.match(lastText(P), /مؤسسة الأمل، دبي، القصيص \(100123456700003\)/);

  await say(env, P, "بعت لشركة النور 3 كراتين ماء بـ 12 درهم للكرتون و2 علبة شاي بسعر 15، وتوصيل 20 درهم بدون ضريبة");
  assert.equal(lastText(P), T.baddr("شركة النور"));
  await say(env, P, "الشارقة، 100987654300003");
  const draft = lastText(P);
  assert.match(draft, /العميل: شركة النور، الشارقة، الرقم الضريبي 100987654300003/);
  assert.match(draft, /3\) توصيل بدون ضريبة: 1 × 20\.00 = 20\.00 \(ضريبة 0%\)/);
  assert.match(draft, /المبلغ الخاضع للضريبة: 86\.00\nضريبة القيمة المضافة: 3\.30\nالإجمالي المستحق: 89\.30 درهم$/);
  const q = lastTo(P, "interactive");
  assert.deepEqual(q.interactive.action.buttons.map((b) => b.reply.id), ["fx_issue", "fx_cancel"]);
  assert.equal(seller(P).state, "confirm");

  await press(env, P, "fx_issue");
  const no = invoiceNo(YEAR, 1);
  const up = uploads.at(-1);
  assert.deepEqual([up.type, up.product, up.name], ["application/pdf", "whatsapp", `${no}.pdf`]);
  assert.equal(Buffer.from(up.bytes.slice(0, 9)).toString("latin1"), "%PDF-1.4\n");
  const doc = lastTo(P, "document");
  assert.deepEqual(doc.document, { id: "MEDIA_UP", filename: `${no}.pdf`, caption: `فاتورة ضريبية ${no}، الإجمالي المستحق 89.30 درهم` });
  assert.equal(lastText(P), T.issued(no));
  const [inv] = invoices(P);
  assert.deepEqual([inv.no, inv.date, inv.items, inv.net, inv.vat, inv.total], [no, gulfToday(), 3, 86, 3.3, 89.3]);
  const s = seller(P);
  assert.deepEqual([s.state, s.draft, s.inv_year, s.inv_seq], ["ready", null, YEAR, 1], "المسودة تُمحى بعد الإصدار");
});

test("الفاتورة الثانية: يُسأل عن العميل إن غاب، والرقم التالي 0002، وزر قديم بلا مسودة لا يصدر شيئاً", async () => {
  const P = "971500000101";
  await say(env, P, "2 علبة شاي بـ 15");
  assert.equal(lastText(P), T.buyer);
  await say(env, P, "محل الورد");
  await say(env, P, "العين");
  assert.match(lastText(P), /العميل: محل الورد، العين\n1\) علبة شاي: 2 × 15\.00 = 30\.00 \(ضريبة 5%\)/);
  await press(env, P, "fx_issue");
  assert.equal(lastTo(P, "document").document.filename, `${invoiceNo(YEAR, 2)}.pdf`);
  assert.equal(invoices(P).length, 2);
  const before = uploads.length;
  await press(env, P, "fx_issue");
  assert.equal(lastText(P), T.noDraft);
  assert.equal(uploads.length, before);
});

test("بند بلا سعر يُردّ مع اسمه، و«إلغاء» يمحو المسودة، و«خروج» يعيد الرسائل إلى صوّرها", async () => {
  const P = "971500000102";
  await onboard(P);
  await say(env, P, "بعت لشركة النور 3 كراتين ماء");
  assert.equal(lastText(P), T.noPrice(["كراتين ماء"]));
  await say(env, P, "بعت لمحل السعادة 4 أكياس رز بـ 30");
  await say(env, P, "إلغاء");
  assert.equal(lastText(P), T.cancelled);
  assert.deepEqual([seller(P).state, seller(P).draft], ["ready", null]);
  await say(env, P, "خروج");
  assert.equal(lastText(P), T.bye);
  await say(env, P, "السلام عليكم");
  assert.match(lastText(P), /أرسل صورة/, "بعد الخروج يرد مسار صوّرها");
  assert.equal(invoices(P).length, 0);
});

test("صورة من بائع في جلسة نشطة تذهب إلى مسار صوّرها (عيّنة)", async () => {
  const P = "971500000103";
  await onboard(P);
  await inbound(env, P, { type: "image", image: { id: "MEDIA9", mime_type: "image/jpeg" } });
  assert.equal(raw.prepare("SELECT COUNT(*) AS n FROM orders WHERE phone = ?").get(P).n, 1);
  assert.equal(seller(P).state, "ready");
});

test("تعذّر الإرسال: يبقى الرقم محجوزاً للمسودة نفسها ولا يُستهلك رقم آخر عند الإعادة", async () => {
  const P = "971500000104";
  await onboard(P);
  await say(env, P, "بعت لشركة الندى 10 كراتين ماء بـ12 درهم");
  await say(env, P, "أبوظبي");
  failUploads = 1;
  await press(env, P, "fx_issue");
  const no = invoiceNo(YEAR, 1);
  assert.equal(lastText(P), T.failed(no));
  assert.equal(lastTo(P, "interactive").interactive.body.text, T.confirm);
  assert.equal(JSON.parse(seller(P).draft).no, no);
  assert.equal(invoices(P).length, 0);
  await press(env, P, "fx_issue");
  assert.equal(lastTo(P, "document").document.filename, `${no}.pdf`);
  assert.deepEqual([seller(P).inv_seq, invoices(P).length], [1, 1]);
});

test("سنة جديدة: يبدأ العدّاد من 0001", async () => {
  const P = "971500000105";
  await onboard(P);
  raw.prepare("UPDATE fatoorati_sellers SET inv_year = ?, inv_seq = 57 WHERE phone = ?").run(YEAR - 1, P);
  await say(env, P, "بعت لشركة الندى 1 خدمة تركيب بـ500");
  await say(env, P, "دبي");
  await press(env, P, "fx_issue");
  assert.equal(lastTo(P, "document").document.filename, `${invoiceNo(YEAR, 1)}.pdf`);
  assert.deepEqual([seller(P).inv_year, seller(P).inv_seq], [YEAR, 1]);
});

test("فصل العنوان عن الرقم الضريبي للعميل", () => {
  assert.deepEqual(splitAddr("الشارقة، ١٠٠٩٨٧٦٥٤٣٠٠٠٠٣"), { addr: "الشارقة", trn: "100987654300003" });
  assert.deepEqual(splitAddr("دبي - القصيص"), { addr: "دبي - القصيص", trn: "" });
  assert.deepEqual(splitAddr("100987654300003"), { addr: "", trn: "100987654300003" });
});

test("التنسيق اليدوي للمبالغ والكميات يطابق toLocaleString('en-US')", () => {
  const vals = [0, 0.004, 0.005, 0.1 + 0.2, 1.005, 2.675, 3, 12.5, 89.3, 999.995, 1234.5, 1000000.125, 12345678.9, -0.001, -5, -1234.567, 0.0005, 7.1235];
  for (const v of vals) {
    assert.equal(money(v), v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }), `money(${v})`);
    assert.equal(qtyText(v), v.toLocaleString("en-US", { maximumFractionDigits: 3 }), `qtyText(${v})`);
  }
});

test("النشر من اللوحة يرفع كل وحدة يستوردها index.js (tools/dash-helpers.js)", () => {
  const helpers = fs.readFileSync(new URL("../../tools/dash-helpers.js", import.meta.url), "utf8");
  const list = JSON.parse(helpers.match(/for \(const f of (\["index\.js"[^\]]*\])\)/)[1]);
  const seen = new Set();
  const walk = (f) => {
    if (seen.has(f)) return;
    seen.add(f);
    const src = fs.readFileSync(new URL(`../src/${f}`, import.meta.url), "utf8");
    for (const m of src.matchAll(/^import[^;]*?from\s+"\.\/([\w.-]+)"/gm)) walk(m[1]);
  };
  walk("index.js");
  for (const f of seen) assert.ok(list.includes(f), `${f} غير مرفوع في __deployBot`);
});
