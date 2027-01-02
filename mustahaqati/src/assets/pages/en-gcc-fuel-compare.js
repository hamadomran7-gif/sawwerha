import { gccFuelCompare, rules } from "../calc.js";
import { bind, table, big, note } from "../app.js";
import { moneyEn, numEn } from "./en-common.js";

const form = document.getElementById("calc");
const result = document.getElementById("result");
const money = (n) => moneyEn(n, "AED");
const N = { ae: "UAE", sa: "Saudi Arabia", qa: "Qatar", om: "Oman", kw: "Kuwait", bh: "Bahrain" };
const G = { 91: "91 petrol", 95: "95 petrol", 98: "98 petrol", diesel: "diesel" };
const mf = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const ym = (s) => mf.format(new Date(`${s}-01T00:00:00Z`));
const when = (x) => (x.country === "om" && rules.om.fuel.g98 && x.key === rules.om.fuel.g98.key ? `${rules.om.fuel.g98.brand} at ${rules.om.fuel.g98.seller}, ${ym(x.asOf)}` : x.country === "om" && x.key !== "diesel" ? "cap since Oct 2021" : x.country === "sa" && x.key === "diesel" ? `since ${ym(rules.sa.fuel.since.slice(0, 7))}` : x.country === "sa" ? `Aramco's page, ${ym(rules.sa.fuel.aramcoMonth)}` : x.asOf && /^\d{4}-\d{2}$/.test(x.asOf) ? mf.format(new Date(`${x.asOf}-01T00:00:00Z`)) : x.asOf === "2026-Q3" ? "Q3 2026" : "");
const loc = (x) => `${x.cur} ${x.local.toFixed(x.cur === "OMR" || x.cur === "KWD" || x.cur === "BHD" ? 3 : 2)}`;

bind(form, result, (v) => {
  const r = gccFuelCompare({ grade: v.grade, tank: v.tank || 0 });
  if (!r.rows.length) return null;
  const c = r.cheapest, d = r.dearest;
  let html = big(`Cheapest ${G[r.grade]}: ${N[c.country]}`, money(c.tankAed), `A ${numEn(r.tank)}-litre fill · dearest ${N[d.country]} at ${money(d.tankAed)}`);
  html += table(
    r.rows.map((x) => [`${N[x.country]}: ${loc(x)} a litre${when(x) ? ` (${when(x)})` : ""} = AED ${x.aed.toFixed(2)}`, money(x.tankAed), x === c ? { strong: true } : {}]),
    `A ${numEn(r.tank)}-litre tank in AED, cheapest first`
  );
  html += note(`Gap between the cheapest and dearest tank: ${money(d.tankAed - c.tankAed)}. Converted at the official pegs; the Kuwaiti dinar at its October 2026 average.`, "info");
  const bh = r.rows.find((x) => x.country === "bh");
  if (bh || r.rows.some((x) => x.country === "kw")) html += note(`${bh ? `Bahrain shows its latest announced price (${when(bh)}) as it changes monthly, and ` : ""}Kuwait its Q3 2026 decision, the latest we found published, which left 91, 95 and diesel unchanged.`, "info");
  const om = r.rows.find((x) => x.country === "om" && x.key === "diesel");
  const OD = rules.om.fuel.dieselMonthly;
  if (om && OD) html += note(`Oman's diesel is at its ${when(om)} price; eligible holders of the National Subsidy card still pay ${Math.round(OD.subsidised * 1000)} baisa a litre.`, "info");
  return html;
});
