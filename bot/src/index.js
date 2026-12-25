// صوّرها — بوت واتساب على Cloudflare Workers
import { handleInbound, deliveryActions, paidActions, paymentLinkMessage, PACKAGES, prices, referralInviteText, referralCreditedText, offerFollowupActions, paymentReminderText } from "./flow.js";
import { instagramTick, REELS } from "./social.js";
import * as wa from "./wa.js";
import * as db from "./db.js";
import { createPaymentLink, isPaid } from "./payments.js";
import { putMedia, getMedia } from "./media.js";
import { handleWeb, isWebPhone, siteCors } from "./web.js";
import * as fatoorati from "./fatoorati-wa.js";

const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", ...headers } });
const unauthorized = () => json({ error: "unauthorized" }, 401);

// أرقام الاختبار الداخلية (971000000xxx): تُنتَج صورها دون تسليم عبر واتساب
const isTestPhone = (phone) => /^971000000\d{3}$/.test(String(phone || ""));

function agentAuthed(request, env) {
  const h = request.headers.get("Authorization") || "";
  return env.AGENT_TOKEN && h === `Bearer ${env.AGENT_TOKEN}`;
}

/* ------------------------------------------------------------------ */
/* تنفيذ أفعال آلة الحالات                                             */
/* ------------------------------------------------------------------ */

async function storeInbound(env, orderId, mediaId, index) {
  const { bytes, mime } = await wa.downloadMedia(env, mediaId);
  const ext = mime.includes("png") ? "png" : mime.includes("webp") ? "webp" : "jpg";
  const key = `orders/${orderId}/in/${index}.${ext}`;
  await putMedia(env, key, bytes, mime);
  return key;
}

async function aiReply(env, customer, text) {
  if (!env.ANTHROPIC_API_KEY) return null;
  const p = prices(env);
  const system = `أنت مساعد خدمة «${env.BRAND || "صوّرها"}»: خدمة آلية تنتج صور منتجات احترافية بالذكاء الاصطناعي لمتاجر الإمارات الصغيرة عبر واتساب. أجب بالعربية (أو بالإنجليزية إذا كتب العميل بها) في جملتين إلى ثلاث فقط. الأسعار بالدرهم: منتج واحد ${p.SINGLE}، إطلاق 5 منتجات ${p.LAUNCH}، اشتراك خفيف ${p.SUB_LITE}/شهر، اشتراك محتوى ${p.SUB_CONTENT}/شهر. التسليم: العيّنة المجانية 2–6 ساعات، الباقات 24 ساعة. الدفع مقدماً عبر رابط زينة. تعديل مجاني واحد. استرداد كامل إذا لم يُسلَّم خلال 48 ساعة. لا نغيّر شكل المنتج أو لونه أو النص عليه. لا تعد بشيء خارج هذه السياسات، ولا تدّعِ وجود موظف بشري، ولا تطلب بيانات شخصية. إذا كان السؤال خارج الخدمة فاعتذر باختصار ووجّه العميل لإرسال صورة منتجه.`;
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "Content-Type": "application/json" },
      body: JSON.stringify({ model: env.AI_MODEL || "claude-haiku-5-5", max_tokens: 300, system, messages: [{ role: "user", content: text.slice(0, 1000) }] }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return (data.content || []).map((c) => c.text || "").join("").trim() || null;
  } catch {
    return null;
  }
}

