import { gccFuelCost, rules } from "../calc.js";
import { bind, table, big, note } from "../app.js";
import { numEn } from "./en-common.js";

const form = document.getElementById("calc");
const result = document.getElementById("result");
const NAME = { m91: "M91 petrol", m95: "M95 petrol", diesel: "Diesel" };
const omr = (n) => `OMR ${n.toFixed(3)}`;
const baisa = (p) => `${Math.round(p * 1000)} baisa`;

bind(form, result, (v) => {
  const r = gccFuelCost({ country: "om", fuel: v.fuel, tank: v.tank || 0, km: v.km || 0, per100: v.per100 || 0 });
  if (!r) return null;
  const OD = rules.om.fuel.dieselMonthly;
  const odMonth = OD ? new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${OD.month}-01T00:00:00Z`)) : "";
  const odFrom = OD ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${OD.from}T00:00:00Z`)) : "";
  const monthly = OD && r.fuel === "diesel";
  let html = big(`Full tank of ${NAME[r.fuel]}`, omr(r.tankCost), monthly ? `${baisa(r.price)} a litre (${odMonth} price)` : `${baisa(r.price)} a litre incl. 5% VAT`);
  html += table(
    [
      ["Price a litre", `${baisa(r.price)} (OMR ${r.price.toFixed(3)})`],
      ["Litres a month", `${numEn(r.litres)} L`],
      ["Monthly fuel cost", omr(r.monthly), { strong: true }],
      ["Yearly cost", omr(r.yearly)],
    ],
    "Your cost"
  );
  html += table(Object.entries(r.all).map(([k, x]) => [`${NAME[k]}: ${baisa(x.price)}`, omr(x.tank), k === r.fuel ? { strong: true } : {}]), `A ${numEn(v.tank || 0)}-litre tank with each fuel`);
  html += note(OD ? `M91 and M95 stay at the October 2021 cap under a Royal directive; diesel has had a monthly price since ${odFrom} (${baisa(rules.om.fuel.prices.diesel)} in ${odMonth}), and eligible holders of the National Subsidy card still pay ${baisa(OD.subsidised)} a litre.` : "Prices are frozen at their October 2021 level under a Royal directive, with the government covering the gap to world prices.", "info");
  return html;
});
