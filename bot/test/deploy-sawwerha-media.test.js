// وسائط صوّرها في __deploySawwerha (tools/dash-helpers.js، 18/12/2026): الوسائط ليست في المستودع فتُجلب من الموقع الحي،
// وأول نشر من تبويب جديد توقف لأن وسيطين ردّا «Failed to fetch» ثم نجحا فوراً. ثلاث محاولات لكل وسيط،
// وما يفشل في الثلاث يوقف النشر قبل أي رفع حتى لا تُحذف الوسائط من الموقع.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const src = fs.readFileSync(new URL("../../tools/dash-helpers.js", import.meta.url), "utf8");

function load(failures) {
  const ctx = { location: { pathname: "/M/home" }, TextEncoder, Blob, setTimeout: (f) => setTimeout(f, 0) };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  ctx.calls = [];
  ctx.mediaCalls = {};
  const ok = (body) => ({ ok: true, status: 200, blob: async () => new Blob([body]), json: async () => body, text: async () => String(body) });
  ctx.fetch = async (url) => {
    if (url.startsWith("https://api.github.com/")) return ok({ tree: [{ type: "blob", path: "web/index.html" }] });
    if (url.endsWith("/_headers")) return { ok: false, status: 404 };
    if (url.startsWith("https://raw.githubusercontent.com/")) return ok("<html></html>");
    const p = url.replace("https://sawwerha.app", "");
    ctx.mediaCalls[p] = (ctx.mediaCalls[p] || 0) + 1;
    if (ctx.mediaCalls[p] <= (failures[p] || 0)) throw new TypeError("Failed to fetch");
    return ok("media");
  };
  ctx.__cf = async (p) => {
    ctx.calls.push(p);
    if (/workers\/domains\?hostname=sawwerha\.app&service=sawwerha-site$/.test(p)) return { success: true, result: [{ hostname: "sawwerha.app", service: "sawwerha-site" }] };
    if (/assets-upload-session/.test(p)) return { success: false, errors: ["stop"] };
    throw new Error("unexpected " + p);
  };
  ctx.__hash = async () => "h";
  return ctx;
}

test("وسائط صوّرها: فشل عابر في وسيطين يُعاد فيكتمل النشر بالوسائط الـ14", async () => {
  const ctx = load({ "/samples/before.jpg": 1, "/samples/scene-1.jpg": 2 });
  const r = await ctx.__deploySawwerha("abc1234");
  assert.equal(r.media, 14);
  assert.equal(r.repoFiles, 1);
  assert.equal(ctx.mediaCalls["/samples/before.jpg"], 2);
  assert.equal(ctx.mediaCalls["/samples/scene-1.jpg"], 3);
  assert.ok(ctx.calls.some((p) => p.includes("/workers/scripts/sawwerha-site/assets-upload-session")));
  assert.equal(r.res.step, "session");
});

test("وسائط صوّرها: وسيط يفشل ثلاث مرات يوقف النشر قبل أي رفع", async () => {
  const ctx = load({ "/ads/reel-a-outcome.mp4": 3 });
  const r = await ctx.__deploySawwerha("abc1234");
  assert.equal(r.step, "media");
  assert.deepEqual([...r.missing], ["/ads/reel-a-outcome.mp4 Failed to fetch"]);
  assert.equal(ctx.mediaCalls["/ads/reel-a-outcome.mp4"], 3);
  assert.ok(!ctx.calls.some((p) => /assets-upload-session/.test(p)));
});