async function execute(env, customer, order, actions) {
  const to = customer.phone;
  let currentOrder = order;
  for (const a of actions) {
    switch (a.type) {
      case "set_lang":
        if (a.lang !== customer.lang) await db.updateCustomer(env.DB, to, { lang: a.lang });
        customer.lang = a.lang;
        break;
      case "text":
        await wa.sendText(env, to, a.body);
        await db.logMessage(env.DB, { phone: to, direction: "out", type: "text", body: a.body });
        break;
      case "buttons":
        await wa.sendButtons(env, to, a.body, a.buttons);
        break;
      case "list":
        await wa.sendList(env, to, a);
        break;
      case "image":
        await wa.sendImageFromR2(env, to, a.key, a.caption);
        break;
      case "create_sample_order": {
        const id = await db.insertOrder(env.DB, { phone: to, kind: "sample", status: "awaiting_category", max_inputs: 1, price: 0 });
        const key = await storeInbound(env, id, a.mediaId, 1);
        await db.updateOrder(env.DB, id, { inputs: JSON.stringify([key]) });
        await db.updateCustomer(env.DB, to, { active_order: id, samples_used: (customer.samples_used || 0) + 1 });
        currentOrder = await db.getOrder(env.DB, id);
        break;
      }
      case "set_category":
        await db.updateCustomer(env.DB, to, { category: a.category });
        if (currentOrder) await db.updateOrder(env.DB, currentOrder.id, { category: a.category });
        break;
      case "queue_order":
        await db.updateOrder(env.DB, a.orderId, { status: "queued", ...(a.category ? { category: a.category } : {}) });
        break;
      case "create_package_order": {
        const pkg = PACKAGES[a.code];
        const id = await db.insertOrder(env.DB, { phone: to, kind: "package", package_code: a.code, category: a.category, status: "awaiting_payment", max_inputs: pkg.maxInputs, price: a.price });
        const o = await db.getOrder(env.DB, id);
        let link = null;
        try {
          link = await createPaymentLink(env, o, customer);
        } catch (e) {
          await notifyOwner(env, `تعذّر إنشاء رابط دفع للطلب #${id}: ${e.message}`);
        }
        if (link) await db.updateOrder(env.DB, id, { payment_link: link.url, payment_id: link.id });
        await db.updateCustomer(env.DB, to, { active_order: id });
        const body = paymentLinkMessage({ order: { ...o, payment_link: link?.url }, customer, link: link?.url });
        await wa.sendText(env, to, body);
        await db.logMessage(env.DB, { phone: to, direction: "out", type: "text", body });
        if (!link) await notifyOwner(env, `طلب #${id} (${a.code}، ${a.price} درهم) من ${to} بلا رابط دفع. أرسل الرابط يدوياً ثم أكّد بالأمر: paid ${id}`);
        currentOrder = await db.getOrder(env.DB, id);
        break;
      }
      case "append_input": {
        const o = await db.getOrder(env.DB, a.orderId);
        const inputs = JSON.parse(o.inputs || "[]");
        const key = await storeInbound(env, o.id, a.mediaId, inputs.length + 1);
        inputs.push(key);
        await db.updateOrder(env.DB, o.id, { inputs: JSON.stringify(inputs) });
        currentOrder = await db.getOrder(env.DB, o.id);
        break;
      }
      case "queue_revision": {
        const o = await db.getOrder(env.DB, a.orderId);
        await db.updateOrder(env.DB, o.id, { status: "queued", revision_note: a.note, revisions_used: (o.revisions_used || 0) + 1 });
        break;
      }
      case "ai_or_fallback": {
        const reply = await aiReply(env, customer, a.text);
        if (reply) {
          await wa.sendText(env, to, reply);
          await db.logMessage(env.DB, { phone: to, direction: "out", type: "ai", body: reply });
        } else {
          await wa.sendText(env, to, a.fallback);
          await wa.sendButtons(env, to, a.menu.body, a.menu.buttons);
        }
        break;
      }
      case "set_referrer":
        await db.setReferrer(env.DB, to, a.code);
        break;
      case "referral_invite": {
        const code = await db.ensureRefCode(env.DB, to);
        if (!code) break;
        const body = referralInviteText(customer.lang || "ar", code, env);
        await wa.sendText(env, to, body);
        await db.logMessage(env.DB, { phone: to, direction: "out", type: "text", body });
        break;
      }
      default:
        break;
    }
  }
  return currentOrder;
}

async function notifyOwner(env, text) {
  if (!env.OWNER_PHONE) return;
  try {
    await wa.sendText(env, env.OWNER_PHONE, `🔔 ${text}`);
  } catch {}
}

/* ------------------------------------------------------------------ */
/* أوامر المالك                                                        */
/* ------------------------------------------------------------------ */

