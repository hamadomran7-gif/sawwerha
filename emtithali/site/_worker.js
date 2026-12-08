// امتثالي (emtithali.com) — عامل Pages بالوضع المتقدم (advanced mode).
// أُعيدت كتابة دالة نموذج «اطلب عروض الأسعار» في 18 نوفمبر 2026 بموافقة حمد، لأن كود دالة Functions الأصلية
// غير متاح؛ والسلوك مطابق لما يرسله النموذج ويقرؤه (index.html: sendLead) ولشكل السجل المحفوظ في KV.
// _routes.json يجعل العامل يعمل على /api/* وحدها، وكل ما عداها أصول ثابتة.
// لا أسرار هنا: الربط LEADS (KV «dalil-leads») من إعدادات مشروع Pages.
// يُحفظ مع كل طلب metadata ‏{src, inv} للعدّ من قائمة المفاتيح دون قراءة القيم (فيها بيانات شخصية).
// طلب «أريد المدقق كواجهة API» من ‎/pint-ae-validator‎ (البند 84) يمر بـ‎/api/submit‎ نفسه بالحقل kind = "validator-api":
// إلزاميّه اسم الشركة والبريد والموافقة بدل الاسم والجوال، ولا يُحال إلى أي مزوّد.
// وعدّاد فحوص المدقق POST ‎/api/pint-check‎ في KV مستقل عن «dalil-leads» (الربط CHECKS)، انظر pintCheck أدناه.

const HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: HEADERS });

// بترتيب ما يرسله النموذج، ثم يُضاف received_at وsite كما في السجلات المحفوظة
// trn (رقم التسجيل الضريبي، اختياري) وref (رمز المسجّل في «فاتورتي» يربط تسجيله بعدّاد فواتيره) لنوع preorder-wa وحده
// (البندان 133 و134)، ويبقيان في القيمة لا في metadata.
const FIELDS = ["name", "company", "phone", "invoices_per_month", "current_system", "consent", "source", "sent_at", "email", "kind", "trn", "ref"];
const LIMITS = { name: 200, company: 200, phone: 40, invoices_per_month: 100, current_system: 100, consent: 200, source: 300, sent_at: 40, email: 200, kind: 40, trn: 40, ref: 40 };
const REQUIRED = ["name", "company", "phone"];
// أنواع الطلب غير طلب العروض، وإلزاميّ كلٍّ منها؛ ونوع غير معروف يُرفض.
// preorder-wa: التسجيل في «فاتورتي» من ‎/whatsapp-e-invoicing‎ (البندان 133 و134)، لا يُحال إلى أي مزوّد، والبريد والرقم الضريبي فيه اختياريان.
// partner-join وpartner-referral: نموذجا ‎/accountant-partners‎. في الانضمام company اسم المكتب وname المسؤول فيه؛
// وفي الإحالة email بريد المحاسب، وcompany شركة العميل، وname المسؤول فيها، وphone جواله أو بريده. وكلاهما يشترط بريداً صحيحاً.
const KINDS = {
  "validator-api": ["company", "email", "consent"], "preorder-wa": ["name", "company", "phone", "consent"],
  "partner-join": ["company", "name", "email", "phone", "consent"], "partner-referral": ["email", "company", "name", "phone", "consent"],
};
// حدّ خاص بنوع: phone في الإحالة قد يكون بريد العميل، فحدّه حدّ البريد لا 40 حتى لا يُقص.
const KIND_LIMITS = { "partner-referral": { phone: LIMITS.email } };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TRN = /^\d{15}$/;
const REF = /^[a-f0-9]{16,32}$/;
const MAX_BODY = 20000;

