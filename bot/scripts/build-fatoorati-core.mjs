// يولّد bot/src/fatoorati-core.js من كتلتي المحلّل (fatoorati.js) والحساب (invoice.js) في موقع امتثالي (البند 136)،
// فيبقى محلّل واتساب وحسابه هما محلّل الموقع وحسابه حرفاً بحرف. التشغيل من أي مجلد: node bot/scripts/build-fatoorati-core.mjs
// وفحص bot/test/fatoorati.test.js يفشل إن تغيّر الموقع ولم يُعَد التوليد.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = new URL("../../", import.meta.url);
export const OUT = new URL("bot/src/fatoorati-core.js", root);

export function block(src, name) {
  const a = src.indexOf(`/*${name}-START*/`), end = `/*${name}-END*/`, b = src.indexOf(end);
  if (a < 0 || b < a) throw new Error(`لا كتلة ${name} في المصدر`);
  return src.slice(a, b + end.length);
}

export function render() {
  const parse = block(readFileSync(new URL("emtithali/site/fatoorati.js", root), "utf8"), "PARSE");
  const logic = block(readFileSync(new URL("emtithali/site/invoice.js", root), "utf8"), "LOGIC");
  return `/* مولَّد آلياً بـ bot/scripts/build-fatoorati-core.mjs (البند 136)؛ لا تعدّله يدوياً: عدّل الموقع ثم أعد التوليد.
   المحلّل من emtithali/site/fatoorati.js والحساب من emtithali/site/invoice.js، كلٌّ في نطاقه. */
const P = (function(){
  ${parse}
  return { parse: parse, digits: digits };
})();
const G = (function(){
  ${logic}
  return { calc: calc, missing: missing };
})();
export const parse = P.parse;
export const digits = P.digits;
export const calc = G.calc;
export const missing = G.missing;
`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  writeFileSync(OUT, render());
  console.log("كُتب", fileURLToPath(OUT));
}
