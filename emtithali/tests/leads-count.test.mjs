// عدّاد الطلبات __leads في tools/dash-helpers.js: يستبعد اختبارات وكلائنا من محتواها، ولا يُخرج اسماً ولا رقماً، ويُظهر ما لم يُقرأ.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const code = readFileSync(new URL("../../tools/dash-helpers.js", import.meta.url), "utf8");
const at = "2026-12-25T10:00:00.000Z";
const KV = {
  "lead:1": { name: "اختبار داخلي", company: "اختبار الإطلاق على النطاق", source: "launch-check", received_at: at },
  "lead:2": { name: "اختبار وكيل البناء", company: "طلب تجريبي", source: "staging ?src=build-agent-test", received_at: at },
  "lead:3": { name: "TEST", company: "TEST (Claude live check)", source: "?src=whatsapp-e-invoicing&utm_source=claude-test", kind: "preorder-wa", ref: "aaaa1111bbbb2222", received_at: at },
  "lead:4": { name: "سالم", company: "مختبر اختبار المواد", phone: "0501112223", source: "staging ?src=provider-zoho", received_at: at },
  "lead:5": { name: "Testa Marin", company: "Contest Trading LLC", phone: "0504445556", source: "staging ?utm_campaign=ab-test", received_at: at },
  "lead:6": { name: "منى", company: "شركة", source: "?src=accountant-partners", kind: "partner-join", received_at: at },
  "lead:7": null,
  "use:aaaa1111bbbb2222": 3,
  "use:cccc3333dddd4444": 5,
};
const load = () => {
  const w = { location: { pathname: "/acc1/home" }, console };
  w.window = w;
  w.fetch = async (url) => {
    const u = decodeURIComponent(String(url));
    let body = { success: true, result: [] };
    if (u.endsWith("/namespaces?per_page=100")) body.result = [{ id: "ns1", title: "dalil-leads" }];
    else if (u.includes("/keys?")) body.result = Object.keys(KV).map((name) => ({ name }));
    else if (u.includes("/values/")) { const v = KV[u.split("/values/")[1]]; return { status: v ? 200 : 404, text: async () => (v ? JSON.stringify(v) : "not found") }; }
    return { status: 200, text: async () => JSON.stringify(body) };
  };
  vm.runInNewContext(code, w);
  w.__pagesAccount = async () => "acc1";
  return w;
};

test("يعدّ الحقيقي وحده، ولو كان في اسم الشركة أو الحملة كلمة «اختبار» أو test", async () => {
  const r = JSON.parse(JSON.stringify(await load().__leads()));
  assert.deepEqual(r, { real: 3, byKind: { quote: 2, "partner-join": 1 }, realKeys: ["lead:4", "lead:5", "lead:6"], uses: 1, tests: 3, unread: ["lead:7"] });
});

test("لا بيانات شخصية في الناتج", async () => {
  const s = JSON.stringify(await load().__leads());
  for (const x of ["سالم", "0501112223", "Testa", "منى", "مختبر"]) assert.equal(s.includes(x), false, x);
});
