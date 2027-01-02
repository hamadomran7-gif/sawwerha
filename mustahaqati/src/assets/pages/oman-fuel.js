import { gccFuelCost, rules } from "../calc.js";
import { bind, num, table, big, note } from "../app.js";

const form = document.getElementById("calc");
const result = document.getElementById("result");
const NAME = { m91: "بنزين M91", m95: "بنزين M95", diesel: "ديزل" };
const f3 = new Intl.NumberFormat("en-US", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
const omr = (n) => `${f3.format(n)} ريال عُماني`;
const baisa = (p) => `${Math.round(p * 1000)} بيسة`;

bind(form, result, (v) => {
  const r = gccFuelCost({ country: "om", fuel: v.fuel, tank: v.tank || 0, km: v.km || 0, per100: v.per100 || 0 });
  if (!r) return null;
  const OD = rules.om.fuel.dieselMonthly;
  const odMonth = OD ? new Intl.DateTimeFormat("ar-u-nu-latn", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${OD.month}-01T00:00:00Z`)) : "";
  const odFrom = OD ? new Intl.DateTimeFormat("ar-u-nu-latn", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${OD.from}T00:00:00Z`)) : "";
  const monthly = OD && r.fuel === "diesel";
  let html = big(`تعبئة الخزان ${NAME[r.fuel]}`, omr(r.tankCost), monthly ? `${baisa(r.price)} للتر (سعر ${odMonth})` : `${baisa(r.price)} للتر شاملة الضريبة 5%`);
  html += table(
    [
      ["سعر اللتر", `${baisa(r.price)} (${num(r.price, 3)} ر.ع.)`],
      ["اللترات الشهرية", `${num(r.litres, 1)} لتر`],
      ["كلفة الوقود الشهرية", omr(r.monthly), { strong: true }],
      ["الكلفة السنوية", omr(r.yearly)],
    ],
    "كلفتك"
  );
  html += table(Object.entries(r.all).map(([k, x]) => [`${NAME[k]}: ${baisa(x.price)}`, omr(x.tank), k === r.fuel ? { strong: true } : {}]), `تعبئة خزان ${num(v.tank || 0, 0)} لتراً بكل نوع`);
  html += note(OD ? `M91 وM95 ثابتان عند سقف أكتوبر 2021 بالتوجيهات السامية؛ والديزل بسعر شهري منذ ${odFrom}، وهو ${baisa(rules.om.fuel.prices.diesel)} في ${odMonth}، ويبقى ${baisa(OD.subsidised)} للتر للمستفيدين المؤهلين ببطاقة الدعم الوطني.` : "الأسعار ثابتة عند سقف أكتوبر 2021 بالتوجيهات السامية، وتتحمل الحكومة فرق الأسعار العالمية.", "info");
  return html;
});