const pad = (n) => String(n).padStart(2, "0");
// مفتاح السجل: lead:YYYYMMDDHHMMSS-<8 hex> بتوقيت UTC، كالمفاتيح القائمة
const stamp = (d) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}`;
const rand8 = () => [...crypto.getRandomValues(new Uint8Array(4))].map((x) => x.toString(16).padStart(2, "0")).join("");

async function submit(request, env, url) {
  if (request.method !== "POST") return json({ success: false, message: "Use POST" }, 405);
  const text = await request.text();
  if (text.length > MAX_BODY) return json({ success: false, message: "Request too large" }, 413);
  let body;
  try { body = JSON.parse(text); } catch (e) { return json({ success: false, message: "Bad JSON" }, 400); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return json({ success: false, message: "Bad JSON" }, 400);
  const rec = {};
  const kindName = typeof body.kind === "string" ? body.kind.trim() : "";
  const lim = Object.prototype.hasOwnProperty.call(KIND_LIMITS, kindName) ? KIND_LIMITS[kindName] : {};
  for (const f of FIELDS) {
    const v = body[f];
    if (v === undefined || v === null || v === "") continue;
    if (typeof v !== "string") return json({ success: false, message: `Invalid field: ${f}` }, 400);
    const t = v.trim().slice(0, lim[f] || LIMITS[f]);
    if (t) rec[f] = t;
  }
  if (rec.kind && !Object.prototype.hasOwnProperty.call(KINDS, rec.kind)) return json({ success: false, message: "Invalid field: kind" }, 400);
  for (const f of rec.kind ? KINDS[rec.kind] : REQUIRED) if (!rec[f]) return json({ success: false, message: `Missing field: ${f}` }, 400);
  if (rec.kind && (KINDS[rec.kind].includes("email") || rec.email) && !EMAIL.test(rec.email)) return json({ success: false, message: "Invalid field: email" }, 400);
  if (rec.trn !== undefined && (rec.kind !== "preorder-wa" || !TRN.test(rec.trn))) return json({ success: false, message: "Invalid field: trn" }, 400);
  if (rec.ref !== undefined && (rec.kind !== "preorder-wa" || !REF.test(rec.ref))) return json({ success: false, message: "Invalid field: ref" }, 400);
  const now = new Date();
  rec.received_at = now.toISOString();
  rec.site = url.hostname;
  // فحص بلا كتابة: يتحقق ويرد بالنجاح دون حفظ (للتحقق بعد النشر)
  if (request.headers.get("x-dry-run") === "1") return json({ success: true, dry_run: true });
  if (!env.LEADS) return json({ success: false, message: "Storage unavailable" }, 503);
  const key = `lead:${stamp(now)}-${rand8()}`;
  const value = JSON.stringify(rec);
  // metadata للعدّ فقط، ولا يدخلها حقل شخصي أبداً. KV يرفض metadata أكبر من 1024 بايت بعد JSON.stringify،
  // وأسوأ محرف يصير 6 بايت (\u00XX)، فـ100 + 30 محرفاً تبقى دون الحد.
  const metadata = { src: (rec.source || "direct").slice(0, 100) };
  if (rec.invoices_per_month) metadata.inv = rec.invoices_per_month.slice(0, 30);
  // المفتاح نفسه في المحاولتين فلا يتكرر الطلب، ولا يضيع طلب بسبب metadata
  try { await env.LEADS.put(key, value, { metadata }); } catch (e) { await env.LEADS.put(key, value); }
  return json({ success: true });
}

// عدّاد فحوص مدقق PINT AE (البند 84): تُرسل الصفحة بعد كل فحص اكتمل POST ‎/api/pint-check‎ بجسم {"ok":<منطقي>,"n":<عدد المخالفات>} لا غير،
// فيُحفظ في KV ‏CHECKS (غير «dalil-leads») بمفتاح check:YYYYMMDDHHMMSS-xxxxxxxx بتوقيت UTC وقيمة فارغة وmetadata ‏{ok, n}.
// لا محتوى ملف ولا اسمه ولا TRN ولا عنوان IP. بلا ربط CHECKS يرد 204 دون حفظ، فالنشر قبل إنشاء الربط آمن.
// حدّ الكتابة لكل نسخة عامل يحمي حصة كتابة KV اليومية في الحساب، وهي مشتركة مع طلبات العروض.
const CHECK_MAX_BODY = 64;
const CHECK_MAX_N = 1000;
const CHECK_CAP = { hour: 30, day: 120 };
const checkUse = { hour: "", inHour: 0, day: "", inDay: 0 };
const noContent = () => new Response(null, { status: 204, headers: { "cache-control": "no-store" } });

function underCap(now) {
  const day = stamp(now).slice(0, 8), hour = stamp(now).slice(0, 10);
  if (checkUse.day !== day) { checkUse.day = day; checkUse.inDay = 0; }
  if (checkUse.hour !== hour) { checkUse.hour = hour; checkUse.inHour = 0; }
  if (checkUse.inHour >= CHECK_CAP.hour || checkUse.inDay >= CHECK_CAP.day) return false;
  checkUse.inHour++; checkUse.inDay++;
  return true;
}

async function pintCheck(request, env) {
  if (request.method !== "POST") return json({ success: false, message: "Use POST" }, 405);
  const text = await request.text();
  if (text.length > CHECK_MAX_BODY) return json({ success: false, message: "Request too large" }, 413);
  let body;
  try { body = JSON.parse(text); } catch (e) { return json({ success: false, message: "Bad JSON" }, 400); }
  const ok = body && typeof body === "object" && !Array.isArray(body) && Object.keys(body).sort().join(",") === "n,ok"
    && typeof body.ok === "boolean" && Number.isInteger(body.n) && body.n >= 0 && body.n <= CHECK_MAX_N && body.ok === (body.n === 0);
  if (!ok) return json({ success: false, message: "Bad event" }, 400);
  if (request.headers.get("x-dry-run") === "1" || !env.CHECKS) return noContent();
  const now = new Date();
  if (!underCap(now)) return noContent();
  // خطأ الكتابة (ومنه نفاد الحصة) لا يصل إلى الزائر: العدّاد قياس لا خدمة
  try { await env.CHECKS.put(`check:${stamp(now)}-${rand8()}`, "", { metadata: { ok: body.ok ? 1 : 0, n: body.n } }); } catch (e) { /* لا شيء */ }
  return noContent();
}

// عدّاد فواتير «فاتورتي» (البند 134): تُرسل ‎/fatoorati‎ بعد كل فاتورة نُزّلت POST ‎/api/fatoorati/use‎ بجسم {"t":"<رمز المسجّل>"} لا غير،
// فيُزاد عدّاد المفتاح use:<الرمز> في «dalil-leads» (القيمة العدد نصاً، وmetadata ‏{n}) لقياس شرط المجلس «10 مسجّلين يصدرون 3 فواتير فأكثر».
// لا يصل محتوى الفاتورة ولا اسم العميل ولا مبلغ. بلا ربط LEADS أو مع x-dry-run يرد 204 دون حفظ. حدّ الكتابة لكل نسخة عامل يحمي حصة كتابة KV المشتركة.
const USE_CAP = { hour: 60, day: 300 };
const useCount = { hour: "", inHour: 0, day: "", inDay: 0 };
function underUseCap(now) {
  const day = stamp(now).slice(0, 8), hour = stamp(now).slice(0, 10);
  if (useCount.day !== day) { useCount.day = day; useCount.inDay = 0; }
  if (useCount.hour !== hour) { useCount.hour = hour; useCount.inHour = 0; }
  if (useCount.inHour >= USE_CAP.hour || useCount.inDay >= USE_CAP.day) return false;
  useCount.inHour++; useCount.inDay++;
  return true;
}

async function fatooratiUse(request, env) {
  if (request.method !== "POST") return json({ success: false, message: "Use POST" }, 405);
  const text = await request.text();
  if (text.length > 100) return json({ success: false, message: "Request too large" }, 413);
  let body;
  try { body = JSON.parse(text); } catch (e) { return json({ success: false, message: "Bad JSON" }, 400); }
  const ok = body && typeof body === "object" && !Array.isArray(body) && Object.keys(body).join(",") === "t" && typeof body.t === "string" && REF.test(body.t);
  if (!ok) return json({ success: false, message: "Bad event" }, 400);
  if (request.headers.get("x-dry-run") === "1" || !env.LEADS) return noContent();
  if (!underUseCap(new Date())) return noContent();
  const key = `use:${body.t}`;
  try {
    const cur = await env.LEADS.getWithMetadata(key);
    const n = (cur && cur.metadata && Number.isInteger(cur.metadata.n) ? cur.metadata.n : 0) + 1;
    await env.LEADS.put(key, String(n), { metadata: { n } });
  } catch (e) { /* العدّاد قياس لا خدمة */ }
  return noContent();
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/submit") return submit(request, env, url);
    if (url.pathname === "/api/pint-check") return pintCheck(request, env);
    if (url.pathname === "/api/fatoorati/use") return fatooratiUse(request, env);
    return env.ASSETS.fetch(request);
  },
};