async function ownerCommand(env, text) {
  const s = text.trim();
  const [cmd, arg] = s.split(/\s+/);
  if (/^(تقرير|report)$/i.test(cmd)) {
    const r = await db.report(env.DB, Number(arg) || 7);
    return formatReport(r);
  }
  if (/^(status|حالة)$/i.test(cmd)) {
    const r = await db.report(env.DB, 1);
    return `الطابور: ${r.queue} · بانتظار الدفع: ${r.awaitingPayment} · فشل: ${r.failed}\nآخر إشارة من الجهاز: ${r.agentLastSeen || "لا شيء"}`;
  }
  if (/^paid$/i.test(cmd) && arg) {
    const o = await db.getOrder(env.DB, Number(arg));
    if (!o) return `لا يوجد طلب #${arg}`;
    await markPaid(env, o);
    return `تم تأكيد دفع الطلب #${arg} وإبلاغ العميل.`;
  }
  if (/^(احالات|إحالات|referrals)$/i.test(cmd)) {
    const r = await db.referralStats(env.DB);
    const top = r.top.map((x) => `${x.phone}: ${x.n}`).join("\n") || "لا توجد إحالات بعد";
    return `الإحالات المدفوعة: ${r.paidReferrals}\nأكثر المُحيلين:\n${top}`;
  }
  if (/^(انستغرام|instagram|ig)$/i.test(cmd)) {
    if (!env.IG_USER_ID || !env.IG_TOKEN) return "النشر الآلي على إنستغرام غير مفعّل بعد (ينقص IG_USER_ID وIG_TOKEN).";
    const last = await db.getMeta(env.DB, "ig_last_date");
    const next = Number((await db.getMeta(env.DB, "ig_next_index")) || 0) % REELS.length;
    const pending = await db.getMeta(env.DB, "ig_pending");
    return `إنستغرام: آخر نشر ${last || "لا شيء"} · التالي ${REELS[next].file}${pending ? " · قيد المعالجة" : ""}`;
  }
  if (/^(نشر|post)$/i.test(cmd)) {
    await db.setMeta(env.DB, "ig_force", "1");
    return "سيُنشر المقطع التالي على إنستغرام خلال 5 دقائق (إن كان النشر مفعّلاً).";
  }
  if (/^(pause|ايقاف|إيقاف)$/i.test(cmd)) {
    await db.setMeta(env.DB, "paused", "1");
    return "تم إيقاف استقبال الطلبات.";
  }
  if (/^(resume|تشغيل)$/i.test(cmd)) {
    await db.setMeta(env.DB, "paused", "0");
    return "عادت الخدمة للعمل.";
  }
  return "الأوامر: تقرير [أيام] · status · paid <رقم الطلب> · احالات · انستغرام · نشر · pause · resume";
}

function formatReport(r) {
  return [
    `📊 تقرير آخر ${r.days} أيام`,
    `عملاء جدد: ${r.newCustomers}`,
    `عيّنات مجانية: ${r.freeSamples}`,
    `طلبات مدفوعة: ${r.paidOrders} — الإيراد: ${r.revenueAed} درهم`,
    `طلبات سُلِّمت: ${r.delivered}`,
    `في الطابور الآن: ${r.queue} · بانتظار الدفع: ${r.awaitingPayment} · فشل: ${r.failed}`,
    `آخر إشارة من جهاز الإنتاج: ${r.agentLastSeen || "لا شيء"}`,
  ].join("\n");
}

async function markPaid(env, order) {
  if (order.status !== "awaiting_payment") return;
  if (isWebPhone(order.phone)) {
    // طلب من الموقع: صورة المنتج مرفوعة مسبقاً، فيدخل الطابور مباشرة وتظهر نتائجه في الصفحة الخاصة
    const inputs = JSON.parse(order.inputs || "[]");
    await db.updateOrder(env.DB, order.id, { status: inputs.length ? "queued" : "awaiting_photos" });
    return;
  }
  await db.updateOrder(env.DB, order.id, { status: "awaiting_photos" });
  const customer = await db.getCustomer(env.DB, order.phone);
  const { actions, state } = paidActions({ order, customer });
  await execute(env, customer, order, actions);
  await db.updateCustomer(env.DB, order.phone, { state, active_order: order.id });
  // الإحالة: أول شراء لعميل مُحال يمنح المُحيل عيّنة مجانية إضافية
  try {
    const referrer = await db.creditReferral(env.DB, order);
    if (referrer) {
      const r = await db.getCustomer(env.DB, referrer);
      try {
        await wa.sendText(env, referrer, referralCreditedText(r?.lang || "ar"));
      } catch {
        // خارج نافذة 24 ساعة في واتساب: يُطبَّق الرصيد تلقائياً عند أول صورة يرسلها
      }
    }
  } catch (e) {
    console.error("referral credit failed", e);
  }
}

