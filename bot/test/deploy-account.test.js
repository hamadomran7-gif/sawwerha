// حارس الحساب في tools/dash-helpers.js (18/12/2026): اللوحة فُتحت على حساب امتثالي، و__A يُؤخذ من رابطها،
// فأنشأ __deployStatic سكربت mustahaqati جديداً هناك. الحارس ينشر في الحساب الذي يربط نطاق السكربت به، أو يرفض.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const src = fs.readFileSync(new URL("../../tools/dash-helpers.js", import.meta.url), "utf8");
const MAIN = [["mustahaqati.org", "mustahaqati"], ["sawwerha.app", "sawwerha-site"], ["api.sawwerha.app", "sawwerha-bot"]];

function load(A, binds, scripts = {}) {
  const ctx = { location: { pathname: `/${A}/home` }, TextEncoder };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  ctx.calls = [];
  ctx.__cf = async (p) => {
    ctx.calls.push(p);
    let m;
    if (p.startsWith("/accounts?")) return { success: true, result: [{ id: "E" }, { id: "M" }] };
    if ((m = p.match(/^\/accounts\/(\w+)\/workers\/domains\?hostname=([^&]+)&service=(.+)$/)))
      return { success: true, result: (binds[m[1]] || []).filter(([h, s]) => h === m[2] && s === m[3]).map(([hostname, service]) => ({ hostname, service })) };
    if ((m = p.match(/^\/accounts\/(\w+)\/workers\/scripts\/([\w-]+)\/settings$/))) return { success: (scripts[m[1]] || []).includes(m[2]) };
    if (/assets-upload-session/.test(p)) return { success: false, errors: ["stop"] };
    throw new Error("unexpected " + p);
  };
  return ctx;
}

test("حارس الحساب: لوحة على حساب امتثالي فيه سكربت mustahaqati شارد ← النشر في حساب النطاق", async () => {
  const ctx = load("E", { M: MAIN }, { E: ["mustahaqati"] });
  ctx.__hash = async () => "h";
  const r = await ctx.__deploySite("mustahaqati", [{ path: "/a", blob: { size: 1 } }], {});
  assert.equal(ctx.__A, "M");
  assert.ok(ctx.calls.some((p) => p.startsWith("/accounts/M/workers/scripts/mustahaqati/assets-upload-session")));
  assert.ok(!ctx.calls.some((p) => p.startsWith("/accounts/E/workers/scripts/mustahaqati/assets")));
  assert.equal(r.step, "session");
});

test("حارس الحساب: الحساب الصحيح بطلب واحد، والرفض بلا حساب واحد يربط النطاق", async () => {
  const ok = load("M", { M: MAIN });
  assert.equal(await ok.__deployAccount("sawwerha-bot"), "M");
  assert.equal(ok.calls.length, 1);
  await assert.rejects(() => load("E", {}).__deployAccount("mustahaqati"), /في 0 من/);
  await assert.rejects(() => load("X", { E: MAIN, M: MAIN }).__deployAccount("sawwerha-site"), /في 2 من/);
});

test("حارس الحساب: سكربت بلا نطاق معروف لا يُنشأ إلا بـ __createScript", async () => {
  const ctx = load("M", { M: MAIN }, { M: [] });
  await assert.rejects(() => ctx.__deployAccount("wasit"), /غير موجود/);
  ctx.__createScript = "wasit";
  assert.equal(await ctx.__deployAccount("wasit"), "M");
});
