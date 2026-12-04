/* «فاتورتي» عبر واتساب (البند 136، الجزء 2): ربط المحادثة بمحرّك الجزء 1 خلف المتغير FATOORATI_WA="on".
   بلا المتغير لا استعلام ولا تغيير في البوت المنشور، ويُفعَّل بعد الشرط 1 وتوثيق رقم الأعمال (التفعيل في docs/03).
   تبدأ بكلمة «فاتورتي»: بيانات المنشأة مرة واحدة (الاسم والعنوان والرقم الضريبي)، ثم يكتب البائع البيع بكلامه فيحلّله
   محلّل موقع امتثالي (fatoorati-core.js)، ويُسأل عن العميل وعنوانه إن نقصا، وتُعرض المسودة بزرّي «إصدار» و«إلغاء»،
   ثم يُحجز رقم تسلسلي من D1 ‏(INV-<السنة>-0001 لكل سنة) وتُرسل الفاتورة PDF مستنداً في المحادثة.
   في D1 (migrations/003_fatoorati.sql): بيانات المنشأة والحالة والمسودة والعدّاد، وسجل الفواتير بأرقامها ومبالغها وحدها؛
   والمسودة (العميل والبنود) تُمحى عند الإصدار أو الإلغاء. الصور والأزرار الأخرى تبقى لمسار صوّرها. */
import { parse, digits, calc, missing } from "./fatoorati-core.js";
import { invoicePdf, money, qtyText } from "./invoice-pdf.js";
import * as wa from "./wa.js";
import { logMessage } from "./db.js";

export const enabled = (env) => String(env.FATOORATI_WA || "").trim().toLowerCase() === "on";

const TRIGGER = /^(?:فاتورتي|فاتورتى|fatoorati)[.!]?$/i;
const EXIT = /^(?:خروج|اخرج|إنهاء|انهاء|exit|stop)$/i;
const CANCEL = /^(?:إلغاء|الغاء|cancel)$/i;
const EDIT = /^(?:تعديل المنشأة|تعديل المنشاة|بيانات المنشأة|بيانات المنشاة)$/i;
const ACTIVE = new Set(["name", "addr", "trn", "ready", "buyer", "baddr", "confirm"]);
const BUTTONS = [{ id: "fx_issue", title: "إصدار الفاتورة" }, { id: "fx_cancel", title: "إلغاء" }];
const MAX_LINES = 20;

const clean = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
/** تاريخ اليوم في الإمارات (UTC+4) بصيغة YYYY-MM-DD. */
export const gulfToday = (now = Date.now()) => new Date(now + 4 * 3600 * 1000).toISOString().slice(0, 10);
export const invoiceNo = (year, seq) => `INV-${year}-${String(seq).padStart(4, "0")}`;

export const T = {
  name: "أهلاً بك في «فاتورتي» من امتثالي (تجريبي): تكتب البيع برسالة فتصلك فاتورة ضريبية PDF بضريبة القيمة المضافة.\nالملف فاتورة PDF، وليس فاتورة إلكترونية عبر مزوّد معتمد.\nما اسم منشأتك كما يظهر في الفاتورة؟",
  addr: "عنوان المنشأة؟ (المدينة والمنطقة تكفي)",
  trn: "رقم تسجيلك الضريبي (TRN)، 15 رقماً:",
  trnBad: "الرقم الضريبي 15 رقماً بلا أحرف. أرسله مجدداً، أو اكتب «خروج».\nالفاتورة الضريبية لا تصدر بلا رقم تسجيل ضريبي.",
  ready: (s) => `منشأتك: ${s.name}، ${s.addr} (${s.trn}).\nاكتب البيع بكلامك، مثل:\nبعت لشركة الندى 10 كراتين ماء بـ12 درهم\nولتغيير بيانات المنشأة: «تعديل المنشأة»، وللخروج: «خروج».`,
  noItems: "لم أجد بنداً بكمية وسعر في الرسالة. اكتب البيع هكذا:\nبعت لشركة الندى 10 كراتين ماء بـ12 درهم و2 علبة شاي بـ15",
  noPrice: (descs) => `لم أجد سعراً لـ: ${descs.slice(0, 5).join("، ")}. أعد كتابة البيع مع سعر كل بند، مثل: 2 علبة شاي بـ15`,
  buyer: "ما اسم العميل (المشتري) كما يظهر في الفاتورة؟",
  baddr: (b) => `عنوان ${b}؟ وإن كان مسجّلاً في الضريبة فأضف رقمه الضريبي في الرسالة نفسها، مثل:\nالشارقة، 100123456700003`,
  confirm: "أُصدر الفاتورة؟ وللتعديل أرسل البيع مصحّحاً.",
  cancelled: "أُلغيت المسودة. اكتب البيع التالي متى شئت.",
  noDraft: "لا توجد مسودة فاتورة الآن. اكتب البيع بكلامك، أو «فاتورتي» للبدء.",
  issued: (no) => `صدرت الفاتورة ${no}. احفظ الملف، واكتب البيع التالي متى شئت.`,
  failed: (no) => `تعذّر إرسال الفاتورة ${no} الآن، وبقي الرقم محجوزاً لها. أعد المحاولة بزر «إصدار الفاتورة».`,
  bye: "خرجت من «فاتورتي». اكتب «فاتورتي» للعودة.",
};