/* ------------------------------------------------------------------ */
/* Webhook واتساب                                                       */
/* ------------------------------------------------------------------ */

async function handleWebhook(request, env, ctx) {
  const raw = await request.text();
  const ok = await wa.verifySignature(raw, request.headers.get("X-Hub-Signature-256"), env.WA_APP_SECRET);
  if (!ok) return new Response("bad signature", { status: 403 });
  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    return new Response("bad json", { status: 400 });
  }
  const messages = wa.parseWebhook(payload);
  // نرد 200 فوراً ونعالج في الخلفية حتى لا يعيد Meta الإرسال
  ctx.waitUntil(processMessages(env, messages));
  return new Response("ok");
}

async function processMessages(env, messages) {
  for (const m of messages) {
    try {
      const fresh = await db.logMessage(env.DB, { phone: m.from, direction: "in", type: m.type, body: m.text || m.buttonId || "", waId: m.waId });
      if (!fresh) continue; // رسالة مكررة
      if (m.waId) wa.markRead(env, m.waId);
      if (env.OWNER_PHONE && m.from === env.OWNER_PHONE && m.type === "text") {
        const reply = await ownerCommand(env, m.text);
        await wa.sendText(env, m.from, reply);
        continue;
      }
      // «فاتورتي» عبر واتساب (البند 136): خلف FATOORATI_WA="on"؛ بدونه لا استعلام ولا تغيير في مسار صوّرها
      if (fatoorati.enabled(env) && (await fatoorati.route(env, m))) continue;
      const customer = await db.ensureCustomer(env.DB, m.from, m.name);
      const order = await db.activeOrder(env.DB, customer);
      const paused = (await db.getMeta(env.DB, "paused")) === "1";
      const { actions, state } = handleInbound({ customer, order, msg: m, env, paused });
      await execute(env, customer, order, actions);
      await db.updateCustomer(env.DB, m.from, { state, last_seen: new Date().toISOString() });
    } catch (e) {
      console.error("message failed", m.from, e);
      await notifyOwner(env, `خطأ في معالجة رسالة من ${m.from}: ${String(e.message || e).slice(0, 200)}`);
    }
  }
}

/* ------------------------------------------------------------------ */
/* واجهة وكيل الإنتاج                                                   */
/* ------------------------------------------------------------------ */

