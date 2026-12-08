// فحص صفحة مكاتب المحاسبة ‎/accountant-partners‎ ونموذجيها: العنوان والرابط الأساسي، وكل نموذج يرسل نوعه (partner-join
// وpartner-referral) وحقوله الإلزامية إلى ‎/api/submit‎ فيقبله العامل ويحفظه بالنوع، ولا صياغة عمولة أو نسبة أو حصة بالدرهم
// ولا اسم مزوّد، وأسئلة JSON-LD هي الأسئلة الظاهرة بنصها، والصفحة في الخريطة ومربوطة من الرئيسية و‎/fatoorati‎.
// التشغيل: cd emtithali && npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";
import worker from "../site/_worker.js";

const SITE = process.env.SITE_DIR || new URL("../site/", import.meta.url).pathname;
const read = (f) => readFileSync(join(SITE, f), "utf8");
const page = read("accountant-partners.html");
const TERMS = "Partner terms are shared in writing when you join.";
const decode = (s) => s.replace(/&nbsp;/g, " ").replace(/&quot;/g, "\"").replace(/&#0?39;|&#x27;/g, "'")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const script = page.match(/<script>([\s\S]*?)<\/script>/)[1];
// ما يقرؤه الزائر ومحركات البحث: النص وقيم السمات وJSON-LD، بلا عناوين الروابط
// سطر الإفصاح عن عمولة المزوّد للموقع مطلوب، ويُستثنى من حظر ألفاظ العمولة؛ والحظر لما سواه (لا وعد للمكتب بحصة)
const DISCLOSURE = /<p class="note" id="fee-disclosure">Disclosure: some providers may pay Emtithali a commission when a client we introduce signs with them\. The client pays Emtithali nothing\.<\/p>/;
const DISCLOSURE_AR = /<span id="fee-disclosure-ar">وللإفصاح: قد يدفع لنا بعض المزوّدين عمولة حين يتعاقد معهم عميل عرّفناه بهم، ولا يدفع العميل لامتثالي شيئاً\.<\/span>/;
const noHref = page.replace(DISCLOSURE, " ").replace(DISCLOSURE_AR, " ").replace(/\shref="[^"]*"/g, "");
const readable = decode(noHref.replace(/<script>[\s\S]*?<\/script>/g, " ").replace(/\s(?:content|alt|title|aria-label|placeholder)="([^"]*)"/g, "> $1 <").replace(/<[^>]+>/g, " "));

test("العنوان والرابط الأساسي ولغة الصفحة، وجملة شروط الشراكة، والملخص العربي", () => {
  assert.match(page, /^<!DOCTYPE html>\n<html lang="en" dir="ltr">/);
  assert.ok(page.includes("<title>E-invoicing partners for UAE accounting firms | Emtithali</title>"));
  assert.equal((page.match(/<link rel="canonical" href="([^"]+)">/g) || []).length, 1);
  assert.ok(page.includes('<link rel="canonical" href="https://emtithali.com/accountant-partners">'));
  assert.ok(page.includes('<meta property="og:url" content="https://emtithali.com/accountant-partners">'));
  assert.ok(page.includes(TERMS));
  assert.match(page, /<p class="note">Last reviewed: [^<]+<\/p>/);
  const ar = page.match(/<section id="ar" lang="ar" dir="rtl"[^>]*>([\s\S]*?)<\/section>/);
  assert.ok(ar && /[؀-ۿ]/.test(ar[1]) && ar[1].includes("شروط الشراكة"), "ملخص عربي");
  assert.equal(/<script[^>]*\ssrc=/.test(page), false, "لا سكربت خارجي");
  assert.equal(/https?:/.test(script), false, "لا طلب إلى نطاق آخر");
});

test("سطر الإفصاح عن عمولة المزوّد موجود مرة واحدة بالإنجليزية والعربية", () => {
  assert.equal(page.split('id="fee-disclosure"').length, 2);
  assert.match(page, DISCLOSURE);
  assert.match(page, DISCLOSURE_AR);
});

test("لا عمولة ولا نسبة ولا حصة بالدرهم ولا وعد بدفع، ولا اسم مزوّد معتمد", () => {
  const BANNED = [
    /commission/i, /per ?cent/i, /\b(?:fee|revenue|profit|income)[- ]?shar/i, /\bshare of\b/i, /\breferral (?:fee|bonus|reward|payment)/i,
    /finder[’']?s fee/i, /kickback/i, /\bpay ?outs?\b/i, /\bearn/i, /\brewards?\b/i, /\bbonus/i, /\bincentive/i, /\brebate/i, /\bwe (?:will )?pay\b/i,
    /عمولة|نسبة|حصة|مكافأة|أرباح/,
  ];
  for (const re of BANNED) assert.equal(re.test(noHref), false, String(re));
  assert.equal(/[%٪]/.test(readable), false, "رمز النسبة المئوية");
  const AED_SHARE = /(?:AED|درهم)[^.]{0,60}?\b(?:per|for each|every|each)\b[^.]{0,20}?\b(?:referrals?|referred|clients?|introductions?|leads?|partners?|sign-?ups?|deals?|contracts?)\b/i;
  assert.equal(AED_SHARE.test(readable), false, "مبلغ بالدرهم لكل إحالة أو عميل");
  // الغرامات بالدرهم مسموحة، وهي كما في ‎/penalties‎
  assert.ok(readable.includes("AED 5,000 when the deadline passes, then AED 5,000 for each month or part of a month"));
  // لا اسم مزوّد: الاسم القانوني أو التجاري من صفحات الدليل، أو كلمته الأولى المميزة، ولا رابط إلى صفحة مزوّد
  const STOP = new Set(["Platform", "Cloud", "Focus", "Global", "Infinite", "Information", "Data", "Skill", "Unified", "Victorian", "Young", "Resilience", "ELITE", "PACT", "MARS"]);
  const names = readdirSync(join(SITE, "providers")).filter((n) => n.endsWith(".html")).flatMap((n) => {
    const t = read(join("providers", n)).match(/<title>([^<]+): مزوّد فوترة إلكترونية معتمد في الإمارات/);
    if (!t) return [];
    const full = decode(t[1]), brand = full.match(/\(([^)]+)\)\s*$/), first = full.split(/[\s(]/)[0].replace(/[^\w-]+$/, "");
    return [full, ...(brand ? [brand[1]] : []), ...(first.length >= 4 && !STOP.has(first) ? [first] : [])];
  });
  assert.ok(names.length > 120, `أسماء المزوّدين ${names.length}`);
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  for (const n of names) assert.equal(new RegExp(`(?<![\\w-])${esc(n)}(?![\\w-])`, "i").test(readable), false, `اسم مزوّد: ${n}`);
  assert.equal(page.includes('href="/providers/'), false);
});

test("أسئلة JSON-LD هي الأسئلة الظاهرة بنصها وترتيبها", () => {
  const ld = JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(ld["@context"], "https://schema.org");
  assert.equal(ld["@type"], "FAQPage");
  const faq = page.match(/<section aria-labelledby="s-faq">([\s\S]*?)<\/section>/)[1];
  const shown = [...faq.matchAll(/<h3>([^<]*)<\/h3>\s*<p>([^<]*)<\/p>/g)].map((m) => [decode(m[1]), decode(m[2])]);
  assert.equal(shown.length, 3);
  assert.equal((faq.match(/<h3>/g) || []).length, 3, "كل سؤال ظاهر بجوابه نصاً بلا وسوم");
  assert.ok(ld.mainEntity.every((q) => q["@type"] === "Question" && q.acceptedAnswer["@type"] === "Answer"));
  assert.deepEqual(ld.mainEntity.map((q) => [q.name, q.acceptedAnswer.text]), shown);
  assert.ok(shown.some(([, a]) => a === TERMS));
});

// DOM مصغّر يكفي شيفرة النموذجين: عنصر لكل id في الصفحة، وخيارات كل select من HTML، وfetch يسجّل الطلب
function load(search = "") {
  const els = new Map(), state = { focused: null, calls: [] };
  for (const m of page.matchAll(/<(\w+)\b([^>]*)>/g)) {
    const id = /\sid="([^"]+)"/.exec(m[2]);
    if (!id) continue;
    const el = {
      tag: m[1], id: id[1], value: "", checked: false, textContent: "", disabled: false, hidden: /\shidden(?:\s|$)/.test(m[2]), attrs: {}, on: {},
      addEventListener(t, f) { this.on[t] = f; }, setAttribute(k, v) { this.attrs[k] = v; }, removeAttribute(k) { delete this.attrs[k]; },
      focus() { state.focused = this.id; },
    };
    if (el.tag === "select") {
      const opts = page.slice(m.index).match(/^<select\b[^>]*>([\s\S]*?)<\/select>/)[1];
      el.options = [...opts.matchAll(/<option value="([^"]*)">([^<]*)<\/option>/g)].map((o) => ({ value: o[1], text: decode(o[2]) }));
      el.selectedIndex = 0;
      Object.defineProperty(el, "value", {
        get() { return this.options[this.selectedIndex].value; },
        set(v) { this.selectedIndex = this.options.findIndex((o) => o.value === v); },
      });
    }
    els.set(el.id, el);
  }
  vm.runInNewContext(script, {
    window: { location: { search } },
    document: { getElementById: (x) => els.get(x) || null },
    fetch: (url, opts) => { state.calls.push([url, opts]); return Promise.resolve({ ok: true, json: () => Promise.resolve({ success: true }) }); },
  });
  const fill = (vals) => { for (const [k, v] of Object.entries(vals)) { const el = els.get(k); if (typeof v === "boolean") el.checked = v; else el.value = v; } };
  const submit = async (p) => { els.get(`${p}-form`).on.submit({ preventDefault() {} }); await new Promise((r) => setImmediate(r)); };
  return { els, state, fill, submit };
}

const kv = () => { const m = new Map(); return { m, put: async (k, v) => { m.set(k, v); } }; };
const assets = { fetch: async () => new Response("asset") };
const label = (id) => decode(page.match(new RegExp(`<label for="${id}">([^<]*)</label>`))[1]);

const FORMS = {
  "partner-join": {
    p: "pj", required: ["company", "name", "email", "phone", "consent"],
    vals: { "pj-company": "Test Accounting LLC", "pj-name": "Test Person", "pj-email": "partner@example.com", "pj-phone": "+971 50 000 0000", "pj-consent": true },
  },
  "partner-referral": {
    p: "pr", required: ["email", "company", "name", "phone", "consent"],
    vals: { "pr-email": "accountant@example.com", "pr-company": "Client Trading LLC", "pr-name": "Client Person", "pr-phone": "client.accounts@example.com",
      "pr-volume": "10-50", "pr-system": "accounting", "pr-consent": true },
  },
};

for (const [kind, f] of Object.entries(FORMS)) {
  test(`نموذج ${kind}: يرسل نوعه وحقوله والموافقة بنص مربعها والمصدر، فيحفظه العامل بالنوع`, async () => {
    assert.ok(script.includes(`kind: "${kind}"`));
    const { els, state, fill, submit } = load("?utm_source=linkedin");
    fill(f.vals);
    await submit(f.p);
    assert.equal(state.calls.length, 1);
    const [url, opts] = state.calls[0];
    assert.equal(url, "/api/submit");
    assert.equal(opts.method, "POST");
    assert.equal(opts.headers["Content-Type"], "application/json");
    const body = JSON.parse(opts.body);
    assert.equal(body.kind, kind);
    assert.equal(body.source, "?src=accountant-partners&utm_source=linkedin");
    assert.match(body.sent_at, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    assert.equal(body.consent, label(`${f.p}-consent`));
    for (const k of f.required) assert.ok(typeof body[k] === "string" && body[k], `${kind}: ${k}`);
    assert.equal(body.email, f.vals[`${f.p}-email`]);
    if (kind === "partner-referral") {
      assert.equal(body.consent, "The client agreed that Emtithali may contact them about an e-invoicing provider.");
      assert.deepEqual([body.phone, body.invoices_per_month, body.current_system], ["client.accounts@example.com", "10 to 50", "Accounting software"]);
    }
    assert.equal(els.get(`${f.p}-form`).hidden, true);
    assert.equal(els.get(`${f.p}-done`).hidden, false);
    // الجسم نفسه عبر العامل الحقيقي
    const store = kv();
    const r = await worker.fetch(new Request("https://emtithali.com/api/submit", { method: "POST", headers: { "content-type": "application/json" }, body: opts.body }), { LEADS: store, ASSETS: assets });
    assert.equal(r.status, 200);
    const rec = JSON.parse([...store.m.values()][0]);
    assert.equal(rec.kind, kind);
    for (const k of f.required) assert.equal(rec[k], body[k]);
  });

  test(`نموذج ${kind}: الحقول الفارغة والبريد المعطوب تُرفض في الصفحة بلا إرسال، والحقل المخفي يمنع الإرسال`, async () => {
    const a = load();
    await a.submit(f.p);
    assert.equal(a.state.calls.length, 0);
    for (const k of f.required) assert.ok(a.els.get(`err-${f.p}-${k}`).textContent, `رسالة ${k}`);
    assert.equal(a.state.focused, `${f.p}-${f.required[0]}`);
    const b = load();
    b.fill({ ...f.vals, [`${f.p}-email`]: "not-an-email" });
    await b.submit(f.p);
    assert.equal(b.state.calls.length, 0);
    assert.equal(b.state.focused, `${f.p}-email`);
    const c = load();
    c.fill({ ...f.vals, [`${f.p}-website`]: "bot" });
    await c.submit(f.p);
    assert.equal(c.state.calls.length, 0);
    assert.equal(c.els.get(`${f.p}-done`).hidden, false);
  });
}

test("الصفحة في الخريطة، ومربوطة من سطر الإنجليزية في تذييل الرئيسية ومن ‎/fatoorati‎، والخصوصية تذكر نموذجيها", () => {
  const sm = read("sitemap.xml");
  assert.equal(sm.split("<loc>https://emtithali.com/accountant-partners</loc>").length - 1, 1);
  assert.match(sm, /<url><loc>https:\/\/emtithali\.com\/accountant-partners<\/loc><lastmod>\d{4}-\d{2}-\d{2}<\/lastmod><\/url>/);
  const idx = read("index.html");
  const en = idx.match(/<p class="note">بالإنجليزية \(<span lang="en">In English<\/span>\):[^\n]*<\/p>/);
  assert.ok(en, "سطر الإنجليزية في تذييل الرئيسية");
  assert.ok(en[0].includes('<a href="/accountant-partners" hreflang="en" lang="en">'));
  assert.ok(/<p class="note" id="privacy-partners">[^\n]*href="\/accountant-partners"/.test(idx), "فقرة الخصوصية");
  assert.ok(read("fatoorati.html").includes('<a href="/accountant-partners" hreflang="en"><b>'));
});