async function getSeller(env, phone) {
  return env.DB.prepare("SELECT * FROM fatoorati_sellers WHERE phone = ?").bind(phone).first();
}

// المفاتيح من هذا الملف وحده، لا من نص المستخدم
async function saveSeller(env, phone, fields) {
  const keys = Object.keys(fields);
  await env.DB.prepare(`UPDATE fatoorati_sellers SET ${keys.map((k) => `${k} = ?`).join(", ")}, updated_at = datetime('now') WHERE phone = ?`)
    .bind(...keys.map((k) => fields[k]), phone)
    .run();
}

/** «الشارقة، 100123456700003» ← العنوان والرقم الضريبي (15 رقماً، بالأرقام العربية أو اللاتينية). */
export function splitAddr(text) {
  const s = digits(clean(text));
  const m = s.match(/(?:^|\D)(\d{15})(?!\d)/);
  const trn = m ? m[1] : "";
  const addr = clean(trn ? s.replace(trn, " ") : s).replace(/^[،,؛;:\-–\s]+|[،,؛;:\-–\s]+$/g, "");
  return { addr: addr.slice(0, 200), trn };
}

export function draftText(d) {
  const { lines, t } = calc(d.items);
  const rows = lines.slice(0, MAX_LINES).map((l, i) => `${i + 1}) ${l.desc}: ${qtyText(l.qty)} × ${money(l.price)} = ${money(l.net)} (ضريبة ${l.rate}%)`);
  if (lines.length > MAX_LINES) rows.push(`… و${lines.length - MAX_LINES} بنداً آخر في الملف`);
  return [
    `مسودة فاتورة ضريبية${d.no ? " " + d.no : ""}`,
    `العميل: ${d.b.name}، ${d.b.addr}${d.b.trn ? `، الرقم الضريبي ${d.b.trn}` : ""}`,
    ...rows,
    `المبلغ الخاضع للضريبة: ${money(t.net)}`,
    `ضريبة القيمة المضافة: ${money(t.vat)}`,
    `الإجمالي المستحق: ${money(t.total)} درهم`,
  ].join("\n").slice(0, 4000); // سقف نص واتساب 4096 حرفاً
}

/**
 * يعالج الرسالة إن كانت لـ«فاتورتي» ويعيد true، وإلا false فتذهب إلى مسار صوّرها كما هي:
 * زر يبدأ بـfx_، أو نص هو كلمة البدء، أو نص من بائع في جلسة نشطة. الصور وغيرها لصوّرها دائماً.
 */
export async function route(env, m) {
  const isBtn = m.type === "button" || m.type === "list";
  if (isBtn ? !String(m.buttonId || "").startsWith("fx_") : m.type !== "text") return false;
  const text = clean(m.text);
  const s = await getSeller(env, m.from);
  if (!isBtn && !TRIGGER.test(text) && !(s && ACTIVE.has(s.state))) return false;
  await handle(env, m.from, s, isBtn ? m.buttonId : null, text);
  return true;
}