async function handleAgent(request, env, url) {
  if (!agentAuthed(request, env)) return unauthorized();
  const path = url.pathname;

  if (path === "/api/heartbeat" && request.method === "POST") {
    await db.setMeta(env.DB, "agent_last_seen", new Date().toISOString());
    return json({ ok: true, paused: (await db.getMeta(env.DB, "paused")) === "1", agent_rev: env.AGENT_REV || null });
  }

  if (path === "/api/jobs/next" && request.method === "GET") {
    await db.setMeta(env.DB, "agent_last_seen", new Date().toISOString());
    const o = await db.claimNextJob(env.DB);
    if (!o) return json({ job: null });
    const customer = await db.getCustomer(env.DB, o.phone);
    const pkg = o.package_code ? PACKAGES[o.package_code] : null;
    return json({
      job: {
        id: o.id,
        kind: o.kind,
        package_code: o.package_code,
        category: o.category || customer?.category || "other",
        inputs: JSON.parse(o.inputs || "[]"),
        previous_outputs: JSON.parse(o.outputs || "[]"),
        outputs_per_product: o.kind === "sample" ? 3 : pkg ? pkg.outputsPerProduct : 5,
        revision_note: o.revision_note || null,
        lang: customer?.lang || "ar",
        attempt: o.attempts,
      },
    });
  }

  let m;
  if ((m = path.match(/^\/api\/media\/(.+)$/)) && request.method === "GET") {
    const obj = await getMedia(env, decodeURIComponent(m[1]));
    if (!obj) return json({ error: "not found" }, 404);
    return new Response(obj.body, { headers: { "Content-Type": obj.httpMetadata?.contentType || "application/octet-stream" } });
  }

  if ((m = path.match(/^\/api\/jobs\/(\d+)\/outputs\/([\w.-]+)$/)) && request.method === "PUT") {
    const id = Number(m[1]);
    const o = await db.getOrder(env.DB, id);
    if (!o) return json({ error: "no such order" }, 404);
    const key = `orders/${id}/out/${m[2]}`;
    await putMedia(env, key, await request.arrayBuffer(), request.headers.get("Content-Type") || "image/jpeg");
    return json({ ok: true, key });
  }

  if ((m = path.match(/^\/api\/jobs\/(\d+)\/complete$/)) && request.method === "POST") {
    const id = Number(m[1]);
    const body = await request.json().catch(() => ({}));
    const o = await db.getOrder(env.DB, id);
    if (!o) return json({ error: "no such order" }, 404);
    const outputs = Array.isArray(body.outputs) && body.outputs.length ? body.outputs : JSON.parse(o.outputs || "[]");
    if (!outputs.length) return json({ error: "no outputs" }, 400);
    await db.updateOrder(env.DB, id, { outputs: JSON.stringify(outputs), status: "done", error: null });
    if (isTestPhone(o.phone) || isWebPhone(o.phone)) {
      // طلب اختبار داخلي أو طلب من الموقع: لا تسليم عبر واتساب (طلب الموقع يظهر في صفحته الخاصة)
      await db.updateOrder(env.DB, id, { status: "delivered", delivered_at: new Date().toISOString() });
      return json({ ok: true, test: true });
    }
    const customer = await db.getCustomer(env.DB, o.phone);
    const order = await db.getOrder(env.DB, id);
    try {
      const { actions, state } = deliveryActions({ order, customer, env });
      await execute(env, customer, order, actions);
      await db.updateOrder(env.DB, id, { status: "delivered", delivered_at: new Date().toISOString() });
      await db.updateCustomer(env.DB, o.phone, { state, active_order: id });
    } catch (e) {
      await db.updateOrder(env.DB, id, { error: `delivery: ${String(e.message || e).slice(0, 300)}` });
      await notifyOwner(env, `فشل تسليم الطلب #${id}: ${String(e.message || e).slice(0, 200)}`);
      return json({ ok: false, error: "delivery failed" }, 500);
    }
    return json({ ok: true });
  }

  if ((m = path.match(/^\/api\/jobs\/(\d+)\/fail$/)) && request.method === "POST") {
    const id = Number(m[1]);
    const body = await request.json().catch(() => ({}));
    const o = await db.getOrder(env.DB, id);
    if (!o) return json({ error: "no such order" }, 404);
    const giveUp = (o.attempts || 0) >= 3;
    await db.updateOrder(env.DB, id, { status: giveUp ? "failed" : "queued", error: String(body.error || "unknown").slice(0, 500) });
    if (giveUp) await notifyOwner(env, `فشل الطلب #${id} ثلاث مرات: ${String(body.error || "").slice(0, 200)}`);
    return json({ ok: true, requeued: !giveUp });
  }

  if (path === "/api/report" && request.method === "GET") {
    return json(await db.report(env.DB, Number(url.searchParams.get("days")) || 7));
  }

  if (path === "/api/orders" && request.method === "GET") {
    const status = url.searchParams.get("status");
    const rows = status
      ? await env.DB.prepare("SELECT id, phone, kind, package_code, status, price, created_at, updated_at FROM orders WHERE status = ? ORDER BY id DESC LIMIT 100").bind(status).all()
      : await env.DB.prepare("SELECT id, phone, kind, package_code, status, price, created_at, updated_at FROM orders ORDER BY id DESC LIMIT 100").all();
    return json(rows.results);
  }

  return json({ error: "not found" }, 404);
}

/* ------------------------------------------------------------------ */
/* المهام الدورية                                                        */
/* ------------------------------------------------------------------ */