async function handle(env, to, s, button, text) {
  const say = async (body) => {
    await wa.sendText(env, to, body);
    await logMessage(env.DB, { phone: to, direction: "out", type: "text", body });
  };
  const ask = () => wa.sendButtons(env, to, T.confirm, BUTTONS);
  const draft = s && s.draft ? JSON.parse(s.draft) : null;

  if (!button && TRIGGER.test(text)) {
    if (!s) {
      await env.DB.prepare("INSERT INTO fatoorati_sellers (phone, state) VALUES (?, 'name')").bind(to).run();
      return say(T.name);
    }
    const step = !s.name ? "name" : !s.addr ? "addr" : !s.trn ? "trn" : "ready";
    await saveSeller(env, to, { state: step, draft: step === "ready" ? null : s.draft });
    return say(step === "ready" ? T.ready(s) : T[step]);
  }
  if (!button && EXIT.test(text)) {
    await saveSeller(env, to, { state: "off", draft: null });
    return say(T.bye);
  }
  if (!button && EDIT.test(text)) {
    await saveSeller(env, to, { state: "name", draft: null });
    return say(T.name);
  }
  if (button === "fx_cancel" || (!button && CANCEL.test(text))) {
    if (!s) return say(T.noDraft);
    await saveSeller(env, to, { state: ACTIVE.has(s.state) && s.trn ? "ready" : s.state, draft: null });
    return say(draft ? T.cancelled : T.noDraft);
  }
  if (button) {
    if (button === "fx_issue" && s && draft && s.state === "confirm") return issue(env, to, s, draft, say, ask);
    return say(T.noDraft);
  }

  switch (s.state) {
    case "name":
      if (!text) return say(T.name);
      await saveSeller(env, to, { name: text.slice(0, 120), state: "addr" });
      return say(T.addr);
    case "addr":
      if (!text) return say(T.addr);
      await saveSeller(env, to, { addr: text.slice(0, 200), state: "trn" });
      return say(T.trn);
    case "trn": {
      const trn = digits(text).replace(/[\s-]/g, "");
      if (!/^\d{15}$/.test(trn)) return say(T.trnBad);
      await saveSeller(env, to, { trn, state: "ready" });
      return say(T.ready({ ...s, trn }));
    }
    case "buyer": {
      if (!text || !draft) return say(draft ? T.buyer : T.noDraft);
      draft.b.name = text.slice(0, 120);
      await saveSeller(env, to, { state: "baddr", draft: JSON.stringify(draft) });
      return say(T.baddr(draft.b.name));
    }
    case "baddr": {
      if (!draft) return say(T.noDraft);
      const { addr, trn } = splitAddr(text);
      if (!addr) return say(T.baddr(draft.b.name));
      draft.b.addr = addr;
      draft.b.trn = trn || draft.b.trn;
      await saveSeller(env, to, { state: "confirm", draft: JSON.stringify(draft) });
      await say(draftText(draft));
      return ask();
    }
    default: {
      // ready أو confirm: رسالة بيع جديدة تبدأ مسودة جديدة (والرقم المحجوز بعد إرسال تعذّر يبقى لها)
      const r = parse(text);
      if (!r.items.length) return say(T.noItems);
      const unpriced = r.items.filter((it) => !(it.price > 0));
      if (unpriced.length) return say(T.noPrice(unpriced.map((it) => it.desc)));
      const d = { b: { name: clean(r.buyer).slice(0, 120), addr: "", trn: r.trn || "" }, items: r.items, ...(draft && draft.no ? { no: draft.no } : {}) };
      const state = d.b.name ? "baddr" : "buyer";
      await saveSeller(env, to, { state, draft: JSON.stringify(d) });
      return say(state === "buyer" ? T.buyer : T.baddr(d.b.name));
    }
  }
}

async function issue(env, to, s, d, say, ask) {
  const today = gulfToday();
  if (!d.no) {
    // حجز ذرّي للرقم التالي: يبدأ من 1 مع كل سنة جديدة
    const year = Number(today.slice(0, 4));
    const r = await env.DB.prepare(
      "UPDATE fatoorati_sellers SET inv_seq = CASE WHEN inv_year = ? THEN inv_seq + 1 ELSE 1 END, inv_year = ?, updated_at = datetime('now') WHERE phone = ? RETURNING inv_seq"
    )
      .bind(year, year, to)
      .first();
    d.no = invoiceNo(year, r.inv_seq);
    await saveSeller(env, to, { draft: JSON.stringify(d) });
  }
  const doc = { type: "invoice", s: { name: s.name, addr: s.addr, trn: s.trn }, b: d.b, no: d.no, date: today, supply: today, items: d.items, notes: "" };
  const gaps = missing(doc);
  if (gaps.length) {
    await saveSeller(env, to, { state: "ready", draft: null });
    return say(`تعذّر إصدار الفاتورة لنقص: ${gaps.join("، ")}. اكتب «فاتورتي» لإكمال بيانات المنشأة ثم أعد البيع.`);
  }
  const { t } = calc(d.items);
  try {
    await wa.sendDocument(env, to, invoicePdf(doc), `${d.no}.pdf`, `فاتورة ضريبية ${d.no}، الإجمالي المستحق ${money(t.total)} درهم`);
  } catch (e) {
    console.error("fatoorati send failed", to, d.no, e);
    await say(T.failed(d.no));
    return ask();
  }
  await env.DB.prepare("INSERT OR IGNORE INTO fatoorati_invoices (phone, no, date, items, net, vat, total) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .bind(to, d.no, today, d.items.length, t.net, t.vat, t.total)
    .run();
  await logMessage(env.DB, { phone: to, direction: "out", type: "document", body: d.no });
  await saveSeller(env, to, { state: "ready", draft: null });
  return say(T.issued(d.no));
}