async function weeklyReport(env) {
  // تقرير أسبوعي للمالك: الأحد 08:00 بتوقيت الخليج (UTC+4)
  const gulf = new Date(Date.now() + 4 * 3600 * 1000);
  if (gulf.getUTCDay() !== 0 || gulf.getUTCHours() !== 8) return;
  const key = gulf.toISOString().slice(0, 10);
  if ((await db.getMeta(env.DB, "weekly_report_sent")) === key) return;
  await db.setMeta(env.DB, "weekly_report_sent", key);
  const r = await db.report(env.DB, 7);
  await notifyOwner(env, formatReport(r));
}

/**
 * متابعات آلية داخل نافذة 24 ساعة في واتساب (رسالة واحدة لكل حالة):
 * 1) من استلم العيّنة ولم يختر باقة بعد 18–23 ساعة من آخر رسالة منه.
 * 2) طلب ينتظر الدفع منذ 2–20 ساعة، والعميل تواصل خلال آخر 23 ساعة.
 */
async function followUps(env) {
  const offers = await env.DB.prepare(
    "SELECT * FROM customers WHERE state = 'offer' AND (julianday('now') - julianday(last_seen)) * 24 BETWEEN 18 AND 23 LIMIT 50"
  ).all();
  for (const c of offers.results || []) {
    if (isTestPhone(c.phone)) continue;
    const key = `followup_${c.phone}`;
    if (await db.getMeta(env.DB, key)) continue;
    await db.setMeta(env.DB, key, new Date().toISOString());
    try {
      const { actions } = offerFollowupActions({ customer: c, env });
      await execute(env, c, null, actions);
    } catch (e) {
      console.error("offer follow-up failed", c.phone, e);
    }
  }
  const pend = await env.DB.prepare(
    "SELECT o.*, c.lang AS lang FROM orders o JOIN customers c ON c.phone = o.phone WHERE o.status = 'awaiting_payment' AND o.payment_link IS NOT NULL AND (julianday('now') - julianday(o.created_at)) * 24 BETWEEN 2 AND 20 AND (julianday('now') - julianday(c.last_seen)) * 24 < 23 LIMIT 50"
  ).all();
  for (const o of pend.results || []) {
    if (isTestPhone(o.phone)) continue;
    const key = `payremind_${o.id}`;
    if (await db.getMeta(env.DB, key)) continue;
    await db.setMeta(env.DB, key, "1");
    try {
      const body = paymentReminderText(o.lang || "ar", o);
      await wa.sendText(env, o.phone, body);
      await db.logMessage(env.DB, { phone: o.phone, direction: "out", type: "text", body });
    } catch (e) {
      console.error("payment reminder failed", o.id, e);
    }
  }
}

async function cron(env) {
  // استعلام ملخّص واحد يحدد ما يلزم؛ التشغيل الخامل (لا طلبات ولا متابعات) لا يحتاج غيره.
  // السبب: حد CPU في خطة Workers المجانية 10 مللي ثانية بعد انتهاء Workers Paid في 2 ديسمبر 2026.
  let s;
  try {
    s = await db.cronSummary(env.DB);
  } catch (e) {
    console.error("cron summary failed", e);
    return;
  }
  // 0أ) المتابعات (العيّنة بلا شراء، والدفع المعلّق)
  if (s.offers > 0 || s.awaiting > 0) {
    try {
      await followUps(env);
    } catch (e) {
      console.error("follow-ups failed", e);
    }
  }
  // 0) التقرير الأسبوعي (لا استعلام خارج ساعته)
  try {
    await weeklyReport(env);
  } catch (e) {
    console.error("weekly report failed", e);
  }
  // 0ب) النشر الآلي على إنستغرام (يعمل فقط عند ضبط IG_USER_ID وIG_TOKEN)
  try {
    await instagramTick(env, { get: (k) => db.getMeta(env.DB, k), set: (k, v) => db.setMeta(env.DB, k, v) }, (m) => notifyOwner(env, m));
  } catch (e) {
    console.error("instagram tick failed", e);
  }
  // 1) المدفوعات المعلّقة (عبر واجهة زينة فقط)
  if (s.awaiting_api > 0) {
    const pending = await env.DB.prepare("SELECT * FROM orders WHERE status = 'awaiting_payment' AND payment_id IS NOT NULL ORDER BY id DESC LIMIT 50").all();
    for (const o of pending.results || []) {
      if (await isPaid(env, o.payment_id)) await markPaid(env, o);
    }
  }
  // 2) إلغاء طلبات لم تُدفع خلال 7 أيام
  if (s.stale > 0) {
    await env.DB.prepare("UPDATE orders SET status = 'cancelled', updated_at = datetime('now') WHERE status = 'awaiting_payment' AND created_at < datetime('now', '-7 days')").run();
  }
  // 3) طلبات علقت في المعالجة أكثر من 3 ساعات تعود للطابور
  if (s.stuck > 0) {
    await env.DB.prepare("UPDATE orders SET status = 'queued', updated_at = datetime('now') WHERE status = 'processing' AND updated_at < datetime('now', '-3 hours')").run();
  }
  // 4) تنبيه المالك إذا الجهاز متوقف والطابور ممتلئ (الكتابة عند تغيّر الحالة فقط)
  const last = s.agent_last_seen;
  const offline = !last || Date.now() - Date.parse(last) > 2 * 3600 * 1000;
  if (offline && s.queue > 0) {
    if (s.offline_alert_sent !== "1") {
      await notifyOwner(env, `جهاز الإنتاج متوقف منذ أكثر من ساعتين وفي الطابور ${s.queue} طلب. شغّل الجهاز وتطبيق الوكيل.`);
      await db.setMeta(env.DB, "offline_alert_sent", "1");
    }
  } else if (!offline && s.offline_alert_sent === "1") {
    await db.setMeta(env.DB, "offline_alert_sent", "0");
  }
}

/**
 * حالة الإنتاج للمراقبة من خارج الجهاز (مهمة سحابية تقرأ /health): الوكيل offline إن لم ينبض ساعة
 * (ينبض كل 20 ثانية خارج المهام)، وعدد الطلبات المنتظرة، ودقائق انتظار أقدمها منذ آخر تغيّر لحالته
 * (فيُكشف أيضاً طلب عالق والوكيل ينبض، كتوقف ComfyUI). حالة وأعداد فقط: بلا وقت ولا بيانات عملاء.
 */
async function productionStatus(env) {
  const r = await env.DB.prepare(
    `SELECT (SELECT value FROM meta WHERE key = 'agent_last_seen') AS last, COUNT(*) AS queue,
      CAST((julianday('now') - julianday(MIN(updated_at))) * 1440 AS INTEGER) AS wait
     FROM orders WHERE status IN ('queued','processing')`
  ).first();
  const online = !!r?.last && Date.now() - Date.parse(r.last) < 3600 * 1000;
  return { agent: online ? "online" : "offline", queue: r?.queue || 0, wait_min: r?.queue ? Math.max(0, r.wait || 0) : 0 };
}

/* ------------------------------------------------------------------ */
/* الموجّه                                                               */
/* ------------------------------------------------------------------ */

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/webhook") {
      if (request.method === "GET") {
        if (url.searchParams.get("hub.mode") === "subscribe" && url.searchParams.get("hub.verify_token") === env.WA_VERIFY_TOKEN) {
          return new Response(url.searchParams.get("hub.challenge") || "", { status: 200 });
        }
        return new Response("forbidden", { status: 403 });
      }
      if (request.method === "POST") return handleWebhook(request, env, ctx);
    }
    if (url.pathname.startsWith("/web/")) return handleWeb(request, env, url);
    if (url.pathname.startsWith("/api/")) return handleAgent(request, env, url);
    // CORS لأصول الموقع: صفحاته تقرأ /health فتُظهر تنبيهاً حين يكون وكيل الإنتاج offline (m0denaqvxev.2859430)
    if (url.pathname === "/health") return json({ ok: true, brand: env.BRAND, ...(await productionStatus(env)) }, 200, { "Cache-Control": "no-store", ...siteCors(request, env) });
    return new Response("Sawwerha bot", { status: 200 });
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(cron(env));
  },
};

export { execute, ownerCommand, markPaid };
