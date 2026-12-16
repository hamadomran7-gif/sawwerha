// حاسبات «مستحقاتي» — دوال نقية بلا أي اعتماد على المتصفح.
// كل رقم قانوني يأتي من rules.js (المولَّد من rules.json). لا أرقام مكتوبة يدوياً هنا.
import rules from "./rules.js";

export { rules };

const r2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
export const round2 = r2;

/* ------------------------------------------------------------------ */
/* مدة الخدمة                                                          */
/* ------------------------------------------------------------------ */

function toUTC(d) {
  const x = d instanceof Date ? d : new Date(d);
  return new Date(Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()));
}

function daysInMonthUTC(year, monthIndex) {
  return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
}

/**
 * مدة الخدمة بين تاريخ المباشرة وآخر يوم عمل (شاملاً اليوم الأخير).
 * تُطرح أيام الإجازة بدون راتب من المدة.
 * المدة العشرية = سنوات + أشهر/12 + أيام/365 (الطريقة المتعارف عليها في الموارد البشرية).
 */
export function serviceDuration(start, end, unpaidDays = 0) {
  const s = toUTC(start);
  const e = toUTC(end);
  if (isNaN(s) || isNaN(e) || e < s) return null;
  const eInc = new Date(e.getTime() + 86400000); // اليوم الأخير محسوب
  let years = eInc.getUTCFullYear() - s.getUTCFullYear();
  let months = eInc.getUTCMonth() - s.getUTCMonth();
  let days = eInc.getUTCDate() - s.getUTCDate();
  if (days < 0) {
    months -= 1;
    const pm = eInc.getUTCMonth() === 0 ? 11 : eInc.getUTCMonth() - 1;
    const py = eInc.getUTCMonth() === 0 ? eInc.getUTCFullYear() - 1 : eInc.getUTCFullYear();
    days += daysInMonthUTC(py, pm);
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  let totalDays = Math.round((eInc - s) / 86400000) - Math.max(0, unpaidDays | 0);
  if (totalDays < 0) totalDays = 0;
  // طرح أيام بدون راتب من المدة التقويمية
  days -= Math.max(0, unpaidDays | 0);
  while (days < 0) {
    if (months > 0) {
      months -= 1;
      days += 30;
    } else if (years > 0) {
      years -= 1;
      months += 11;
      days += 30;
    } else {
      days = 0;
      break;
    }
  }
  const decimalYears = years + months / 12 + days / 365;
  return { years, months, days, totalDays, decimalYears };
}

/* ------------------------------------------------------------------ */
/* الإمارات — مكافأة نهاية الخدمة                                      */
/* ------------------------------------------------------------------ */

/**
 * المادة 51 من المرسوم بقانون اتحادي 33/2021:
 * 21 يوماً من الأجر الأساسي عن كل سنة من السنوات الخمس الأولى، و30 يوماً عمّا زاد،
 * بشرط إكمال سنة خدمة، وبحد أقصى أجر سنتين، مع استحقاق نسبي عن أجزاء السنة.
 */
export function uaeGratuity({ basicSalary, years }) {
  const g = rules.ae.gratuity;
  const basic = Number(basicSalary) || 0;
  const y = Math.max(0, Number(years) || 0);
  const dailyWage = basic / g.daysPerMonth;
  const eligible = y >= g.minServiceYears && basic > 0;
  const firstYears = Math.min(y, g.firstPeriodYears);
  const secondYears = Math.max(0, y - g.firstPeriodYears);
  const firstAmount = eligible ? firstYears * g.daysFirstFiveYears * dailyWage : 0;
  const secondAmount = eligible ? secondYears * g.daysAfterFiveYears * dailyWage : 0;
  const gross = firstAmount + secondAmount;
  const cap = basic * 12 * g.capYearsOfWage;
  const total = Math.min(gross, cap);
  return {
    eligible,
    dailyWage: r2(dailyWage),
    firstYears: r2(firstYears),
    secondYears: r2(secondYears),
    firstDays: r2(firstYears * g.daysFirstFiveYears),
    secondDays: r2(secondYears * g.daysAfterFiveYears),
    firstAmount: r2(firstAmount),
    secondAmount: r2(secondAmount),
    gross: r2(gross),
    cap: r2(cap),
    capped: gross > cap,
    total: r2(total),
  };
}

/* ------------------------------------------------------------------ */
/* مركز دبي المالي العالمي — خطة DEWS (المادة 66(7) من قانون العمل في المركز) */
/* ------------------------------------------------------------------ */
// المساهمة الشهرية الدنيا = الراتب الأساسي الشهري × 5.83% في أول خمس سنوات من الخدمة (ومنها ما قبل
// 1 فبراير 2020) و× 8.33% لكل سنة بعدها؛ والراتب الأساسي الشهري لا يقل عن 50% من الأجر الشهري (66(8)(b)).
// years: مدة الخدمة الكلية بالسنوات؛ priorYears: ما قبل تاريخ بدء الخطة (لا مساهمات عنه، ويدخل في حد السنوات الخمس).
export function difcDews({ monthlyBasic, monthlyWage = 0, years, priorYears = 0 }) {
  const d = rules.ae.difcDews;
  const basicIn = Math.max(0, Number(monthlyBasic) || 0);
  const wage = Math.max(0, Number(monthlyWage) || 0);
  const floor = wage * d.minBasicShareOfMonthlyWage;
  const basic = Math.max(basicIn, floor);
  const y = Math.max(0, Number(years) || 0);
  const prior = Math.min(y, Math.max(0, Number(priorYears) || 0));
  const first = d.firstPeriodYears;
  const yearsFirst = Math.max(0, Math.min(y, first) - Math.min(prior, first));
  const yearsAfter = Math.max(0, y - Math.max(prior, first));
  const monthlyFirst = (basic * d.rateFirstFiveYears) / 100;
  const monthlyAfter = (basic * d.rateAfterFiveYears) / 100;
  const totalFirst = yearsFirst * 12 * monthlyFirst;
  const totalAfter = yearsAfter * 12 * monthlyAfter;
  return {
    basic: r2(basic),
    floorApplied: floor > basicIn,
    rateNow: y < first ? d.rateFirstFiveYears : d.rateAfterFiveYears,
    monthlyFirst: r2(monthlyFirst),
    monthlyAfter: r2(monthlyAfter),
    annualFirst: r2(monthlyFirst * 12),
    annualAfter: r2(monthlyAfter * 12),
    monthsFirst: r2(yearsFirst * 12),
    monthsAfter: r2(yearsAfter * 12),
    totalFirst: r2(totalFirst),
    totalAfter: r2(totalAfter),
    total: r2(totalFirst + totalAfter),
  };
}

/* ------------------------------------------------------------------ */
/* السعودية — مكافأة نهاية الخدمة                                      */
/* ------------------------------------------------------------------ */

export const KSA_REASONS = {
  contract_end: "انتهاء مدة العقد أو إنهاؤه من صاحب العمل",
  resignation: "استقالة من عقد محدد المدة (المادة 79 مكرر)",
  worker_notice: "إنهاء العامل عقداً غير محدد المدة بإشعار (المادة 75)",
  mutual: "اتفاق الطرفين كتابةً على الإنهاء",
  article_81: "ترك العامل العمل لإحدى حالات المادة 81",
  resignation_marriage: "استقالة العاملة خلال 6 أشهر من الزواج",
  resignation_childbirth: "استقالة العاملة خلال 3 أشهر من الوضع",
  force_majeure: "ترك العمل لقوة قاهرة خارجة عن الإرادة (المادة 87)",
  article_80: "فسخ العقد لإحدى حالات المادة 80",
  probation: "إنهاء العقد خلال فترة التجربة",
};

/**
 * المادة 84: نصف شهر عن كل سنة من السنوات الخمس الأولى وشهر كامل عمّا زاد،
 * على أساس الأجر الأخير، مع استحقاق نسبي عن أجزاء السنة.
 * المادة 85: عند الاستقالة: لا شيء دون سنتين، الثلث من سنتين إلى خمس،
 * الثلثان فوق خمس ودون عشر، والمكافأة كاملة من عشر سنوات فأكثر.
 * المادة 87: الاستقالة لقوة قاهرة أو زواج/وضع ⇒ المكافأة كاملة.
 */
export function ksaEndOfService({ wage, years, reason = "contract_end" }) {
  const e = rules.sa.eos;
  const w = Number(wage) || 0;
  const y = Math.max(0, Number(years) || 0);
  const firstYears = Math.min(y, e.halfMonthYears);
  const secondYears = Math.max(0, y - e.halfMonthYears);
  const firstAmount = firstYears * e.firstPeriodFraction * w;
  const secondAmount = secondYears * e.afterPeriodFraction * w;
  const gross = firstAmount + secondAmount;
  let fraction = 1;
  let rule = "المكافأة كاملة (المادة 84)";
  if (reason === "article_80") {
    fraction = 0;
    rule = "لا تُستحق المكافأة عند الفسخ لإحدى حالات المادة 80";
  } else if (reason === "probation") {
    fraction = 0;
    rule = "لا تُستحق المكافأة عند إنهاء العقد خلال فترة التجربة (المادة 54)";
  } else if (reason === "article_81") {
    fraction = 1;
    rule = "ترك العمل لإحدى حالات المادة 81 يحفظ حقوقك كلها: المكافأة كاملة (المادة 84)";
  } else if (reason === "mutual") {
    fraction = 1;
    rule = "إنهاء العقد باتفاق الطرفين كتابةً: المكافأة كاملة (المادة 84)";
  } else if (reason === "resignation" || reason === "worker_notice") {
    if (y < 2) {
      fraction = 0;
      rule = "استقالة قبل إكمال سنتين: لا تُستحق المكافأة (المادة 85)";
    } else if (y <= 5) {
      fraction = 1 / 3;
      rule = "استقالة بعد سنتين وحتى خمس سنوات: ثلث المكافأة (المادة 85)";
    } else if (y < 10) {
      fraction = 2 / 3;
      rule = "استقالة بعد أكثر من خمس ودون عشر سنوات: ثلثا المكافأة (المادة 85)";
    } else {
      fraction = 1;
      rule = "استقالة بعد عشر سنوات فأكثر: المكافأة كاملة (المادة 85)";
    }
  } else if (reason === "resignation_marriage" || reason === "resignation_childbirth" || reason === "force_majeure") {
    fraction = 1;
    rule = "استثناء المادة 87: المكافأة كاملة رغم الاستقالة";
  }
  const total = gross * fraction;
  return {
    firstYears: r2(firstYears),
    secondYears: r2(secondYears),
    firstAmount: r2(firstAmount),
    secondAmount: r2(secondAmount),
    gross: r2(gross),
    fraction: Math.round(fraction * 1000) / 1000,
    rule,
    total: r2(total),
    disputed: reason === "worker_notice" && fraction < 1,
  };
}

/* ------------------------------------------------------------------ */
/* السعودية — التأمينات الاجتماعية والراتب الصافي                      */
/* ------------------------------------------------------------------ */

/** نسبة فرع المعاشات للمشترك الجديد (بدأ بعد 3 يوليو 2024): 9% ثم +0.5% كل سنة حتى 11%. */
export function gosiNewEntrantPensionRate(asOf = new Date()) {
  const g = rules.sa.gosi;
  const first = new Date(g.firstStepDate + "T00:00:00Z");
  const d = toUTC(asOf);
  let steps = 0;
  if (d >= first) {
    steps = d.getUTCFullYear() - first.getUTCFullYear() + 1;
    const anniv = new Date(Date.UTC(d.getUTCFullYear(), first.getUTCMonth(), first.getUTCDate()));
    if (d < anniv) steps -= 1;
  }
  const rate = g.pensionRateNewStart + steps * g.pensionRateNewStep;
  return Math.min(rate, g.pensionRateNewMax);
}

/**
 * اشتراك التأمينات: الوعاء = الأساسي + بدل السكن النقدي، بسقف 45,000.
 * السعودي: معاشات (9% أو نسبة المشترك الجديد) + ساند 0.75% على الموظف،
 * وصاحب العمل: المعاشات + الأخطار المهنية 2% + ساند 0.75%.
 * غير السعودي: الأخطار المهنية 2% على صاحب العمل فقط، ولا خصم من الموظف.
 */
export function gosiContribution({ basic, housing = 0, isSaudi = true, newSubscriber = false, asOf = new Date() }) {
  const g = rules.sa.gosi;
  const base = Math.min(Math.max(0, (Number(basic) || 0) + (Number(housing) || 0)), g.wageCeiling);
  const pensionRate = isSaudi ? (newSubscriber ? gosiNewEntrantPensionRate(asOf) : g.pensionRateLegacy) : 0;
  const employeeRate = isSaudi ? pensionRate + g.sanedRate : 0;
  const employerRate = isSaudi ? pensionRate + g.hazardsRate + g.sanedRate : g.hazardsRate;
  return {
    base: r2(base),
    capped: (Number(basic) || 0) + (Number(housing) || 0) > g.wageCeiling,
    pensionRate,
    employeeRate: Math.round(employeeRate * 10000) / 10000,
    employerRate: Math.round(employerRate * 10000) / 10000,
    employeeAmount: r2(base * employeeRate),
    employerAmount: r2(base * employerRate),
    pensionEmployee: r2(base * pensionRate),
    sanedEmployee: r2(isSaudi ? base * g.sanedRate : 0),
    hazardsEmployer: r2(base * g.hazardsRate),
  };
}

/** inKindHousing: قيمة السكن العيني (سدس الأساسي) — تدخل وعاء الاشتراك ولا تدخل الراتب النقدي. */
export function ksaNetSalary({ basic, housing = 0, transport = 0, other = 0, inKindHousing = 0, isSaudi = true, newSubscriber = false, asOf = new Date() }) {
  const gross = (Number(basic) || 0) + (Number(housing) || 0) + (Number(transport) || 0) + (Number(other) || 0);
  const gosi = gosiContribution({ basic, housing: (Number(housing) || 0) + (Number(inKindHousing) || 0), isSaudi, newSubscriber, asOf });
  return { gross: r2(gross), gosi, net: r2(gross - gosi.employeeAmount), annualNet: r2((gross - gosi.employeeAmount) * 12) };
}

/* ------------------------------------------------------------------ */
/* الإمارات — العمل الإضافي                                            */
/* ------------------------------------------------------------------ */

export const UAE_OT_TYPES = {
  day: "ساعات إضافية في يوم عمل عادي (+25%)",
  night: "ساعات إضافية بين 10 مساءً و4 صباحاً (+50%)",
  restday: "عمل في يوم الراحة الأسبوعية (+50%)",
  holiday: "عمل في عطلة رسمية (+50%)",
};

export function uaeOvertime({ basicSalary, hours, type = "day" }) {
  const o = rules.ae.overtime;
  const basic = Number(basicSalary) || 0;
  const h = Math.max(0, Number(hours) || 0);
  const dailyWage = basic / o.daysPerMonth;
  const hourlyWage = dailyWage / o.hoursPerDay;
  const multiplier = type === "day" ? o.dayMultiplier : type === "night" ? o.nightMultiplier : o.restDayMultiplier;
  const pay = hourlyWage * multiplier * h;
  const premiumOnly = hourlyWage * (multiplier - 1) * h;
  return { dailyWage: r2(dailyWage), hourlyWage: r2(hourlyWage), multiplier, pay: r2(pay), premiumOnly: r2(premiumOnly) };
}

/* ------------------------------------------------------------------ */
/* الإجازات                                                            */
/* ------------------------------------------------------------------ */

/** رصيد الإجازة السنوية المستحق في الإمارات بحسب مدة الخدمة (المادة 29). */
export function uaeLeaveAccrued({ years, months, days = 0 }) {
  const l = rules.ae.annualLeave;
  const y = Math.max(0, Number(years) || 0);
  const m = Math.max(0, Number(months) || 0);
  const d = Math.max(0, Number(days) || 0);
  const totalMonths = y * 12 + m + d / 30;
  if (totalMonths < 12) {
    if (totalMonths <= 6) return { accruedDays: 0, note: "لا يُستحق رصيد قبل إكمال ستة أشهر من الخدمة" };
    return {
      accruedDays: r2(Math.floor(totalMonths) * l.daysPerMonthAfterSixMonths),
      note: "خلال السنة الأولى وبعد إكمال ستة أشهر: يومان عن كل شهر خدمة",
    };
  }
  return { accruedDays: r2((totalMonths / 12) * l.daysPerYear), note: "ثلاثون يوماً عن كل سنة خدمة، وبالنسبة عن أجزاء السنة" };
}

export function uaeLeaveEncashment({ basicSalary, unusedDays }) {
  const l = rules.ae.annualLeave;
  const daily = (Number(basicSalary) || 0) / l.daysPerMonth;
  return { dailyWage: r2(daily), amount: r2(daily * Math.max(0, Number(unusedDays) || 0)) };
}

/** السعودية: 21 يوماً سنوياً، و30 يوماً بعد خمس سنوات متصلة (المادة 109)؛ البدل على أساس الأجر (المادة 111). */
export function ksaLeave({ wage, yearsOfService, usedDays = 0, monthsInCurrentYear = 12 }) {
  const l = rules.sa.annualLeave;
  const y = Math.max(0, Number(yearsOfService) || 0);
  const entitlement = y >= l.afterYears ? l.daysPerYearAfterFive : l.daysPerYear;
  const accrued = (entitlement * Math.min(12, Math.max(0, Number(monthsInCurrentYear) || 0))) / 12;
  const remaining = Math.max(0, accrued - (Number(usedDays) || 0));
  const daily = (Number(wage) || 0) / l.daysPerMonth;
  return { entitlement, accrued: r2(accrued), remaining: r2(remaining), dailyWage: r2(daily), amount: r2(daily * remaining) };
}

/* ------------------------------------------------------------------ */
/* القروض                                                              */
/* ------------------------------------------------------------------ */

/**
 * قسط القرض. method = "reducing" (فائدة متناقصة، وهي الطريقة النظامية) أو "flat" (فائدة ثابتة على الأصل).
 * annualRatePct بالنسبة المئوية السنوية.
 */
export function loanInstallment({ principal, annualRatePct, months, method = "reducing" }) {
  const P = Math.max(0, Number(principal) || 0);
  const n = Math.max(1, Math.round(Number(months) || 1));
  const rate = Math.max(0, Number(annualRatePct) || 0) / 100;
  let installment;
  if (method === "flat") {
    installment = (P + (P * rate * n) / 12) / n;
  } else {
    const i = rate / 12;
    installment = i === 0 ? P / n : (P * i) / (1 - Math.pow(1 + i, -n));
  }
  const totalPayment = installment * n;
  const totalInterest = totalPayment - P;
  // المعدل المكافئ للفائدة الثابتة (تقريب) لتوضيح الفرق
  const equivalentReducing = method === "flat" && n > 1 ? r2(((2 * n * (rate * 100)) / (n + 1)) * 1) : null;
  return {
    installment: r2(installment),
    totalPayment: r2(totalPayment),
    totalInterest: r2(totalInterest),
    equivalentReducingPct: equivalentReducing,
  };
}

export function uaePersonalLoanCheck({ principal, months, salary, installment, otherObligations = 0 }) {
  const p = rules.ae.personalLoan;
  const sal = Number(salary) || 0;
  const maxAmount = sal * p.maxSalaryMultiple;
  const maxInstallment = sal * p.maxDeductionRatio;
  const totalObligations = (Number(installment) || 0) + (Number(otherObligations) || 0);
  return {
    maxAmount: r2(maxAmount),
    maxMonths: p.maxMonths,
    maxInstallment: r2(maxInstallment),
    dbr: sal > 0 ? Math.round((totalObligations / sal) * 10000) / 100 : null,
    amountOk: (Number(principal) || 0) <= maxAmount,
    monthsOk: (Number(months) || 0) <= p.maxMonths,
    dbrOk: totalObligations <= maxInstallment,
  };
}

export function kuwaitLoanCheck({ type = "consumer", principal, months, netSalary, installment, otherObligations = 0, retiree = false, ratePct = null }) {
  const L = rules.kw.loan;
  const sal = Number(netSalary) || 0;
  const housing = type === "housing";
  const maxAmount = housing ? L.housingMaxAmount : Math.min(sal * L.consumerMultiple, L.consumerMaxAmount);
  const maxMonths = housing ? L.housingMaxMonths : L.consumerMaxMonths;
  const limit = retiree ? L.maxDeductionRetiree : L.maxDeductionEmployee;
  const total = (Number(installment) || 0) + (Number(otherObligations) || 0);
  const maxRatePct = L.discountRatePct + L.rateSpreadPct;
  return {
    maxAmount: Math.round(maxAmount * 1000) / 1000,
    maxMonths,
    limitPct: limit * 100,
    maxInstallment: Math.round(sal * limit * 1000) / 1000,
    ratio: sal > 0 ? Math.round((total / sal) * 10000) / 100 : null,
    amountOk: (Number(principal) || 0) <= maxAmount,
    monthsOk: (Number(months) || 0) <= maxMonths,
    dbrOk: total <= sal * limit,
    maxRatePct,
    rateOk: ratePct === null || ratePct === undefined ? null : Number(ratePct) <= maxRatePct,
  };
}

export function ksaFinanceCheck({ installment, salary, otherObligations = 0, retiree = false }) {
  const f = rules.sa.finance;
  const sal = Number(salary) || 0;
  const limit = retiree ? f.maxDeductionRetiree : f.maxDeductionEmployee;
  const total = (Number(installment) || 0) + (Number(otherObligations) || 0);
  return {
    limitPct: limit * 100,
    maxInstallment: r2(sal * limit),
    ratio: sal > 0 ? Math.round((total / sal) * 10000) / 100 : null,
    ok: total <= sal * limit,
  };
}

/* ------------------------------------------------------------------ */
/* دبي — الرهن العقاري ورسوم الشراء                                     */
/* ------------------------------------------------------------------ */

export function uaeMortgageLtv({ price, buyerType = "expat", purpose = "first", offplan = false }) {
  const m = rules.ae.mortgage;
  if (offplan) return m.ltv.offplan;
  const t = m.ltv[buyerType] || m.ltv.expat;
  if (purpose === "second") return t.second;
  return (Number(price) || 0) > m.priceThreshold ? t.firstOver5m : t.firstUnder5m;
}

export function dubaiPurchaseCosts({
  price,
  buyerType = "expat",
  purpose = "first",
  offplan = false,
  useMortgage = true,
  annualRatePct = 4.5,
  years = 25,
  includeAgent = true,
  bankFeePct = 1,
}) {
  const d = rules.ae.dld;
  const P = Math.max(0, Number(price) || 0);
  const ltv = useMortgage ? uaeMortgageLtv({ price: P, buyerType, purpose, offplan }) : 0;
  const loan = P * ltv;
  const downPayment = P - loan;
  const transferFee = P * d.transferFeePct;
  const trusteeFee = (P > d.trusteeThreshold ? d.trusteeFeeOver500k : d.trusteeFeeUnder500k) * (1 + d.vat);
  const titleFee = d.titleDeedFee + d.adminFees;
  const mortgageReg = useMortgage ? loan * d.mortgageRegistrationPct + d.mortgageRegistrationFixed : 0;
  const valuation = useMortgage ? d.valuationFeeTypical : 0;
  const bankFee = useMortgage ? loan * (Math.max(0, Number(bankFeePct) || 0) / 100) : 0;
  const agent = includeAgent ? P * d.agentCommissionPct * (1 + d.vat) : 0;
  const fees = transferFee + trusteeFee + titleFee + mortgageReg + valuation + bankFee + agent;
  const inst = useMortgage ? loanInstallment({ principal: loan, annualRatePct, months: Math.round(years * 12) }) : null;
  return {
    ltv,
    loan: r2(loan),
    downPayment: r2(downPayment),
    transferFee: r2(transferFee),
    trusteeFee: r2(trusteeFee),
    titleFee: r2(titleFee),
    mortgageReg: r2(mortgageReg),
    valuation: r2(valuation),
    bankFee: r2(bankFee),
    agent: r2(agent),
    fees: r2(fees),
    cashNeeded: r2(downPayment + fees),
    installment: inst ? inst.installment : 0,
    totalInterest: inst ? inst.totalInterest : 0,
  };
}

/* ------------------------------------------------------------------ */
/* الإمارات — التأمين ضد التعطل ILOE                                   */
/* ------------------------------------------------------------------ */

export function iloe({ basicSalary }) {
  const i = rules.ae.iloe;
  const basic = Math.max(0, Number(basicSalary) || 0);
  const category = basic <= i.categoryAMaxBasic ? "A" : "B";
  const cap = category === "A" ? i.capA : i.capB;
  const premium = category === "A" ? i.premiumA : i.premiumB;
  const monthly = Math.min(basic * i.compensationRate, cap);
  return {
    category,
    premium,
    annualPremium: premium * 12,
    monthly: r2(monthly),
    capped: basic * i.compensationRate > cap,
    cap,
    total: r2(monthly * i.maxMonths),
    months: i.maxMonths,
  };
}

/* ------------------------------------------------------------------ */
/* ضريبة القيمة المضافة                                                */
/* ------------------------------------------------------------------ */

export function vat({ amount, ratePct, mode = "add" }) {
  const a = Math.max(0, Number(amount) || 0);
  const rate = Math.max(0, Number(ratePct) || 0) / 100;
  if (mode === "extract") {
    const net = a / (1 + rate);
    return { net: r2(net), tax: r2(a - net), gross: r2(a) };
  }
  return { net: r2(a), tax: r2(a * rate), gross: r2(a * (1 + rate)) };
}

/* ------------------------------------------------------------------ */
/* العمر                                                               */
/* ------------------------------------------------------------------ */

export function ageCalc({ birth, asOf = new Date() }) {
  const b = toUTC(birth);
  const t = toUTC(asOf);
  if (isNaN(b) || isNaN(t) || t < b) return null;
  let years = t.getUTCFullYear() - b.getUTCFullYear();
  let months = t.getUTCMonth() - b.getUTCMonth();
  let days = t.getUTCDate() - b.getUTCDate();
  if (days < 0) {
    months -= 1;
    const pm = t.getUTCMonth() === 0 ? 11 : t.getUTCMonth() - 1;
    const py = t.getUTCMonth() === 0 ? t.getUTCFullYear() - 1 : t.getUTCFullYear();
    days += daysInMonthUTC(py, pm);
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  const totalDays = Math.round((t - b) / 86400000);
  let next = new Date(Date.UTC(t.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate()));
  if (next <= t) next = new Date(Date.UTC(t.getUTCFullYear() + 1, b.getUTCMonth(), b.getUTCDate()));
  const daysToBirthday = Math.round((next - t) / 86400000);
  return { years, months, days, totalDays, daysToBirthday };
}

/** التاريخ الهجري (أم القرى) عبر Intl؛ يُعيد null إذا لم يدعمه المحرك. */
export function hijriParts(date) {
  try {
    const fmt = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC" });
    const parts = Object.fromEntries(fmt.formatToParts(toUTC(date)).filter((p) => p.type !== "literal").map((p) => [p.type, p.value]));
    const y = parseInt(String(parts.year).replace(/\D/g, ""), 10);
    const m = parseInt(parts.month, 10);
    const d = parseInt(parts.day, 10);
    if (!y || !m || !d) return null;
    return { year: y, month: m, day: d };
  } catch {
    return null;
  }
}

export const HIJRI_MONTHS = ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة", "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"];

/** عمر تقريبي بالسنوات الهجرية (السنة الهجرية ≈ 354.367 يوماً). */
export function hijriAgeFromDays(totalDays) {
  const y = Math.floor(totalDays / 354.367);
  const rem = totalDays - y * 354.367;
  const m = Math.floor(rem / 29.53);
  const d = Math.floor(rem - m * 29.53);
  return { years: y, months: m, days: d };
}

/* ------------------------------------------------------------------ */
/* بقية دول الخليج — مكافأة نهاية الخدمة                               */
/* ------------------------------------------------------------------ */

const dayBefore = (iso) => {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
};
const isoOf = (x) => toUTC(x).toISOString().slice(0, 10);

/** مدة الخدمة بالسنوات العشرية لجزء من الفترة يقع بين حدّين (شاملاً اليوم الأخير)، أو 0. */
function segmentYears(start, end, from, to) {
  const s = isoOf(start) > from ? isoOf(start) : from;
  const e = isoOf(end) < to ? isoOf(end) : to;
  if (e < s) return 0;
  const d = serviceDuration(s, e, 0);
  return d ? d.decimalYears : 0;
}

/**
 * قطر — المادة 54: أجر 21 يوماً (3 أسابيع) من الأجر الأساسي الأخير عن كل سنة كحد أدنى،
 * بعد سنة خدمة، بلا سقف ولا تخفيض عند الاستقالة. تسقط عند الفصل وفق المادة 61.
 */
export function qatarGratuity({ basicSalary, years, forfeited = false }) {
  const q = rules.qa.eos;
  const basic = Number(basicSalary) || 0;
  const y = Math.max(0, Number(years) || 0);
  const dailyWage = basic / q.daysPerMonth;
  const eligible = y >= q.minServiceYears && basic > 0 && !forfeited;
  const days = y * q.daysPerYear;
  const total = eligible ? days * dailyWage : 0;
  return { eligible, forfeited, dailyWage: r2(dailyWage), days: r2(days), total: r2(total) };
}

export const KW_REASONS = {
  employer: "إنهاء العقد من صاحب العمل أو انتهاء العقد محدد المدة",
  resignation: "استقالة العامل من عقد غير محدد المدة",
  marriage: "إنهاء العاملة العقد خلال سنة من الزواج",
  forfeit: "فصل وفق المادة 41/أ (خسارة جسيمة، غش، إفشاء أسرار)",
};

/**
 * الكويت — المادة 51/ب (الأجر الشهري): 15 يوماً عن كل سنة من أول 5 سنوات ثم أجر شهر عن كل سنة،
 * بسقف أجر 18 شهراً، على آخر أجر شامل. المادة 53: الاستقالة ⇒ لا شيء دون 3 سنوات، النصف حتى 5، الثلثان حتى 10، ثم كاملة.
 * الأجر اليومي = الشهري ÷ 26 (الممارسة المتبعة) أو ÷ 30.
 */
export function kuwaitIndemnity({ wage, years, reason = "employer", divisor }) {
  const k = rules.kw.eos;
  const w = Number(wage) || 0;
  const y = Math.max(0, Number(years) || 0);
  const div = Number(divisor) || k.divisor;
  const dailyWage = w / div;
  const firstYears = Math.min(y, k.firstYears);
  const secondYears = Math.max(0, y - k.firstYears);
  const firstAmount = firstYears * k.daysFirst * dailyWage;
  const secondAmount = secondYears * k.monthsAfter * w;
  const uncapped = firstAmount + secondAmount;
  const cap = k.capMonths * w;
  const gross = Math.min(uncapped, cap);
  let fraction = 1;
  if (reason === "forfeit") fraction = 0;
  else if (reason === "resignation") {
    const t = k.resignation.find((b) => y >= b.minYears && (b.maxYears === null || y < b.maxYears));
    fraction = t ? t.fraction : 1;
  }
  return {
    divisor: div,
    dailyWage: r2(dailyWage),
    firstYears: r2(firstYears),
    secondYears: r2(secondYears),
    firstAmount: r2(firstAmount),
    secondAmount: r2(secondAmount),
    cap: r2(cap),
    capped: uncapped > cap,
    gross: r2(gross),
    fraction: Math.round(fraction * 1000) / 1000,
    total: r2(gross * fraction),
  };
}

/**
 * عُمان — غير العمانيين: المادة 61 من قانون 53/2023 (أجر شهر أساسي عن كل سنة منذ 31/7/2023).
 * المدة قبل ذلك بأحكام القانون السابق وفق موقف وزارة العمل: 15 يوماً عن كل سنة من أول 3 سنوات خدمة ثم شهر.
 */
export function omanGratuity({ basicSalary, start, end }) {
  const o = rules.om.eos;
  const basic = Number(basicSalary) || 0;
  if (!start || !end || isoOf(end) < isoOf(start)) return null;
  const preYears = segmentYears(start, end, "1900-01-01", dayBefore(o.cutoff));
  const postYears = segmentYears(start, end, o.cutoff, "2999-12-31");
  const preMonths = Math.min(preYears, o.legacyFirstYears) * o.legacyMonthsFirst + Math.max(0, preYears - o.legacyFirstYears) * o.legacyMonthsAfter;
  const postMonths = postYears * o.currentMonthsPerYear;
  const months = preMonths + postMonths;
  const literalMonths = (preYears + postYears) * o.currentMonthsPerYear;
  return {
    preYears: r2(preYears),
    postYears: r2(postYears),
    preMonths: Math.round(preMonths * 1000) / 1000,
    postMonths: Math.round(postMonths * 1000) / 1000,
    preAmount: r2(preMonths * basic),
    postAmount: r2(postMonths * basic),
    total: r2(months * basic),
    literalTotal: r2(literalMonths * basic),
  };
}

/**
 * البحرين — غير البحرينيين: المادة 116 (والمادة 9 من القرار 109/2023): نصف شهر عن كل سنة من أول 3 سنوات ثم شهر،
 * على الأجر الأخير (الأساسي + العلاوة الاجتماعية)، بلا حد أدنى ولا سقف ولا تخفيض للاستقالة.
 * منذ 1/3/2024 تصرف هيئة التأمين الاجتماعي الجزء اللاحق، ويدفع صاحب العمل ما قبله.
 */
export function bahrainGratuity({ wage, start, end }) {
  const b = rules.bh.eos;
  const w = Number(wage) || 0;
  if (!start || !end || isoOf(end) < isoOf(start)) return null;
  const monthsFor = (y) => Math.min(y, b.firstYears) * b.monthsFirst + Math.max(0, y - b.firstYears) * b.monthsAfter;
  const totalYears = segmentYears(start, end, "1900-01-01", "2999-12-31");
  const employerYears = segmentYears(start, end, "1900-01-01", dayBefore(b.sioStart));
  const totalMonths = monthsFor(totalYears);
  const employerMonths = monthsFor(employerYears);
  return {
    years: r2(totalYears),
    employerYears: r2(employerYears),
    sioYears: r2(Math.max(0, totalYears - employerYears)),
    months: Math.round(totalMonths * 1000) / 1000,
    total: r2(totalMonths * w),
    employerAmount: r2(employerMonths * w),
    sioAmount: r2((totalMonths - employerMonths) * w),
  };
}

/* ------------------------------------------------------------------ */
/* الإجازات والإنذار والإنهاء — الإمارات والسعودية                     */
/* ------------------------------------------------------------------ */

/** يوزّع أيام الإجازة على الشرائح ويحسب المدفوع. */
function tierPay(days, tiers, daily) {
  let remaining = Math.max(0, Math.floor(Number(days) || 0));
  const rows = [];
  let paid = 0;
  for (const t of tiers) {
    const d = Math.min(remaining, t.days);
    const amount = d * daily * t.frac;
    rows.push({ days: d, frac: t.frac, amount: r2(amount) });
    paid += amount;
    remaining -= d;
  }
  return { rows, paid, over: remaining };
}

/** الإمارات — المادة 31: 90 يوماً لكل سنة خدمة بعد التجربة: 15 بأجر كامل، 30 بنصفه، 45 بلا أجر. */
export function uaeSickLeave({ wage, days, probation = false }) {
  const s = rules.ae.sickLeave;
  const w = Number(wage) || 0;
  const d = Math.max(0, Math.floor(Number(days) || 0));
  const daily = w / s.daysPerMonth;
  const counted = Math.min(d, s.maxDays);
  if (probation) return { probation: true, daily: r2(daily), rows: [], paid: 0, normal: r2(d * daily), deduction: r2(d * daily), exceeded: false };
  const t = tierPay(counted, s.tiers, daily);
  return { probation: false, daily: r2(daily), rows: t.rows, paid: r2(t.paid), normal: r2(counted * daily), deduction: r2(counted * daily - t.paid), exceeded: d > s.maxDays };
}

/** الإمارات — المادة 30: 60 يوماً (45 كامل + 15 نصف)، وإضافات اختيارية. */
export function uaeMaternity({ wage, extraUnpaidDays = 0, sickChild = false, sickChildUnpaid = false }) {
  const m = rules.ae.maternity;
  const w = Number(wage) || 0;
  const daily = w / m.daysPerMonth;
  const full = m.fullPayDays * daily;
  const half = m.halfPayDays * daily * 0.5;
  const extra = Math.min(Math.max(0, Math.floor(Number(extraUnpaidDays) || 0)), m.extraUnpaidMaxDays);
  const child = sickChild ? m.sickChildFullPayDays * daily : 0;
  const childUnpaid = sickChild && sickChildUnpaid ? m.sickChildUnpaidDays : 0;
  const totalDays = m.fullPayDays + m.halfPayDays + extra + (sickChild ? m.sickChildFullPayDays : 0) + childUnpaid;
  const paid = full + half + child;
  return { daily: r2(daily), full: r2(full), half: r2(half), extraUnpaidDays: extra, child: r2(child), childUnpaidDays: childUnpaid, totalDays, paid: r2(paid), normal: r2(totalDays * daily), deduction: r2(totalDays * daily - paid) };
}

/** الإمارات — المادة 43: بدل الإنذار = آخر أجر شامل عن المهلة أو الجزء غير المراعى منها. */
export function uaeNoticePay({ wage, noticeDays, servedDays = 0 }) {
  const n = rules.ae.notice;
  const w = Number(wage) || 0;
  const nd = Math.min(Math.max(Number(noticeDays) || n.minDays, n.minDays), n.maxDays);
  const served = Math.min(Math.max(0, Math.floor(Number(servedDays) || 0)), nd);
  const daily = w / n.daysPerMonth;
  const remaining = nd - served;
  return { noticeDays: nd, servedDays: served, remainingDays: remaining, daily: r2(daily), amount: r2(remaining * daily), adjusted: nd !== Number(noticeDays) };
}

/** الإمارات — المادة 9: الإخطار خلال فترة التجربة والتعويض عن مخالفته. */
export function uaeProbationNotice({ wage, who = "employer", servedDays = 0 }) {
  const n = rules.ae.notice;
  const days = who === "employer" ? n.probationEmployerDays : who === "to_uae_employer" ? n.probationToUaeEmployerDays : n.probationLeavingUaeDays;
  const daily = (Number(wage) || 0) / n.daysPerMonth;
  const remaining = Math.max(0, days - Math.max(0, Math.floor(Number(servedDays) || 0)));
  return { noticeDays: days, remainingDays: remaining, daily: r2(daily), amount: r2(remaining * daily) };
}

/** السعودية — المادة 117: خلال سنة تبدأ من أول إجازة مرضية: 30 كامل، 60 بثلاثة أرباع، 30 بلا أجر. */
export function ksaSickLeave({ wage, days }) {
  const s = rules.sa.sickLeave;
  const w = Number(wage) || 0;
  const d = Math.max(0, Math.floor(Number(days) || 0));
  const daily = w / s.daysPerMonth;
  const counted = Math.min(d, s.maxDays);
  const t = tierPay(counted, s.tiers, daily);
  return { daily: r2(daily), rows: t.rows, paid: r2(t.paid), normal: r2(counted * daily), deduction: r2(counted * daily - t.paid), exceeded: d > s.maxDays };
}

/** السعودية — المادة 77: 15 يوماً عن كل سنة (غير محدد المدة) أو أجر المدة الباقية (محدد)، بحد أدنى أجر شهرين. */
export function ksaArt77({ wage, type = "indefinite", years = 0, remainingDays = 0 }) {
  const a = rules.sa.art77;
  const w = Number(wage) || 0;
  const daily = w / a.daysPerMonth;
  const base = type === "fixed" ? Math.max(0, Number(remainingDays) || 0) * daily : Math.max(0, Number(years) || 0) * a.daysPerYear * daily;
  const minimum = a.minMonths * w;
  const total = Math.max(base, minimum);
  return { daily: r2(daily), base: r2(base), minimum: r2(minimum), minimumApplied: base < minimum, total: r2(total) };
}

/** السعودية — المادتان 75 و76: المهلة 30 (العامل) أو 60 (صاحب العمل) للأجر الشهري، و30 لغيره؛ والتعويض بالأجر الفعلي. */
export function ksaNotice({ wage, monthly = true, who = "employer", givenDays = 0 }) {
  const n = rules.sa.notice;
  const required = monthly ? (who === "employer" ? n.monthlyEmployerDays : n.monthlyWorkerDays) : n.notMonthlyDays;
  const given = Math.min(Math.max(0, Math.floor(Number(givenDays) || 0)), required);
  const daily = (Number(wage) || 0) / n.daysPerMonth;
  const unserved = required - given;
  return { requiredDays: required, givenDays: given, unservedDays: unserved, daily: r2(daily), amount: r2(unserved * daily), fullAmount: r2(required * daily) };
}

/** السعودية — المادة 107: أجر الساعة الفعلي + 50% من أجر الساعة الأساسي (صيغة وزارة الموارد البشرية). */
export function ksaOvertime({ basic, actual, hours }) {
  const o = rules.sa.overtime;
  const b = Number(basic) || 0;
  const a = Math.max(Number(actual) || 0, b);
  const h = Math.max(0, Number(hours) || 0);
  const hourlyActual = a / o.daysPerMonth / o.hoursPerDay;
  const hourlyBasic = b / o.daysPerMonth / o.hoursPerDay;
  const rate = hourlyActual + o.premium * hourlyBasic;
  return { hourlyActual: r2(hourlyActual), hourlyBasic: r2(hourlyBasic), premiumPerHour: r2(o.premium * hourlyBasic), rate: r2(rate), total: r2(rate * h), compLeaveHours: r2(h * o.compLeaveHoursPerOtHour) };
}

/** الإمارات — رمضان: تخفيض ساعتين يومياً (اللائحة م15/2)، وما زاد على الساعات المخفضة إضافي (استنتاج من م19/2). */
export function uaeRamadanOvertime({ basic, normalHours = 8, workedHours, days = 1, night = false, divisor }) {
  const o = rules.ae.overtime;
  const reduced = Math.max(0, (Number(normalHours) || o.hoursPerDay) - rules.ae.ramadan.reductionHoursPerDay);
  const worked = Math.max(0, Number(workedHours) || 0);
  const extraPerDay = Math.max(0, worked - reduced);
  const div = Number(divisor) || o.hoursPerDay;
  const hourly = (Number(basic) || 0) / o.daysPerMonth / div;
  const mult = night ? o.nightMultiplier : o.dayMultiplier;
  const perDay = extraPerDay * hourly * mult;
  const d = Math.max(0, Math.floor(Number(days) || 0));
  return { reducedHours: reduced, extraPerDay, hourly: r2(hourly), multiplier: mult, perDay: r2(perDay), total: r2(perDay * d), overLimit: extraPerDay > o.maxOvertimeHoursPerDay };
}

const addDaysUTC = (x, n) => {
  const d = toUTC(x);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + n));
};
const addMonthsUTC = (x, n) => {
  const d = toUTC(x);
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + n;
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(d.getUTCDate(), last)));
};
const daysBetween = (a, b) => Math.round((toUTC(b) - toUTC(a)) / 86400000);

/** السعودية — المادة 151: 12 أسبوعاً بأجر كامل، تبدأ قبل الموعد المرجح بأربعة أسابيع على الأكثر، و6 أسابيع بعد الوضع إلزامية. */
/** السعودية — تعويض الأمومة من التأمينات (م41–42): 3 أشهر بـ100% من متوسط الأجر الخاضع للاشتراك لمن لها 12 شهر اشتراك خلال 36، وإلا يدفع صاحب العمل 12 أسبوعاً. */
export function ksaMaternityPay({ contribMonths = 0, insuredWage = 0, wage = 0, sickChild = false } = {}) {
  const M = rules.sa.maternity, G = M.gosi;
  const w = Math.max(0, Number(wage) || 0);
  const iw = Math.min(G.wageCap, Math.max(0, Number(insuredWage) || w));
  const gosi = (Number(contribMonths) || 0) >= G.minContribMonths;
  if (gosi) {
    const months = G.months + (sickChild ? G.sickChildExtraMonths : 0);
    return { payer: "gosi", months, monthly: r2(iw * G.rate), total: r2(iw * G.rate * months), insuredWage: iw, capped: (Number(insuredWage) || w) > G.wageCap };
  }
  const days = M.weeks * 7 + (sickChild ? 30 : 0);
  return { payer: "employer", days, daily: r2(w / 30), total: r2((w / 30) * days), shortBy: G.minContribMonths - (Number(contribMonths) || 0) };
}

/** إجازة الوضع في قطر والكويت وعُمان والبحرين: التواريخ والأجر والتمديد بلا أجر وساعات الرضاعة وإجازة الأب. */
export function gccMaternityPlan({ country, due, start, wage = 0, serviceMonths = 12, extra = false } = {}) {
  const M = rules[country]?.maternity;
  if (!M || !due) return null;
  const earliest = addDaysUTC(due, -M.prenatalMax);
  let s = toUTC(start || due);
  const late = s > toUTC(due);
  if (late) s = toUTC(due);
  const tooEarly = s < earliest;
  if (tooEarly) s = earliest;
  const preDays = daysBetween(s, due);
  const postDays = M.days - preDays;
  const lastDay = addDaysUTC(s, M.days - 1);
  const back = addDaysUTC(s, M.days);
  const eligible = (Number(serviceMonths) || 0) >= M.serviceMinMonths;
  const daily = (Number(wage) || 0) / 30;
  const out = { country, start: isoOf(s), earliest: isoOf(earliest), tooEarly, late, preDays, postDays, days: M.days, lastDay: isoOf(lastDay), back: isoOf(back), eligible, daily: r2(daily), pay: eligible ? r2(daily * M.days) : 0, payer: M.payer };
  if (M.postnatalMin && postDays < M.postnatalMin) out.shortPost = M.postnatalMin - postDays;
  let backFinal = back;
  if (extra && M.extra) {
    const E = M.extra;
    const extraEnd = E.months ? addDaysUTC(addMonthsUTC(back, E.months), -1) : addDaysUTC(back, E.days - 1);
    backFinal = addDaysUTC(extraEnd, 1);
    out.extra = { type: E.type, days: E.days || null, months: E.months || null, from: isoOf(back), to: isoOf(extraEnd) };
  }
  if (M.postnatalBanDays) {
    const banEnd = addDaysUTC(due, M.postnatalBanDays - 1);
    out.banUntil = isoOf(banEnd);
    if (banEnd >= backFinal) {
      out.banUnpaidDays = daysBetween(backFinal, addDaysUTC(banEnd, 1));
      backFinal = addDaysUTC(banEnd, 1);
    }
  }
  out.returnDate = isoOf(backFinal);
  if (out.extra) out.extra.back = out.returnDate;
  out.nursing = M.nursing.map((n) => {
    if (n.from === "birth") return { hours: n.hours, to: isoOf(addDaysUTC(addMonthsUTC(due, n.toChildMonths), -1)) };
    return { hours: n.hours, to: n.months ? isoOf(addDaysUTC(addMonthsUTC(backFinal, n.months), -1)) : null };
  });
  out.nursing.forEach((n, i) => { n.from = i === 0 ? out.returnDate : isoOf(addDaysUTC(toUTC(out.nursing[i - 1].to), 1)); });
  out.paternity = M.paternityDays ? { days: M.paternityDays, until: M.paternityWindowDays ? isoOf(addDaysUTC(due, M.paternityWindowDays - 1)) : null } : null;
  return out;
}

export function ksaMaternityPlan({ due, start, wage = 0 }) {
  const m = rules.sa.maternity;
  const totalDays = m.weeks * 7;
  const earliest = addDaysUTC(due, -m.maxPreWeeks * 7);
  let s = toUTC(start || due);
  const late = s > toUTC(due);
  if (late) s = toUTC(due);
  const tooEarly = s < earliest;
  if (tooEarly) s = earliest;
  const preDays = daysBetween(s, due);
  const lastPaid = addDaysUTC(s, totalDays - 1);
  const back = addDaysUTC(s, totalDays);
  const mandatoryUntil = addDaysUTC(due, m.mandatoryPostWeeks * 7 - 1);
  const extendedBack = addMonthsUTC(back, m.unpaidExtensionMonths);
  const daily = (Number(wage) || 0) / 30;
  return {
    start: isoOf(s),
    earliest: isoOf(earliest),
    lastPaid: isoOf(lastPaid),
    back: isoOf(back),
    extendedBack: isoOf(extendedBack),
    mandatoryUntil: isoOf(mandatoryUntil),
    preDays,
    postDays: totalDays - preDays,
    totalDays,
    tooEarly,
    late,
    paid: r2(daily * totalDays),
  };
}

/* موعد الولادة وعمر الحمل (ACOG 700) وتواريخ إجازة الوضع في الدول الست */
const PREG_DAYS = { lmp: 280, conception: 266, ivf5: 261, ivf3: 263 };
const isoUTC0 = (d) => d.toISOString().slice(0, 10);
/**
 * موعد الولادة المتوقع: آخر دورة + 280 يوماً معدّلاً بفرق طول الدورة عن 28، أو الإخصاب + 266،
 * أو نقل أجنة اليوم الخامس + 261 واليوم الثالث + 263، أو موعد يحدده الطبيب. وعمر الحمل من «آخر دورة مكافئة» = الموعد − 280.
 */
export function pregnancyDueDate({ method = "lmp", date, cycle = 28, today = new Date() } = {}) {
  const d = utcDay(date);
  if (!d) return null;
  const c = Math.min(45, Math.max(21, Math.round(Number(cycle) || 28)));
  const edd = method === "due" ? d : plusDays(d, (PREG_DAYS[method] ?? 280) + (method === "lmp" ? c - 28 : 0));
  const lmp = plusDays(edd, -280);
  const t = utcDay(today instanceof Date ? today : String(today));
  const ga = Math.round((t - lmp) / 86400000);
  const at = (n) => isoUTC0(plusDays(lmp, n));
  return {
    edd: isoUTC0(edd), lmp: isoUTC0(lmp), cycle: c, gaDays: ga, weeks: Math.floor(ga / 7), days: ((ga % 7) + 7) % 7,
    daysLeft: Math.round((edd - t) / 86400000),
    trimester: ga < 0 ? 0 : ga < 98 ? 1 : ga < 196 ? 2 : 3,
    stage: ga < 0 ? "before" : ga > 294 ? "after" : "during",
    milestones: { t1End: at(97), t2End: at(195), earlyTerm: at(259), fullTerm: at(273), lateTerm: at(287), postTerm: at(294) },
  };
}
export const MATERNITY_COUNTRIES = ["sa", "ae", "qa", "kw", "bh", "om"];
/** أبكر بداية لإجازة الوضع، وتاريخ العودة إن بدأت في أبكر موعد أو يوم الموعد المتوقع، بحسب قانون كل دولة. */
export function maternityLeaveFromDue({ country = "sa", due } = {}) {
  const d = utcDay(due);
  if (!d) return null;
  if (country === "sa") {
    const M = rules.sa.maternity;
    const e = ksaMaternityPlan({ due, start: isoUTC0(plusDays(d, -M.maxPreWeeks * 7)) });
    const o = ksaMaternityPlan({ due, start: due });
    return { country, days: M.weeks * 7, preMax: M.maxPreWeeks * 7, earliest: e.start, backEarliest: e.back, backOnDue: o.back, mandatoryUntil: o.mandatoryUntil };
  }
  if (country === "ae") {
    const M = rules.ae.maternity;
    const days = M.fullPayDays + M.halfPayDays;
    const earliest = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 0));
    return { country, days, preMax: Math.round((d - earliest) / 86400000), earliest: isoUTC0(earliest), backEarliest: isoUTC0(plusDays(earliest, days)), backOnDue: isoUTC0(plusDays(d, days)) };
  }
  const M = rules[country]?.maternity;
  if (!M) return null;
  const e = gccMaternityPlan({ country, due, start: isoUTC0(plusDays(d, -M.prenatalMax)) });
  const o = gccMaternityPlan({ country, due, start: due });
  return { country, days: M.days, preMax: M.prenatalMax, earliest: e.start, backEarliest: e.returnDate, backOnDue: o.returnDate, serviceMinMonths: M.serviceMinMonths || 0, banUntil: o.banUntil || null };
}

/** شرائح تصاعدية: كل جزء من الاستهلاك بسعر شريحته. tiers: [[حد أعلى أو null, سعر], ...] */
function tierCost(q, tiers, rd = r2) {
  let left = Math.max(0, Number(q) || 0), prev = 0, cost = 0;
  const rows = [];
  for (const [cap, price] of tiers) {
    const top = cap === null ? Infinity : cap;
    const take = Math.min(left, top - prev);
    if (take > 0) { rows.push({ from: prev, to: cap, qty: r2(take), price, cost: rd(take * price) }); cost += take * price; left -= take; }
    prev = top;
    if (left <= 0) break;
  }
  return { cost, rows };
}
/**
 * فاتورة هيئة كهرباء ومياه دبي الشهرية: شرائح الكهرباء والمياه (بالمتر المكعب)، ورسم الوقود الشهري، ورسوم العدادات،
 * وضريبة 5% على بنود الهيئة، ثم الصرف الصحي لبلدية دبي بالفلس للغالون، ورسم السكن 5% من الإيجار السنوي ÷ 12 (يُعفى المواطن).
 * category: residential | national | commercial | industrial
 */
export function uaeDewaBill({ category = "residential", kwh = 0, m3 = 0, annualRent = 0, elecMeter = "1", waterMeter = "1", fuelElec = null, fuelWater = null, asOf = new Date() } = {}) {
  const D = rules.ae.dewa;
  const national = category === "national";
  const e = tierCost(kwh, D.electricity[category] || D.electricity.residential);
  const w = tierCost(m3, D.water[category] || D.water.residential);
  const fe = national && D.fuel.nationalExempt ? 0 : fuelElec === null || fuelElec === undefined || fuelElec === "" ? D.fuel.electricity : Number(fuelElec);
  const fw = national && D.fuel.nationalExempt ? 0 : fuelWater === null || fuelWater === undefined || fuelWater === "" ? D.fuel.water : Number(fuelWater);
  const fuelE = (Number(kwh) || 0) * fe, fuelW = (Number(m3) || 0) * fw;
  const meterE = kwh > 0 ? D.meters.electricity[String(elecMeter)] ?? D.meters.electricity["1"] : 0;
  const meterW = m3 > 0 ? D.meters.water[String(waterMeter)] ?? D.meters.water["1"] : 0;
  const dewa = e.cost + w.cost + fuelE + fuelW + meterE + meterW;
  const vat = dewa * D.vat;
  const day = isoUTC0(utcDay(asOf instanceof Date ? asOf : String(asOf)));
  let fils = 0;
  for (const [from, f] of D.sewerage.filsPerGallon) if (day >= from) fils = f;
  const sewer = (Number(m3) || 0) * D.sewerage.gallonsPerM3 * (fils / 100);
  const housing = national || category === "commercial" || category === "industrial" ? 0 : ((Number(annualRent) || 0) * D.housingFee.rate) / 12;
  const total = dewa + vat + sewer + housing;
  return {
    electricity: r2(e.cost), elecRows: e.rows, water: r2(w.cost), waterRows: w.rows, fuelElec: r2(fuelE), fuelWater: r2(fuelW), fuelRates: { electricity: fe, water: fw },
    meterElec: meterE, meterWater: meterW, dewa: r2(dewa), vat: r2(vat), sewerFils: fils, sewerPerM3: r2(D.sewerage.gallonsPerM3 * fils / 100), sewer: r2(sewer), housing: r2(housing), total: r2(total),
    perKwh: kwh > 0 ? r2((e.cost + fuelE) / kwh * 100) / 100 : null,
  };
}

const r3 = (x) => Math.round(x * 1000) / 1000;

/**
 * فاتورة هيئة الكهرباء والماء في البحرين الشهرية: القرار الوزاري 2/2025 (نافذ 1/1/2026) مع خفض شريحة 5,001–7,000 للمواطن إلى 16 فلساً.
 * الأسعار شاملة ضريبة القيمة المضافة (م8). رسم إداري دينار لكل حساب كهرباء وماء (م9)، ورسم الصرف 20% من قيمة الماء
 * لغير السكن الأول للمواطن، ورسوم البلدية يدخلها المستخدم. category: citizen | other | nonres
 */
export function bahrainEwaBill({ category = "citizen", kwh = 0, m3 = 0, municipal = 0 } = {}) {
  const E = rules.bh.ewa;
  const cat = E.electricity[category] ? category : "other";
  const k = Math.max(0, Number(kwh) || 0), w3 = Math.max(0, Number(m3) || 0);
  const e = tierCost(k, E.electricity[cat], r3);
  const w = tierCost(w3, E.water[cat], r3);
  const fixedElec = k > 0 ? E.fixed.electricity : 0, fixedWater = w3 > 0 ? E.fixed.water : 0;
  const sewer = w.cost * E.sewagePct[cat];
  const mun = Math.max(0, Number(municipal) || 0);
  const ewa = e.cost + w.cost + fixedElec + fixedWater;
  const full = k * E.electricity.other[0][1] + w3 * E.water.other[0][1];
  return {
    category: cat, electricity: r3(e.cost), elecRows: e.rows, water: r3(w.cost), waterRows: w.rows, fixedElec, fixedWater,
    sewagePct: E.sewagePct[cat], sewer: r3(sewer), municipal: r3(mun), ewa: r3(ewa), total: r3(ewa + sewer + mun),
    perKwh: k > 0 ? Math.round((e.cost / k) * 1e6) / 1e6 : null, unsubsidised: r3(full), support: cat === "citizen" ? r3(full - e.cost - w.cost) : 0,
  };
}

/**
 * فاتورة الكهرباء والماء في الكويت الشهرية: سعر ثابت للكيلوواط ساعة، والماء لكل 1,000 غالون إمبراطوري، حسب القطاع
 * (القانون 20/2016 وقرارات 2017؛ السكن الخاص على تعرفته القديمة). المواطن في السكن الاستثماري بتعرفة السكن الخاص لوحدة واحدة.
 * category: private | investment | kuwaitiInvestment | commercial | government | industrial | other ؛ waterUnit: gallons | m3
 */
export function kuwaitUtilityBill({ category = "investment", kwh = 0, water = 0, waterUnit = "gallons" } = {}) {
  const K = rules.kw.utility;
  const cat = category === "kuwaitiInvestment" ? "private" : K.electricity[category] !== undefined ? category : "investment";
  const k = Math.max(0, Number(kwh) || 0), q = Math.max(0, Number(water) || 0);
  const gallons = waterUnit === "m3" ? q * K.gallonsPerM3 : q;
  const pe = K.electricity[cat], pw = K.water[cat];
  const elec = k * pe, wat = (gallons / 1000) * pw;
  const realElec = k * K.costPerKwh;
  return {
    category: cat, priceKwh: pe, pricePer1000: pw, gallons: r2(gallons), m3: r2(gallons / K.gallonsPerM3),
    electricity: r3(elec), water: r3(wat), total: r3(elec + wat), realElec: r3(realElec), elecSupport: r3(Math.max(0, realElec - elec)),
  };
}

const vat2 = (x) => Math.round(x * 100 + 1e-6) / 100;

/**
 * فاتورة طاقة للتوزيع (أبوظبي والعين) الشهرية بتعرفة 2025: العتبة اليومية × أيام دورة الفوترة بالسعر الأخضر والزائد بالأحمر،
 * حسب المواطن أو الوافد والفيلا أو الشقة، أو سعر التجاري الموحد؛ ثم ضريبة 5% على الكهرباء والمياه،
 * ورسوم البلدية 5% من الإيجار السنوي ÷ 12 لغير المواطن. category: national | expat | commercial ؛ home: villa | flat
 */
export function abuDhabiUtilityBill({ category = "expat", home = "flat", kwh = 0, m3 = 0, days = 30, annualRent = 0 } = {}) {
  const T = rules.ae.adUtility;
  const d = Math.min(62, Math.max(1, Math.round(Number(days) || 30)));
  const k = Math.max(0, Number(kwh) || 0), w = Math.max(0, Number(m3) || 0);
  let e, wt, eCap = null, wCap = null;
  if (category === "commercial") {
    e = tierCost(k, [[null, T.commercial.electricity]]);
    wt = tierCost(w, [[null, T.commercial.water]]);
  } else {
    const R = T.residential[category] || T.residential.expat;
    const th = R.thresholds[home] || R.thresholds.flat;
    eCap = th.kwhPerDay * d;
    wCap = (th.litresPerDay * d) / 1000;
    e = tierCost(k, [[eCap, R.electricity[0]], [null, R.electricity[1]]]);
    wt = tierCost(w, [[wCap, R.water[0]], [null, R.water[1]]]);
  }
  const utilities = e.cost + wt.cost;
  const vat = vat2(utilities * T.vat);
  const municipality = category === "national" ? 0 : r2((Math.max(0, Number(annualRent) || 0) * T.municipalityRate) / 12);
  return {
    category, home, days: d, eCap, wCap, electricity: r2(e.cost), elecRows: e.rows, water: r2(wt.cost), waterRows: wt.rows,
    utilities: r2(utilities), vat, utilitiesTotal: r2(utilities + vat), municipality, total: r2(utilities + vat + municipality),
    over: { kwh: eCap === null ? 0 : r2(Math.max(0, k - eCap)), m3: wCap === null ? 0 : r2(Math.max(0, w - wCap)) },
  };
}

/**
 * فاتورة الاتحاد للماء والكهرباء (عجمان وأم القيوين ورأس الخيمة والفجيرة): شرائح الكهرباء مع الرسم الإضافي (5 فلوس، و4 للصناعي)،
 * وشرائح المياه بالمتر المكعب، والمواطن 7.5 فلس و3.3 درهم، ثم ضريبة 5%، وخانة لرسوم أخرى إن وُجدت.
 * category: national | expat | commercial | industrial | government
 */
export function etihadWeBill({ category = "expat", kwh = 0, m3 = 0, other = 0 } = {}) {
  const T = rules.ae.etihadWe;
  const cat = T.electricity[category] ? category : "expat";
  const k = Math.max(0, Number(kwh) || 0), w = Math.max(0, Number(m3) || 0);
  const e = tierCost(k, T.electricity[cat]);
  const sur = k * T.surcharge[cat];
  const wt = tierCost(w, T.water[cat]);
  const base = e.cost + sur + wt.cost;
  const vat = vat2(base * T.vat);
  const o = Math.max(0, Number(other) || 0);
  return {
    category: cat, electricity: r2(e.cost), elecRows: e.rows, surchargeRate: T.surcharge[cat], surcharge: r2(sur), water: r2(wt.cost), waterRows: wt.rows,
    base: r2(base), vat, other: r2(o), total: r2(base + vat + o), perKwh: k > 0 ? Math.round(((e.cost + sur) / k) * 1e6) / 1e6 : null,
  };
}

/**
 * مقارنة فاتورة الكهرباء والمياه لنفس الاستهلاك عند سبع جهات خليجية (دبي، أبوظبي، الاتحاد، السعودية، البحرين، الكويت)،
 * بالعملة المحلية وبالدرهم، دون الرسوم المرتبطة بالإيجار (رسم السكن في دبي والبلدية في أبوظبي والبحرين).
 * who: expat | national ؛ home: flat | villa (يؤثر على حزمة أبوظبي فقط)
 */
export function gccUtilityCompare({ kwh = 0, m3 = 0, who = "expat", home = "flat", asOf = new Date() } = {}) {
  const nat = who === "national";
  const aedPer = rules.gcc.fx.aedPer;
  const k = Math.max(0, Number(kwh) || 0), w = Math.max(0, Number(m3) || 0);
  const dewa = uaeDewaBill({ category: nat ? "national" : "residential", kwh: k, m3: w, annualRent: 0, asOf });
  const ad = abuDhabiUtilityBill({ category: nat ? "national" : "expat", home, kwh: k, m3: w, days: 30, annualRent: 0 });
  const et = etihadWeBill({ category: nat ? "national" : "expat", kwh: k, m3: w });
  const se = ksaElectricityBill({ kwh: k, sector: "residential", tariff: "old" });
  const sw = ksaWaterBill({ m3: w, sector: "residential", tariff: "current" });
  const bh = bahrainEwaBill({ category: nat ? "citizen" : "other", kwh: k, m3: w });
  const kw = kuwaitUtilityBill({ category: nat ? "private" : "investment", kwh: k, water: w, waterUnit: "m3" });
  const rows = [
    { id: "dewa", cur: "AED", local: dewa.total, elec: dewa.electricity + dewa.fuelElec },
    { id: "abudhabi", cur: "AED", local: ad.utilitiesTotal, elec: ad.electricity },
    { id: "etihadwe", cur: "AED", local: et.total, elec: et.electricity + et.surcharge },
    { id: "ksa", cur: "SAR", local: r2(se.total + (sw ? sw.total : 0)), elec: se.consumption },
    { id: "bahrain", cur: "BHD", local: bh.total, elec: bh.electricity },
    { id: "kuwait", cur: "KWD", local: kw.total, elec: kw.electricity },
  ].map((x) => ({ ...x, aed: r2(x.local * aedPer[x.cur]), perKwhAed: k > 0 ? Math.round((x.elec * aedPer[x.cur] / k) * 1e4) / 1e4 : null }));
  rows.sort((a, b) => a.aed - b.aed);
  return { kwh: k, m3: w, who, home, rows, cheapest: rows[0], dearest: rows[rows.length - 1] };
}

/** أسعار الوقود الشهرية في الإمارات: كلفة تعبئة الخزان وكلفة الوقود الشهرية من المسافة والاستهلاك، ومقارنة بالشهر السابق. */
export function uaeFuelCost({ fuel = "special95", tank = 60, km = 0, per100 = 8, month = null } = {}) {
  const F = rules.ae.fuel;
  const keys = Object.keys(F.months).sort();
  const m = month && F.months[month] ? month : F.current;
  const i = keys.indexOf(m);
  const prevKey = i > 0 ? keys[i - 1] : null;
  const price = F.months[m][fuel];
  if (price === undefined) return null;
  const prev = prevKey ? F.months[prevKey][fuel] : null;
  const t = Math.max(0, Number(tank) || 0), d = Math.max(0, Number(km) || 0), c = Math.max(0, Number(per100) || 0);
  const litres = (d * c) / 100;
  return {
    month: m, prevMonth: prevKey, price, prev, change: prev === null ? null : r2(price - prev), changePct: prev ? r2(((price - prev) / prev) * 100) : null,
    tankCost: r2(t * price), tankPrev: prev === null ? null : r2(t * prev), litres: r2(litres), monthly: r2(litres * price), yearly: r2(litres * price * 12),
    all: Object.fromEntries(F.keys.map((k) => [k, { price: F.months[m][k], prev: prevKey ? F.months[prevKey][k] : null, tank: r2(t * F.months[m][k]) }])),
    history: keys.map((k) => ({ month: k, ...F.months[k] })),
  };
}

/** أسعار الوقود في السعودية (أرامكو): كلفة تعبئة الخزان والوقود الشهري. */
export function ksaFuelCost({ fuel = "g91", tank = 60, km = 0, per100 = 8 } = {}) {
  const F = rules.sa.fuel;
  const price = F.prices[fuel];
  if (price === undefined) return null;
  const t = Math.max(0, Number(tank) || 0), d = Math.max(0, Number(km) || 0), c = Math.max(0, Number(per100) || 0);
  const litres = (d * c) / 100;
  return { price, tankCost: r2(t * price), litres: r2(litres), monthly: r2(litres * price), yearly: r2(litres * price * 12), all: Object.fromEntries(["g91", "g95", "diesel"].map((k) => [k, { price: F.prices[k], tank: r2(t * F.prices[k]) }])) };
}

/** كلفة الوقود بأسعار دولة خليجية من rules.<cc>.fuel: شهرية (months وcurrent) أو ثابتة (prices)، مع تعبئة الخزان والكلفة الشهرية والسنوية ومقارنة الأنواع. */
export function gccFuelCost({ country = "qa", fuel = null, tank = 60, km = 0, per100 = 8, month = null } = {}) {
  const F = rules[country] && rules[country].fuel;
  if (!F) return null;
  const rd = F.decimals === 3 ? (x) => Math.round(x * 1000) / 1000 : r2;
  const keys = F.months ? Object.keys(F.months).sort() : [];
  const m = F.months ? (month && F.months[month] ? month : F.current) : null;
  const i = keys.indexOf(m);
  const prevKey = i > 0 ? keys[i - 1] : null;
  const P = F.months ? F.months[m] : F.prices;
  const Q = prevKey ? F.months[prevKey] : null;
  const f = fuel || F.keys[0];
  const price = P[f];
  if (price === undefined) return null;
  const prev = Q ? Q[f] : null;
  const t = Math.max(0, Number(tank) || 0), d = Math.max(0, Number(km) || 0), c = Math.max(0, Number(per100) || 0);
  const litres = (d * c) / 100;
  return {
    country, fuel: f, month: m, prevMonth: prevKey, price, prev, change: prev === null ? null : rd(price - prev), changePct: prev ? r2(((price - prev) / prev) * 100) : null,
    tankCost: rd(t * price), tankPrev: prev === null ? null : rd(t * prev), litres: r2(litres), monthly: rd(litres * price), yearly: rd(litres * price * 12),
    all: Object.fromEntries(F.keys.map((k) => [k, { price: P[k], prev: Q ? Q[k] : null, tank: rd(t * P[k]) }])),
    history: keys.map((k) => ({ month: k, ...F.months[k] })),
  };
}

/** أنواع الوقود المتقابلة بين دول الخليج: 91 و95 و98 والديزل. */
export const GCC_FUEL_GRADES = {
  ae: { 91: "eplus91", 95: "special95", 98: "super98", diesel: "diesel" },
  sa: { 91: "g91", 95: "g95", 98: "g98", diesel: "diesel" },
  qa: { 91: "premium91", 95: "super95", diesel: "diesel" },
  om: { 91: "m91", 95: "m95", 98: "ultimax98", diesel: "diesel" },
  kw: { 91: "g91", 95: "g95", 98: "ultra98", diesel: "diesel" },
  bh: { 91: "jayyid91", 95: "mumtaz95", 98: "super98", diesel: "diesel" },
};

/** مقارنة سعر لتر الوقود وتعبئة الخزان في الدول الست بالعملة المحلية وبالدرهم والدولار، مرتبة من الأرخص. */
export function gccFuelCompare({ grade = "95", tank = 60 } = {}) {
  const fx = rules.gcc.fx;
  const t = Math.max(0, Number(tank) || 0);
  const rows = [];
  for (const [c, map] of Object.entries(GCC_FUEL_GRADES)) {
    const key = map[grade];
    const F = rules[c] && rules[c].fuel;
    if (!key || !F) continue;
    const P = F.months ? F.months[F.current] : F.prices;
    const local = P && P[key];
    if (local === undefined) continue;
    const cur = rules[c].currency;
    const aed = local * fx.aedPer[cur];
    rows.push({ country: c, key, local, cur, asOf: (F.g98 && key === (F.g98.key || "g98") && F.g98.month) || (F.dieselMonthly && key === "diesel" && F.dieselMonthly.month) || F.current || F.period || F.since || null, aed: r3(aed), usd: r3(aed / fx.usdAed), tankLocal: r3(local * t), tankAed: r2(aed * t), tankUsd: r2((aed * t) / fx.usdAed) });
  }
  rows.sort((a, b) => a.aed - b.aed);
  const max = rows.length ? rows[rows.length - 1].tankAed : 0;
  rows.forEach((x) => (x.saveVsMax = r2(max - x.tankAed)));
  return { grade, tank: t, rows, cheapest: rows[0] || null, dearest: rows[rows.length - 1] || null };
}

/** كلفة سالك الشهرية بالتعرفة المتغيرة: الذروة 6 دراهم والذروة المنخفضة 4 والأحد 4 والليل مجاناً، مع ضريبة 5% منذ 1 يونيو 2026. */
export function uaeSalikCost({ peakPerDay = 0, lowPerDay = 0, workdays = 5, sundayPerWeek = 0, asOf = new Date() } = {}) {
  const S = rules.ae.salik;
  const day = isoUTC0(utcDay(asOf instanceof Date ? asOf : String(asOf)));
  const vat = day >= S.vatFrom ? S.vat : 0;
  const k = 1 + vat;
  const p = Math.max(0, Number(peakPerDay) || 0), l = Math.max(0, Number(lowPerDay) || 0), w = Math.min(6, Math.max(0, Number(workdays) || 0)), su = Math.max(0, Number(sundayPerWeek) || 0);
  const weekly = (p * S.rates.peak + l * S.rates.low) * w + su * S.rates.sunday;
  const crossings = (p + l) * w + su;
  return {
    vat, peak: r2(S.rates.peak * k), low: r2(S.rates.low * k), sunday: r2(S.rates.sunday * k),
    daily: r2((p * S.rates.peak + l * S.rates.low) * k), weekly: r2(weekly * k), monthly: r2(weekly * k * S.weeksPerMonth), yearly: r2(weekly * k * 52),
    crossingsMonthly: Math.round(crossings * S.weeksPerMonth), vatMonthly: r2(weekly * vat * S.weeksPerMonth),
  };
}

/** كلفة درب أبوظبي: 4 دراهم لكل عبور في الذروة (7–9 صباحاً و3–7 مساءً، الإثنين–السبت)، ومجاناً في غيرها والأحد والعطل، وبلا حد يومي أو شهري منذ 1 سبتمبر 2025. */
export function abuDhabiDarbCost({ crossingsPerDay = 0, days = 5 } = {}) {
  const D = rules.ae.darb;
  const c = Math.max(0, Number(crossingsPerDay) || 0), d = Math.min(6, Math.max(0, Number(days) || 0));
  const daily = c * D.fee, weekly = daily * d;
  return { fee: D.fee, daily: r2(daily), weekly: r2(weekly), monthly: r2(weekly * D.weeksPerMonth), yearly: r2(weekly * 52), crossingsMonthly: Math.round(c * d * D.weeksPerMonth) };
}

/** يزيح تاريخ ISO بعدد من الأيام ويعيده ISO. */
export function shiftDate(iso, days) {
  return isoOf(addDaysUTC(iso, days));
}

/** يزيح تاريخ ISO بعدد من الأشهر (مع ضبط نهاية الشهر) ويعيده ISO. */
export function shiftMonths(iso, months) {
  return isoOf(addMonthsUTC(iso, months));
}

/* ------------------------------------------------------------------ */
/* التحويل بين التقويمين والفرق بين تاريخين                            */
/* ------------------------------------------------------------------ */

/** هجري (أم القرى) → ميلادي ISO. يعيد null إذا كان اليوم غير موجود في ذلك الشهر أو خارج نطاق التقويم. */
export function hijriToGregorian({ year, month, day }) {
  const y = Number(year), m = Number(month), d = Number(day);
  if (!(y >= 1300 && y <= 1600 && m >= 1 && m <= 12 && d >= 1 && d <= 30)) return null;
  const epoch = Date.UTC(622, 6, 19); // 1 محرم 1هـ ≈ 19 يوليو 622م (ميلادي ممتد)
  const guess = epoch + Math.round((y - 1) * 354.36667 + (m - 1) * 29.530589 + (d - 1)) * 86400000;
  for (let off = 0; off <= 45; off++) {
    for (const s of off ? [off, -off] : [0]) {
      const t = new Date(guess + s * 86400000);
      const h = hijriParts(t);
      if (h && h.year === y && h.month === m && h.day === d) return isoOf(t);
    }
  }
  return null;
}

/** عدد أيام الشهر الهجري (29 أو 30) وفق أم القرى. */
export function hijriMonthLength(year, month) {
  return hijriToGregorian({ year, month, day: 30 }) ? 30 : hijriToGregorian({ year, month, day: 29 }) ? 29 : null;
}

export const WEEKDAYS_AR = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
export const WEEKENDS = { "fri-sat": [5, 6], "sat-sun": [6, 0], fri: [5], sun: [0], none: [] };

/** الفرق بين تاريخين: أيام كلية، وسنوات/أشهر/أيام، وأيام العمل بعد استبعاد عطلة نهاية الأسبوع. */
export function dateDiff({ start, end, inclusive = false, weekend = "fri-sat" }) {
  const s = toUTC(start), e = toUTC(end);
  if (isNaN(s) || isNaN(e)) return null;
  const sign = e < s ? -1 : 1;
  const a = sign > 0 ? s : e, b = sign > 0 ? e : s;
  const bEff = inclusive ? new Date(b.getTime() + 86400000) : b;
  const total = Math.round((bEff - a) / 86400000);
  const ymd = ageCalc({ birth: a, asOf: bEff }) || { years: 0, months: 0, days: 0 };
  const off = WEEKENDS[weekend] || [];
  let work = 0;
  const full = Math.floor(total / 7);
  work += full * (7 - off.length);
  for (let i = full * 7; i < total; i++) {
    const wd = new Date(a.getTime() + i * 86400000).getUTCDay();
    if (!off.includes(wd)) work++;
  }
  return { sign, total, weeks: Math.floor(total / 7), restDays: total % 7, years: ymd.years, months: ymd.months, days: ymd.days, workDays: work, startWeekday: WEEKDAYS_AR[s.getUTCDay()], endWeekday: WEEKDAYS_AR[e.getUTCDay()] };
}

/* ------------------------------------------------------------------ */
/* معاش التقاعد — السعودية (التأمينات) والإمارات (الهيئة العامة للمعاشات) */
/* ------------------------------------------------------------------ */

const yearsBetween = (a, b) => (toUTC(b) - toUTC(a)) / (365.2425 * 86400000);
const monthsFromDur = (d, roundDays) => (d ? d.years * 12 + d.months + (d.days >= roundDays ? 1 : 0) : 0);

/** تاريخ بلوغ عمر هجري معيّن (أم القرى)، مع بديل تقريبي إن لم يدعم المحرك التقويم. */
function hijriBirthdayAt(birth, years) {
  const h = hijriParts(toUTC(birth));
  if (h) {
    const y = h.year + years;
    for (const day of [h.day, 29, 28]) {
      if (day > h.day) continue;
      const iso = hijriToGregorian({ year: y, month: h.month, day });
      if (iso) return iso;
    }
  }
  return isoOf(addDaysUTC(birth, Math.round(years * 354.367)));
}

/** السعودية — معاش التقاعد في النظامين القديم والجديد، مع الفئة الانتقالية. */
export function ksaPension({ system = "legacy", birth, start, end, gapMonths = 0, avgWage }) {
  const P = rules.sa.pension;
  const avg = Math.max(0, Number(avgWage) || 0);
  const dur = serviceDuration(start, end, 0);
  if (!dur || !birth) return null;
  const months = Math.max(0, monthsFromDur(dur, P.legacy.daysToCountAsMonth) - Math.max(0, Math.floor(Number(gapMonths) || 0)));
  const ageAtEnd = yearsBetween(birth, end);
  const out = { system, months, years: r2(months / 12), ageAtEnd: r2(ageAtEnd) };

  if (system === "new") {
    const N = P.new;
    const normalDate = isoOf(addMonthsUTC(birth, N.retirementAge * 12));
    const earliestEarly = isoOf(addMonthsUTC(birth, N.retirementAge * 12 - N.earlyMaxMonthsBefore));
    const e = toUTC(end);
    const atNormal = e >= toUTC(normalDate);
    const base = Math.min(N.accrualPerYear * avg * (months / 12), N.maxPct * avg);
    let status = "none", reduction = 0, deferral = 0, minimum = null;
    if (atNormal && months >= N.minMonths) {
      status = "normal";
      const after = Math.max(0, Math.floor((e - toUTC(normalDate)) / (30.436875 * 86400000)));
      deferral = N.deferralIncreasePerYear * (after / 12);
      const m = Math.min(months, N.minPensionFullMonths);
      minimum = N.minPensionFull - (N.minPensionFullMonths - m) * ((N.minPensionFull - N.minPensionFloor) / (N.minPensionFullMonths - N.minPensionFloorMonths));
    } else if (!atNormal && months >= N.earlyMinMonths && e >= toUTC(earliestEarly)) {
      status = "early";
      const to65 = Math.max(0, Math.ceil((toUTC(normalDate) - e) / (30.436875 * 86400000)));
      const short = Math.max(0, N.earlyReferenceMonths - months);
      reduction = N.earlyReductionPerYear * (Math.min(to65, short) / 12);
    }
    let pension = 0;
    if (status !== "none") {
      pension = base * (1 - reduction) * (1 + deferral);
      if (minimum && pension < minimum) pension = minimum;
    }
    return Object.assign(out, {
      status, normalDate, earliestEarly, base: r2(base), reduction: Math.round(reduction * 10000) / 10000, deferral: Math.round(deferral * 10000) / 10000,
      minimum: minimum === null ? null : r2(minimum), pension: r2(pension), pct: avg ? Math.round((pension / avg) * 10000) / 100 : 0,
      earlyMonthsNeeded: N.earlyMinMonths, minMonths: N.minMonths,
    });
  }

  // النظام القديم (ومنه الفئة الانتقالية)
  const L = P.legacy, T = P.transitional;
  const eff = T.effective;
  const ageOnEff = yearsBetween(birth, eff);
  const durEff = toUTC(start) < toUTC(eff) ? serviceDuration(start, eff, 0) : null;
  const monthsOnEff = durEff ? monthsFromDur(durEff, L.daysToCountAsMonth) : 0;
  const transitional = ageOnEff < T.affectedIfAgeBelow && monthsOnEff < T.affectedIfMonthsBelow;
  let normalDate, earlyMonthsNeeded;
  if (transitional) {
    const row = T.ageTable.find(([a, b]) => ageOnEff >= a && ageOnEff < b) || T.ageTable[0];
    normalDate = isoOf(addMonthsUTC(birth, row[2]));
    const er = T.earlyTable.find(([a, b]) => monthsOnEff >= a && monthsOnEff < b);
    earlyMonthsNeeded = er ? er[2] : L.earlyMinMonths;
  } else {
    normalDate = hijriBirthdayAt(birth, L.retirementAgeHijri);
    earlyMonthsNeeded = L.earlyMinMonths;
  }
  const e = toUTC(end);
  let status = "none";
  if (e >= toUTC(normalDate) && months >= L.minMonths) status = "normal";
  else if (months >= earlyMonthsNeeded) status = "early";
  const raw = avg * (Math.min(months, L.divisorMonths) / L.divisorMonths);
  let pension = 0;
  if (status !== "none") pension = Math.max(Math.min(raw, L.maxPct * avg), L.minPension);
  const lumpSum = status === "none" ? avg * (Math.min(months, 60) * L.lumpSumPctFirst60 + Math.max(0, months - 60) * L.lumpSumPctAfter60) : 0;
  return Object.assign(out, {
    status, transitional, ageOnEff: r2(ageOnEff), monthsOnEff, normalDate, earlyMonthsNeeded, minMonths: L.minMonths,
    base: r2(Math.min(raw, avg)), minimum: L.minPension, pension: r2(pension), pct: avg ? Math.round((pension / avg) * 10000) / 100 : 0, lumpSum: r2(lumpSum),
  });
}

/**
 * السعودية — سن التقاعد وتاريخه في التأمينات (والتقاعد المدني المشمول بالجداول الانتقالية):
 * المشترك الجديد (أول اشتراك من 3/7/2024): 65 ميلادية، والمبكر 360 شهراً مع بلوغ 55.
 * المشترك السابق غير المشمول: 60 هجرية، والمبكر 300 شهر بأي سن.
 * المشمول بالتعديلات (عمره في 3/7/2024 دون 48.5 ومدته دون 240 شهراً): السن من الجدول (58 و4 أشهر – 65)، والمبكر 300–360 شهراً.
 * monthsAtEff: أشهر الاشتراك في 3/7/2024 إن عرفها المستخدم؛ وإلا تُحسب من تاريخ البدء ناقص gapMonths.
 */
export function ksaRetirementAge({ birth, start, newMember = null, monthsAtEff = null, gapMonths = 0 }) {
  const P = rules.sa.pension;
  const L = P.legacy, T = P.transitional, N = P.new;
  if (!birth || !start || isNaN(toUTC(birth)) || isNaN(toUTC(start))) return null;
  const eff = T.effective;
  const gaps = Math.max(0, Math.floor(Number(gapMonths) || 0));
  const isNew = newMember === null ? toUTC(start) >= toUTC(eff) : !!newMember;
  const addM = (iso, m) => isoOf(addMonthsUTC(iso, m));
  const out = { isNew, ageOnEff: null, monthsOnEff: null };
  if (isNew) {
    const normalDate = addM(birth, N.retirementAge * 12);
    const earlyAgeDate = addM(birth, N.retirementAge * 12 - N.earlyMaxMonthsBefore);
    const earlyServiceDate = addM(start, N.earlyMinMonths + gaps);
    const earlyDate = toUTC(earlyServiceDate) > toUTC(earlyAgeDate) ? earlyServiceDate : earlyAgeDate;
    return Object.assign(out, {
      category: "new", normalAgeMonths: N.retirementAge * 12, normalDate, minMonths: N.minMonths,
      earlyMonthsNeeded: N.earlyMinMonths, earlyMinAgeMonths: N.retirementAge * 12 - N.earlyMaxMonthsBefore,
      earlyDate: toUTC(earlyDate) < toUTC(normalDate) ? earlyDate : null, earlyReductionPerYear: N.earlyReductionPerYear,
    });
  }
  const ageOnEff = yearsBetween(birth, eff);
  let months = monthsAtEff;
  if (months === null || months === undefined || months === "" || isNaN(Number(months))) {
    const dur = toUTC(start) < toUTC(eff) ? serviceDuration(start, addDaysUTC(eff, -1), 0) : null;
    months = Math.max(0, monthsFromDur(dur, L.daysToCountAsMonth) - gaps);
  } else months = Math.max(0, Math.floor(Number(months)));
  out.ageOnEff = r2(ageOnEff);
  out.monthsOnEff = months;
  const transitional = ageOnEff < T.affectedIfAgeBelow && months < T.affectedIfMonthsBelow;
  let normalDate, normalAgeMonths = null, earlyMonthsNeeded;
  if (transitional) {
    const row = T.ageTable.find(([a, b]) => ageOnEff >= a && ageOnEff < b) || T.ageTable[0];
    normalAgeMonths = row[2];
    normalDate = addM(birth, row[2]);
    const er = T.earlyTable.find(([a, b]) => months >= a && months < b);
    earlyMonthsNeeded = er ? er[2] : L.earlyMinMonths;
  } else {
    normalDate = hijriBirthdayAt(birth, L.retirementAgeHijri);
    earlyMonthsNeeded = L.earlyMinMonths;
  }
  // تاريخ بلوغ مدة المبكر إن استمر الاشتراك دون انقطاع من 3/7/2024
  const remaining = Math.max(0, earlyMonthsNeeded - months);
  const earlyDate = addM(toUTC(start) > toUTC(eff) ? start : eff, remaining);
  return Object.assign(out, {
    category: transitional ? "transitional" : "legacy", normalAgeMonths, normalDate, minMonths: L.minMonths,
    earlyMonthsNeeded, earlyMinAgeMonths: null, earlyDate: toUTC(earlyDate) < toUTC(normalDate) ? earlyDate : null, earlyReductionPerYear: 0,
  });
}

/** السعودية — ساند: 60% من متوسط آخر 24 شهراً للأشهر الثلاثة الأولى (بحد 9,000)، ثم 50% (بحد 7,500)، حتى 12 شهراً. */
export function ksaSaned({ avgWage, months = 12 }) {
  const S = rules.sa.saned;
  const avg = Math.max(0, Number(avgWage) || 0);
  const n = Math.min(Math.max(0, Math.floor(Number(months) || 0)), S.maxMonths);
  const first = Math.min(avg * S.pctFirst3, S.capFirst3);
  const after = Math.min(avg * S.pctAfter3, S.capAfter3);
  const m1 = Math.min(n, 3), m2 = Math.max(0, n - 3);
  return { first: r2(first), after: r2(after), monthsFirst: m1, monthsAfter: m2, total: r2(m1 * first + m2 * after), cappedFirst: avg * S.pctFirst3 > S.capFirst3, cappedAfter: avg * S.pctAfter3 > S.capAfter3 };
}

/** الإمارات — معاش المواطن (الهيئة العامة للمعاشات): القانون الجديد 57/2023 أو القانون 7/1999. */
export function uaePension({ birth, firstReg, end, avgSalary, gender = "m" }) {
  const A = rules.ae.pension;
  const avg = Math.max(0, Number(avgSalary) || 0);
  const dur = serviceDuration(firstReg, end, 0);
  if (!dur || !birth) return null;
  const isNew = toUTC(firstReg) >= toUTC(A.new.from);
  const L = isNew ? A.new : A.legacy;
  const months = isNew ? monthsFromDur(dur, 1) : dur.years * 12 + dur.months + dur.days / 30;
  const years = months / 12;
  const age = yearsBetween(birth, end);
  let pct = 0;
  if (isNew) pct = Math.min(Math.min(years, L.breakYears) * L.accrualUpTo30 + Math.max(0, years - L.breakYears) * L.accrualOver30, L.maxPct);
  else if (years >= L.baseYears) pct = Math.min(L.basePct + (years - L.baseYears) * L.stepPct, L.maxPct);
  let status = "none", resignAge = null;
  if (age >= L.retirementAge && years >= L.minYears) status = "normal";
  else if (isNew && years >= L.earlyYears && age >= L.earlyAge) status = "early";
  else if (!isNew) {
    resignAge = toUTC(firstReg) < toUTC(L.cutoff2007) ? L.resignAgeBefore2007 : gender === "f" ? L.resignAgeWomen : L.resignAgeMenAfter2007;
    if (years >= L.resignYears && age >= resignAge) status = "early";
    else if (years >= L.resignYears) status = "deferred";
  }
  let pension = status === "normal" || status === "early" ? avg * pct : 0;
  let topUp = 0;
  if (isNew && pension > 0 && pension < L.minPension) {
    topUp = L.minPension - pension;
    pension = L.minPension;
  }
  const g = L.gratuity;
  const gratuity = (status === "none" || status === "deferred") && years >= 1 ? avg * (Math.min(years, 5) * g[0] + Math.min(Math.max(years - 5, 0), 5) * g[1] + Math.max(years - 10, 0) * g[2]) : 0;
  const bonusOver35 = years > 35 && (status === "normal" || status === "early") ? avg * 3 * Math.floor(years - 35) : 0;
  const contribSalary = isNew ? Math.min(Math.max(avg, L.salaryMin), L.salaryMax) : Math.min(avg, L.salaryMax);
  return {
    law: isNew ? "new" : "legacy", months: r2(months), years: r2(years), age: r2(age), pct: Math.round(pct * 10000) / 100, status, resignAge,
    pension: r2(pension), topUp: r2(topUp), gratuity: r2(gratuity), bonusOver35: r2(bonusOver35),
    employeeContribution: r2(contribSalary * L.contribEmployee),
  };
}

/* ------------------------------------------------------------------ */
/* الإجازة السنوية والمرضية — قطر والكويت وعُمان والبحرين              */
/* ------------------------------------------------------------------ */

/** رصيد الإجازة السنوية المستحق عن مدة الخدمة، ناقص المستخدم. */
export function gccLeaveBalance({ country, start, end, taken = 0 }) {
  const R = rules[country].annualLeave;
  const d = serviceDuration(start, end, 0);
  if (!d) return null;
  const months = d.years * 12 + d.months + d.days / 30;
  let accrued = 0, alt = null, belowEligibility = false;
  if (country === "qa") {
    const full = Math.floor(months / 12);
    const rem = months - full * 12;
    for (let i = 1; i <= full; i++) accrued += i <= R.afterYears ? R.daysPerYear : R.daysPerYearAfterFive;
    accrued += (full + 1 <= R.afterYears ? R.daysPerYear : R.daysPerYearAfterFive) * (rem / 12);
    if (full === 0) alt = 0; // السنة الأولى غير المكتملة: قراءتان
  } else {
    if (months < R.eligibilityMonths) belowEligibility = true;
    accrued = belowEligibility && country === "kw" ? 0 : R.daysPerYear * (months / 12);
  }
  const t = Math.max(0, Number(taken) || 0);
  return { months: r2(months), accrued: r2(accrued), alt, belowEligibility, taken: t, balance: r2(Math.max(0, accrued - t)), altBalance: alt === null ? null : 0 };
}

/** أساس الأجر اليومي لكل دولة ونوع إجازة. */
function gccDailyWage(country, kind, { basic = 0, allowances = 0, social = 0, divisor, timing }) {
  const b = Number(basic) || 0, a = Number(allowances) || 0, s = Number(social) || 0;
  const R = rules[country][kind];
  let monthly, basis;
  if (country === "qa") { monthly = b; basis = "الأجر الأساسي"; }
  else if (country === "kw") { monthly = b + a + s; basis = "آخر أجر شامل (الأساسي والبدلات الدورية)"; }
  else if (country === "om") {
    if (kind === "annualLeave" && timing === "inService") { monthly = b; basis = "الأجر الأساسي (صرف أثناء الخدمة بموافقة كتابية)"; }
    else { monthly = b + a + s; basis = "الأجر الشامل"; }
  } else {
    if (kind === "annualLeave") { monthly = b + s; basis = "الأجر الأساسي مضافاً إليه العلاوة الاجتماعية"; }
    else { monthly = b + a + s; basis = "الأجر الشامل"; }
  }
  const div = Number(divisor) || R.daysPerMonth;
  return { monthly, daily: monthly / div, divisor: div, basis };
}

/** بدل الإجازة السنوية عن عدد من الأيام. */
export function gccLeaveEncash({ country, days, ...w }) {
  const x = gccDailyWage(country, "annualLeave", w);
  const n = Math.max(0, Number(days) || 0);
  return { daily: r2(x.daily), divisor: x.divisor, basis: x.basis, monthly: r2(x.monthly), amount: r2(n * x.daily) };
}

/** أجر الإجازة المرضية بالشرائح. */
export function gccSickPay({ country, days, eligible = true, ...w }) {
  const R = rules[country].sickLeave;
  const x = gccDailyWage(country, "sickLeave", w);
  const d = Math.max(0, Math.floor(Number(days) || 0));
  if (!eligible && R.minServiceMonths > 0) return { eligible: false, daily: r2(x.daily), basis: x.basis, rows: [], paid: 0, normal: r2(d * x.daily), deduction: r2(d * x.daily) };
  const counted = Math.min(d, R.maxDays);
  const t = tierPay(counted, R.tiers, x.daily);
  let employerShare = null, fundShare = null;
  if (country === "om") {
    const first = tierPay(Math.min(counted, R.spfEmployerDays), R.tiers, x.daily);
    employerShare = r2(first.paid);
    fundShare = r2(t.paid - first.paid);
  }
  return { eligible: true, daily: r2(x.daily), divisor: x.divisor, basis: x.basis, rows: t.rows, paid: r2(t.paid), normal: r2(counted * x.daily), deduction: r2(counted * x.daily - t.paid), exceeded: d > R.maxDays, employerShare, fundShare };
}

/* ------------------------------------------------------------------ */
/* الزكاة                                                               */
/* ------------------------------------------------------------------ */

/** زكاة المال: 2.5% إذا بلغ المال الزكوي النصاب وحال عليه الحول. */
export function zakatCalc({ cash = 0, g24 = 0, g22 = 0, g21 = 0, g18 = 0, silverGrams = 0, trade = 0, receivables = 0, debts = 0, deductDebts = false, price24 = 0, priceSilver = 0, basis = "lower" }) {
  const Z = rules.zakat;
  const n = (x) => Math.max(0, Number(x) || 0);
  const p24 = n(price24), pS = n(priceSilver);
  const goldPure = n(g24) + (n(g22) * 22) / 24 + (n(g21) * 21) / 24 + (n(g18) * 18) / 24;
  const goldValue = goldPure * p24;
  const silverValue = n(silverGrams) * pS;
  const gross = n(cash) + goldValue + silverValue + n(trade) + n(receivables);
  const total = Math.max(0, gross - (deductDebts ? n(debts) : 0));
  const nisabGold24 = Z.nisabGoldGrams * p24;
  const nisabGold21 = (Z.nisabGoldGrams * Z.darIftaKarat / 24) * p24;
  const nisabSilver = Z.nisabSilverGrams * pS;
  let nisab;
  if (basis === "gold24") nisab = nisabGold24;
  else if (basis === "gold21") nisab = nisabGold21;
  else if (basis === "silver") nisab = nisabSilver;
  else nisab = pS > 0 && p24 > 0 ? Math.min(nisabGold24, nisabSilver) : p24 > 0 ? nisabGold24 : nisabSilver;
  const due = nisab > 0 && total >= nisab;
  return { goldPure: r2(goldPure), goldValue: r2(goldValue), silverValue: r2(silverValue), gross: r2(gross), total: r2(total), nisab: r2(nisab), nisabGold24: r2(nisabGold24), nisabGold21: r2(nisabGold21), nisabSilver: r2(nisabSilver), due, zakat: due ? r2(total * Z.rate) : 0 };
}

/** نهاية فترة التجربة: الإمارات حتى 6 أشهر (المادة 9)، والسعودية حتى 180 يوماً (المادة 53 بعد 2025) مع أيام مستثناة يدخلها المستخدم. */
export function probationEnd({ country = "ae", start, months = 0, days = 0, excluded = 0 }) {
  if (!start) return null;
  const ex = Math.max(0, Math.floor(Number(excluded) || 0));
  if (country === "ae") {
    const m = Math.min(Math.max(0, Number(months) || 0), 6);
    const last = shiftDate(shiftMonths(start, m), -1);
    return { country, lengthLabel: m, capped: Number(months) > 6, lastDay: last, firstAfter: shiftDate(last, 1) };
  }
  const d = Math.min(Math.max(0, Math.floor(Number(days) || 0)), 180);
  const last = shiftDate(start, d + ex - 1);
  return { country, lengthLabel: d, capped: Number(days) > 180, excluded: ex, lastDay: last, firstAfter: shiftDate(last, 1) };
}

/* ------------------------------------------------------------------ */
/* رسوم الوافدين في السعودية                                            */
/* ------------------------------------------------------------------ */

/** رسوم المرافقين (400 شهرياً للفرد) ورسوم العامل على صاحب العمل لفترة 3 أو 6 أو 9 أو 12 شهراً. */
export function ksaExpatFees({ dependents = 0, months = 12, adultIqamas = 0, includeWorker = false, expatsExceed = true, iqamaFee = "base" }) {
  const F = rules.sa.expatFees;
  const m = F.periods.includes(Number(months)) ? Number(months) : 12;
  const n = (x) => Math.max(0, Math.floor(Number(x) || 0));
  const dependentsFee = n(dependents) * F.dependentMonthly * m;
  const adultIqama = n(adultIqamas) * (F.iqamaAnnualBase * m) / 12;
  let worker = null;
  if (includeWorker) {
    const levy = (expatsExceed ? F.levyHigh : F.levyLow) * m;
    const permit = (F.workPermitAnnual * m) / 12;
    const iqama = iqamaFee === "reported" ? Math.ceil((F.workerIqamaReported * m) / 12) : (F.iqamaAnnualBase * m) / 12;
    worker = { levy, permit, iqama, total: r2(levy + permit + iqama) };
  }
  return { months: m, dependentsFee, adultIqama: r2(adultIqama), family: r2(dependentsFee + adultIqama), worker, annualDependents: n(dependents) * F.dependentMonthly * 12 };
}

/**
 * رسوم تجديد إقامة العمال الوافدين على صاحب العمل لفترة 3 أو 6 أو 9 أو 12 شهراً، بجدول دليل وزارة الموارد البشرية
 * لتجزئة المقابل المالي (24/11/2021): المقابل 800 ريال شهرياً «للعمالة الزائدة عن العمالة السعودية» (high)، و700
 * «للعمالة مقابل العمالة السعودية» (low)، ورسم رخصة العمل 100 للسنة (25 لكل 3 أشهر) على كل عامل ومنهم المعفى (exempt).
 * iqamaPerWorker: رسم هوية مقيم للمدة كما يُدخله المستخدم من أبشر أو مقيم، لأن الدليل لا يذكره.
 */
export function ksaIqamaRenewal({ high = 0, low = 0, exempt = 0, months = 12, iqamaPerWorker = 0 } = {}) {
  const F = rules.sa.expatFees;
  const m = F.periods.includes(Number(months)) ? Number(months) : 12;
  const n = (x) => Math.max(0, Math.floor(Number(x) || 0));
  const h = n(high), l = n(low), e = n(exempt);
  const workers = h + l + e;
  const levyHigh = h * F.levyHigh * m;
  const levyLow = l * F.levyLow * m;
  const permit = r2((workers * F.workPermitAnnual * m) / 12);
  const iqama = r2(workers * Math.max(0, Number(iqamaPerWorker) || 0));
  return { months: m, workers, levyHigh, levyLow, permit, iqama, total: r2(levyHigh + levyLow + permit + iqama) };
}

/**
 * رسوم نقل الخدمات (نقل الكفالة): رسم النقل بحسب ترتيبه (2,000 ثم 4,000 ثم 6,000 حداً أعلى) على صاحب العمل الجديد،
 * وتجديد المقابل المالي ورخصة العمل والإقامة لفترات 3 أشهر من تاريخ النقل، ومتأخرات العامل المتغيب أو المنشأة غير القائمة.
 * domestic: حد 4 نقلات، وعبر «مساند» تكلفة نقل متفق عليها وتكلفة تشغيلية 100، ومقابل 9,600 سنوياً لكل منزلي فوق الحد.
 */
export function ksaTransferCost({ sector = "establishment", nth = 1, permitValid = true, monthsLeft = 0, renewMonths = 12, expatsExceed = true, iqamaFee = "reported", status = "onjob", arrearsMonths = 0, route = "musaned", transferCost = 0, nationality = "", employer = "citizen", domesticCount = 0 } = {}) {
  const T = rules.sa.transferFees, F = rules.sa.expatFees;
  const k = Math.max(1, Math.floor(Number(nth) || 1));
  const fee = T.fees[Math.min(k, T.fees.length) - 1];
  if (sector === "domestic") {
    if (k > T.domesticMaxTransfers) return { sector, nth: k, allowed: false, max: T.domesticMaxTransfers };
    const cap = T.domesticCaps2023[nationality] || null;
    const viaMusaned = route === "musaned";
    const agreed = viaMusaned ? Math.max(0, Number(transferCost) || 0) : 0;
    const op = viaMusaned ? T.domesticOperatingFee : 0;
    const free = employer === "resident" ? T.domesticFreeResident : T.domesticFreeCitizen;
    const after = Math.max(0, Math.floor(Number(domesticCount) || 0)) + 1;
    const extraLevy = after > free ? T.domesticExtraLevy : 0;
    const now = fee + op + agreed;
    return { sector, nth: k, allowed: true, fee, feeAssumed: k > 3, operating: op, agreed, cap, overCap: !!(cap && agreed > cap), extraLevy, free, workersAfter: after, now, firstYear: now + extraLevy };
  }
  const m = (x) => [3, 6, 9, 12].find((p) => p >= x) || 12;
  const levyMonth = expatsExceed ? F.levyHigh : F.levyLow;
  const iqamaYear = iqamaFee === "base" ? F.iqamaAnnualBase : F.workerIqamaReported;
  const renewal = (months) => ({ months, levy: levyMonth * months, permit: (F.workPermitAnnual * months) / 12, iqama: (iqamaYear * months) / 12, total: r2(levyMonth * months + (F.workPermitAnnual * months) / 12 + (iqamaYear * months) / 12) });
  let now = fee, later = null, arrears = null;
  const left = Math.max(0, Math.min(12, Math.floor(Number(monthsLeft) || 0)));
  if (!permitValid) {
    later = renewal(m(Number(renewMonths) || 12));
    now += later.total;
    if (status === "absent" || status === "closed") {
      const a = Math.max(0, Math.floor(Number(arrearsMonths) || 0));
      arrears = { months: a, levy: levyMonth * a, permit: r2((F.workPermitAnnual * a) / 12), total: r2(levyMonth * a + (F.workPermitAnnual * a) / 12) };
      now += arrears.total;
    }
  }
  const coverRenewal = permitValid && left < 12 ? renewal(m(12 - left)) : null;
  const firstYear = permitValid ? fee + (coverRenewal ? coverRenewal.total : 0) : now;
  return { sector, nth: k, allowed: true, fee, feeAssumed: k > 3, levyMonth, iqamaYear, permitValid: !!permitValid, monthsLeft: left, now: r2(now), renewalNow: later, arrears, coverRenewal, firstYear: r2(firstYear) };
}

/**
 * هل يحتاج نقل خدمات عامل المنشأة موافقة صاحب العمل الحالي؟ (القرار 51848، وتوضيح «قوى» 2026)
 * contract: active | ended (انتهى العقد الموثق) | unpaid (لم يُدفع الأجر 3 أشهر)
 */
export function ksaTransferConsent({ monthsInKsa = 0, contract = "active", iqamaExpired = false } = {}) {
  const T = rules.sa.transferFees;
  if (contract === "ended") return { consent: false, notice: false, route: "contract-ended" };
  if (contract === "unpaid") return { consent: false, notice: false, route: "unpaid" };
  if ((Number(monthsInKsa) || 0) >= T.noConsentMonths) return { consent: false, notice: true, noticeDays: T.noticeDaysDefault, route: "after12" };
  if (iqamaExpired) return { consent: false, notice: true, noticeDays: T.noticeDaysDefault, route: "expired", disputed: true };
  return { consent: true, notice: false, route: "consent", monthsToGo: T.noConsentMonths - Math.max(0, Math.floor(Number(monthsInKsa) || 0)) };
}

/**
 * تكلفة استقدام عاملة منزلية في السعودية: سعر العقد (السقف حسب الجنسية أو السعر المتفق عليه شاملاً الضريبة)،
 * ورسم التأشيرة 2,000، والخدمة الإلكترونية في مساند 150 + الضريبة، والإقامة 600، والمقابل 9,600 للعامل الزائد، والأجر.
 * price: سعر العقد شاملاً الضريبة؛ فارغ = السقف.
 */
export function ksaRecruitCost({ nationality = "PH", price = null, employer = "citizen", existingCount = 0, salary = 0, insurance = 0 } = {}) {
  const R = rules.sa.recruitCost;
  const capRow = R.caps.find((c) => c.nat === nationality) || null;
  const capGross = capRow ? (capRow.vatIncluded ? capRow.max : r2(capRow.max * (1 + R.vatRate))) : null;
  const hasPrice = price !== null && price !== "" && !isNaN(Number(price)) && Number(price) > 0;
  if (!hasPrice && !capRow) return { nationality, needPrice: true };
  const contract = hasPrice ? r2(Number(price)) : capGross;
  const contractNet = r2(contract / (1 + R.vatRate));
  const service = r2(R.musanedServiceFee * (1 + R.vatRate));
  const upfront = r2(contract + R.visaFee + service);
  const free = employer === "resident" ? R.levy.residentFree : R.levy.citizenFree;
  const workerNo = Math.max(0, Math.floor(Number(existingCount) || 0)) + 1;
  const levy = workerNo > free ? R.levy.perYear : 0;
  const ins = Math.max(0, Number(insurance) || 0);
  const wage = Math.max(0, Number(salary) || 0);
  const firstYear = r2(upfront + R.iqamaIssueFee + levy + ins + wage * 12);
  const twoYears = r2(upfront + R.iqamaIssueFee * 2 + levy * 2 + ins + wage * 24);
  const avg = R.avgJul2026[nationality] || null;
  return {
    nationality, cap: capRow ? capRow.max : null, capVatIncluded: capRow ? !!capRow.vatIncluded : null, capGross, capSince: capRow ? capRow.since : null,
    usedCap: !hasPrice, contract, contractNet, contractVat: r2(contract - contractNet), overCap: !!(hasPrice && capGross && contract > capGross + 0.005),
    visa: R.visaFee, service, upfront, iqama: R.iqamaIssueFee, levy, workerNo, free, insurance: ins, wage, wages: wage * 12,
    firstYear, twoYears, perMonth: r2(twoYears / 24), avg, arrivalDays: R.arrivalDaysJul2026[nationality] || null,
  };
}

/**
 * استرداد تكلفة الاستقدام في السعودية: خلال 90 يوماً من الوصول يرد المكتب (التكلفة ÷ أشهر العقد × المتبقي)،
 * وبعدها يغطي التأمين بالمعادلة نفسها بحد أدنى بين التكلفة و20,000. late: لم تصل بعد 90 + 30 يوماً = المبلغ + 20%،
 * cancel: الإلغاء خلال التمديد = المبلغ + 15%.
 */
export function ksaRecruitRefund({ cost = 0, contractMonths = 24, month = 1, reason = "refusal" } = {}) {
  const R = rules.sa.recruitCost;
  const c = Math.max(0, Number(cost) || 0);
  if (reason === "late") return { reason, payer: "office", refund: r2(c * (1 + R.latePenaltyPct / 100)), extra: r2((c * R.latePenaltyPct) / 100) };
  if (reason === "cancel") return { reason, payer: "office", refund: r2(c * (1 + R.cancelInExtensionPct / 100)), extra: r2((c * R.cancelInExtensionPct) / 100) };
  const n = Math.max(1, Math.floor(Number(contractMonths) || R.contractMonths));
  const m = Math.min(n, Math.max(1, Math.floor(Number(month) || 1)));
  const remaining = n - m;
  const raw = r2((c / n) * remaining);
  const inGuarantee = m <= 3;
  const cap = Math.min(c, R.insuranceReplacementCap);
  const refund = inGuarantee ? raw : Math.min(raw, cap);
  return { reason, payer: inGuarantee ? "office" : "insurance", month: m, contractMonths: n, remaining, perMonth: r2(c / n), raw, refund: r2(refund), capped: !inGuarantee && raw > cap, cap };
}

/** استرداد تكلفة الاستقدام في قطر (القرار 61/2026): الأشهر 1–3 كامل المبلغ ناقص الرسوم الحكومية، ثم يُخصم 15% عن كل شهر حتى التاسع. */
export function qaRecruitRefund({ cost = 0, month = 1, govFees = 0 } = {}) {
  const Q = rules.qa.recruitCost;
  const c = Math.max(0, Number(cost) || 0);
  const m = Math.max(1, Math.floor(Number(month) || 1));
  const last = Q.preliminaryMonths + Q.additionalMonths;
  if (m > last) return { month: m, refund: 0, pct: 0, expired: true, last };
  if (m <= Q.preliminaryMonths) {
    const g = Math.min(c, Math.max(0, Number(govFees) || 0));
    return { month: m, stage: "preliminary", pct: 100, govFees: g, refund: r2(c - g), last };
  }
  const pct = 100 - Q.deductionPctPerMonth * (m - Q.preliminaryMonths);
  return { month: m, stage: "additional", pct, govFees: 0, refund: r2((c * pct) / 100), last };
}

/** رسم إقامة العامل المنزلي في الكويت (اللائحة النافذة 23/12/2025): للعامل رقم n لدى الأسرة. */
export function kwDomesticResidenceFee({ sponsor = "kuwaiti", n = 1 } = {}) {
  const S = rules.kw.recruitCost.residence[sponsor === "expat" ? "expat" : "kuwaiti"];
  const k = Math.max(1, Math.floor(Number(n) || 1));
  if (k <= S.free) return { fee: S.base, extra: false };
  const i = k - S.free - 1;
  return { fee: S.extra[Math.min(i, S.extra.length - 1)], extra: true, assumed: i >= S.extra.length };
}

/** تكلفة استقدام عاملة منزلية في الكويت: السقف (آسيا 750 وأفريقيا 575 شاملة التذكرة، والجواز الخاص 350) والإقامة والأجر. */
export function kwRecruitCost({ region = "asia", price = null, sponsor = "kuwaiti", existingCount = 0, salary = 0 } = {}) {
  const K = rules.kw.recruitCost;
  const cap = K.caps[region] ?? null;
  const hasPrice = price !== null && price !== "" && !isNaN(Number(price)) && Number(price) > 0;
  const contract = hasPrice ? r2(Number(price)) : cap;
  const res = kwDomesticResidenceFee({ sponsor, n: Math.max(0, Math.floor(Number(existingCount) || 0)) + 1 });
  const wage = Math.max(0, Number(salary) || 0);
  return { region, cap, contract, overCap: !!(hasPrice && cap && contract > cap), residence: res.fee, residenceExtra: res.extra, residenceAssumed: !!res.assumed, wage, wages: r2(wage * 12), firstYear: r2(contract + res.fee + wage * 12), twoYears: r2(contract + res.fee * 2 + wage * 24), belowMinWage: wage > 0 && wage < K.minWage };
}

/** تكلفة استقدام عاملة منزلية في قطر: السقف حسب الجنسية (يشمل كل التكاليف عدا الحجر)، و50% عند التعاقد، والأجر (1,000 أساسي + 500 سكن + 300 طعام إن لم يوفَّرا). */
export function qaRecruitCost({ nationality = "PH", price = null, salary = 1000, housing = false, food = false } = {}) {
  const Q = rules.qa.recruitCost;
  const cap = Q.caps[nationality] ?? null;
  const hasPrice = price !== null && price !== "" && !isNaN(Number(price)) && Number(price) > 0;
  if (!hasPrice && cap === null) return { nationality, needPrice: true };
  const contract = hasPrice ? r2(Number(price)) : cap;
  const wage = Math.max(0, Number(salary) || 0) + (housing ? Q.minWage.housing : 0) + (food ? Q.minWage.food : 0);
  return { nationality, cap, contract, overCap: !!(hasPrice && cap !== null && contract > cap), deposit: r2((contract * Q.depositPct) / 100), wage, wages: r2(wage * 12), firstYear: r2(contract + wage * 12), belowMinWage: (Number(salary) || 0) > 0 && (Number(salary) || 0) < Q.minWage.basic };
}

/** تأشيرة الخروج والعودة: المفردة 200 لشهرين ثم 100 للشهر، والمتعددة 500 لثلاثة أشهر ثم 200، وجزء الشهر شهر. */
export function ksaExitReentryFee({ type = "single", days = 60, persons = 1, extendMonths = 0, outside = false }) {
  const E = rules.sa.expatFees.exitReentry;
  const months = Math.max(1, Math.ceil(Math.max(1, Number(days) || 0) / E.daysPerMonth));
  const single = type === "single";
  const base = single ? E.singleBase + E.singleExtra * Math.max(0, months - E.singleBaseMonths) : E.multipleBase + E.multipleExtra * Math.max(0, months - E.multipleBaseMonths);
  const perExtMonth = (single ? E.singleExtra : E.multipleExtra) * (outside ? E.outsideMultiplier : 1);
  const ext = Math.max(0, Math.floor(Number(extendMonths) || 0)) * perExtMonth;
  const p = Math.max(1, Math.floor(Number(persons) || 1));
  return { months, base, perExtMonth, extension: ext, perPerson: base + ext, total: (base + ext) * p, persons: p };
}

/* ------------------------------------------------------------------ */
/* التمويل العقاري في السعودية                                          */
/* ------------------------------------------------------------------ */

/** عامل الخصم لقسط ثابت على رصيد متناقص: القرض = القسط × العامل. */
export function annuityFactor(aprPct, months) {
  const r = Number(aprPct) / 100 / 12;
  const n = Math.max(1, Math.round(months));
  return r > 0 ? (1 - Math.pow(1 + r, -n)) / r : n;
}

/**
 * أقصى تمويل عقاري: الأصغر بين حد الاستقطاع (مبادئ التمويل المسؤول) وحد نسبة التمويل إلى القيمة والمبلغ المطلوب فعلاً.
 * capMode: auto (55% حتى 15,000 ثم 65%) | regulatory (65% للمدعوم حتى 15,000 كما في النص) | high70 (70% لدخل 25,000 فأكثر).
 */
export function ksaMortgage({
  salary = 0, otherIncome = 0, personal = 0, otherDebts = 0, retiree = false,
  price = 0, apr = 6.5, years = 25, age = 35, maxAge, tenorCap,
  citizen = true, firstHome = true, lender = "bank", support = "none", redfReduced = false, capMode = "auto",
}) {
  const H = rules.sa.homeFinance;
  const G = Math.max(0, Number(salary) || 0);
  const I = G + H.otherIncomeWeight * Math.max(0, Number(otherIncome) || 0);
  const S = Math.max(0, Number(personal) || 0);
  const N = S + Math.max(0, Number(otherDebts) || 0);
  const P = Math.max(0, Number(price) || 0);
  const subsidized = support !== "none";

  const salaryCapPct = retiree ? H.salaryDeductionCapRetiree : H.salaryDeductionCapEmployee;
  const salaryCapOk = S <= salaryCapPct * G + 0.005;
  const nonMortgageApplies = I < H.incomeHighMin;
  const nonMortgageOk = !nonMortgageApplies || N <= H.nonMortgageCap * I + 0.005;

  let band, cap;
  if (I <= H.incomeLowMax) {
    band = "low";
    cap = subsidized && capMode === "regulatory" ? H.totalCapLowSubsidizedRegulatory : H.totalCapLow;
  } else if (I < H.incomeHighMin) {
    band = "mid";
    cap = H.totalCapMid;
  } else {
    band = "high";
    cap = capMode === "high70" ? H.totalCapHighBankMax : H.totalCapHighDefault;
  }
  const maxInstallment = Math.max(0, cap * I - N);

  const tenorLimit = Number(tenorCap) || H.tenorMaxYearsDefault;
  const ageLimit = Number(maxAge) || H.ageAtMaturityDefault;
  const byAge = Math.max(0, Math.floor(ageLimit - (Number(age) || 0)));
  const yrs = Math.max(0, Math.min(Math.floor(Number(years) || 0), tenorLimit, byAge));
  const limitedBy = yrs < Math.floor(Number(years) || 0) ? (byAge < tenorLimit ? "age" : "tenor") : null;
  const n = yrs * 12;
  const af = n ? annuityFactor(apr, n) : 0;
  const loanDbr = maxInstallment * af;

  let ltv;
  const first = citizen && firstHome;
  if (first) ltv = redfReduced && P <= H.redfDpReductionMaxPrice ? H.ltvRedfReduced : H.ltvFirstHomeCitizen;
  else ltv = lender === "financeCo" ? H.ltvBaseFinanceCo : H.ltvBaseBank;
  const loanLtv = ltv * P;
  const ltvBasic = first ? H.ltvFirstHomeCitizen : ltv;

  const dpSupport = support === "dp150" ? H.dpSupportHigh : support === "dp100" ? H.dpSupportLow : 0;
  const need = Math.max(0, P - dpSupport);

  const loan = Math.max(0, Math.min(loanDbr, loanLtv, need));
  const binding = loan === need && need <= loanDbr && need <= loanLtv ? "need" : loanDbr <= loanLtv ? "dbr" : "ltv";
  const installment = af ? loan / af : 0;
  const totalPaid = installment * n;
  const dbrAfter = I ? (installment + N) / I : 0;
  const downPayment = Math.max(0, P - loan - dpSupport);

  const adminFee = Math.min(H.adminFeePct * loan, H.adminFeeCap);
  const adminFeeVat = adminFee * H.vatRate;
  const rett = H.rettRate * (first ? Math.max(0, P - H.rettFirstHomeStateBorneUpTo) : P);
  const rettExempt = H.rettRate * P - rett;

  const profitSubsidyBase = support === "profit" ? Math.min(loan, H.profitSubsidyMaxFinance) : 0;
  const profitSubsidyFirstMonth = profitSubsidyBase * (Number(apr) / 100 / 12) * (I <= H.profitSubsidyFullIncomeMax ? 1 : NaN);

  return {
    income: r2(I), band, cap, maxInstallment: r2(maxInstallment), salaryCapPct, salaryCapOk, nonMortgageApplies, nonMortgageOk,
    years: yrs, months: n, limitedBy, byAge,
    loanDbr: r2(loanDbr), ltv, loanLtv: r2(loanLtv), dpSupport, need, loan: r2(loan), binding,
    installment: r2(installment), totalPaid: r2(totalPaid), profit: r2(totalPaid - loan), dbrAfter, downPayment: r2(downPayment),
    adminFee: r2(adminFee), adminFeeVat: r2(adminFeeVat), rett: r2(rett), rettExempt: r2(rettExempt),
    cashAtSigning: r2(downPayment + adminFee + adminFeeVat),
    maxPrice: r2(Math.max(loanDbr / ltvBasic, loanDbr + dpSupport)), ltvBasic,
    profitSubsidyFirstMonth: Number.isNaN(profitSubsidyFirstMonth) ? null : r2(profitSubsidyFirstMonth),
  };
}

/* ------------------------------------------------------------------ */
/* السعودية — الإجازات الخاصة (المواد 113–116 و160)                     */
/* ------------------------------------------------------------------ */

/** يضيف أشهراً هجرية (أم القرى) إلى تاريخ ميلادي ويعيده ISO، مع قص اليوم إلى طول الشهر. */
export function addHijriMonths(iso, months) {
  const h = hijriParts(iso);
  if (!h) return null;
  const idx = h.year * 12 + (h.month - 1) + months;
  const year = Math.floor(idx / 12), month = (idx % 12) + 1;
  const len = hijriMonthLength(year, month) || 29;
  return hijriToGregorian({ year, month, day: Math.min(h.day, len) });
}

/**
 * الإجازات الخاصة بأجر في نظام العمل السعودي.
 * type: marriage | death | sibling | paternity | hajj | iddah | iddahNonMuslim
 * date: تاريخ الواقعة (أو بداية إجازة الحج)، start: بداية إجازة المولود إن اختلفت.
 */
export function ksaSpecialLeave({ type, date, start, hajjDays, years = 0 }) {
  const L = rules.sa.specialLeave;
  if (!date || isNaN(toUTC(date))) return null;
  const fixed = { marriage: L.marriage, death: L.deathClose, sibling: L.deathSibling, paternity: L.paternity, iddahNonMuslim: L.iddahNonMuslimDays };
  if (type in fixed) {
    const s = type === "paternity" && start ? start : date;
    const days = fixed[type];
    const offset = Math.round((toUTC(s) - toUTC(date)) / 86400000);
    return {
      type, days, paid: true, start: s, end: shiftDate(s, days - 1), back: shiftDate(s, days),
      withinWindow: type !== "paternity" || (offset >= 0 && offset + days <= L.paternityWithinDays),
      lateStart: type === "paternity" && (offset < 0 || offset >= L.paternityWithinDays),
    };
  }
  if (type === "hajj") {
    const days = Math.min(L.hajjMax, Math.max(L.hajjMin, Math.round(Number(hajjDays) || L.hajjMax)));
    return { type, days, paid: true, start: date, end: shiftDate(date, days - 1), back: shiftDate(date, days), eligible: Number(years) >= L.hajjServiceYears };
  }
  if (type === "iddah") {
    const hijriBack = addHijriMonths(date, L.iddahMonths);
    const back = hijriBack ? shiftDate(hijriBack, L.iddahDays) : null;
    const gBack = shiftDate(shiftMonths(date, L.iddahMonths), L.iddahDays);
    return {
      type, paid: true, start: date,
      back, end: back ? shiftDate(back, -1) : null, days: back ? Math.round((toUTC(back) - toUTC(date)) / 86400000) : null,
      gBack, gEnd: shiftDate(gBack, -1), gDays: Math.round((toUTC(gBack) - toUTC(date)) / 86400000),
    };
  }
  return null;
}

/** يعدّ n يوم عمل ابتداءً من تاريخ (أو أول يوم عمل بعده) متجاوزاً عطلة نهاية الأسبوع، ويعيد أول يوم وآخر يوم ويوم العودة. */
export function addWorkingDays(iso, n, weekend = "sat-sun") {
  const off = WEEKENDS[weekend] || [];
  const isOff = (d) => off.includes(d.getUTCDay());
  let d = addDaysUTC(iso, 0);
  let first = null, count = 0, guard = 0;
  while (count < n && guard++ < 1000) {
    if (!isOff(d)) {
      if (!first) first = isoOf(d);
      count++;
      if (count === n) break;
    }
    d = addDaysUTC(d, 1);
  }
  const last = isoOf(d);
  let back = addDaysUTC(d, 1);
  while (isOff(back) && guard++ < 1000) back = addDaysUTC(back, 1);
  return { first, last, back: isoOf(back), calendarDays: daysBetween(first, last) + 1 };
}

/**
 * الإمارات — المادة 32: الحداد 5 أيام لوفاة الزوج و3 للأقارب من تاريخ الوفاة، وإجازة الوالدين 5 أيام عمل خلال 6 أشهر من الولادة،
 * وإجازة الدراسة 10 أيام عمل في السنة بعد سنتين من الخدمة.
 */
export function uaeSpecialLeave({ type, date, start, weekend = "sat-sun", years = 0 }) {
  const L = rules.ae.specialLeave;
  if (!date || isNaN(toUTC(date))) return null;
  if (type === "spouse" || type === "relative") {
    const days = type === "spouse" ? L.spouseDeathDays : L.relativeDeathDays;
    return { type, days, start: date, end: shiftDate(date, days - 1), back: shiftDate(date, days) };
  }
  if (type === "parental") {
    const s = start || date;
    const deadline = shiftDate(shiftMonths(date, L.parentalWithinMonths), -1);
    const w = addWorkingDays(s, L.parentalWorkingDays, weekend);
    return { type, workingDays: L.parentalWorkingDays, start: w.first, end: w.last, back: w.back, calendarDays: w.calendarDays, deadline, beforeBirth: s < date, withinWindow: s >= date && w.last <= deadline };
  }
  if (type === "study") {
    const w = addWorkingDays(date, L.studyWorkingDays, weekend);
    return { type, workingDays: L.studyWorkingDays, start: w.first, end: w.last, back: w.back, calendarDays: w.calendarDays, eligible: Number(years) >= L.studyServiceYears };
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* ساعات العمل والدوام (السعودية والإمارات)                             */
/* ------------------------------------------------------------------ */

const toMin = (t) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(t || ""));
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};

/** ساعات الدوام اليومية والأسبوعية والساعات الإضافية بالمعيارين اليومي والأسبوعي، مع فحص حدود النظام. */
export function workHours({ country = "sa", start, end, breakMin = 60, days = 5, ramadan = false, muslim = true }) {
  const s = toMin(start), e = toMin(end);
  if (s === null || e === null) return null;
  const presence = (e - s + 1440) % 1440 || 1440;
  const br = Math.max(0, Math.min(presence, Number(breakMin) || 0));
  const work = presence - br;
  const d = Math.max(1, Math.min(7, Math.round(Number(days) || 5)));
  let dailyMax, weeklyMax;
  if (country === "ae") {
    const W = rules.ae.workHours;
    dailyMax = (W.hoursPerDay - (ramadan ? W.ramadanReductionPerDay : 0)) * 60;
    weeklyMax = ramadan ? dailyMax * Math.min(d, 6) : W.hoursPerWeek * 60;
  } else {
    const W = rules.sa.workHours;
    const r = ramadan && muslim;
    dailyMax = (r ? W.ramadanMuslimPerDay : W.hoursPerDay) * 60;
    weeklyMax = (r ? W.ramadanMuslimPerWeek : W.hoursPerWeek) * 60;
  }
  const weekly = work * d;
  const otDailyStd = Math.max(0, work - dailyMax) * d;
  const otWeeklyStd = Math.max(0, weekly - weeklyMax);
  return {
    presenceMin: presence, breakMin: br, workMin: work, days: d, weeklyMin: weekly, monthlyMin: Math.round((weekly * 52) / 12),
    dailyMaxMin: dailyMax, weeklyMaxMin: weeklyMax, otDailyStdMin: otDailyStd, otWeeklyStdMin: otWeeklyStd,
    otPerDayMin: Math.max(0, work - dailyMax),
  };
}

/* ------------------------------------------------------------------ */
/* المستحقات النهائية (التسوية النهائية) — الإمارات والسعودية            */
/* ------------------------------------------------------------------ */

const nz = (x) => Math.max(0, Number(x) || 0);

/**
 * الإمارات: المكافأة (على الأساسي) + بدل الإجازات غير المستخدمة (على الأساسي) + أجر الأيام غير المدفوعة (على الشامل)
 * ± بدل الإنذار عن الأيام غير المراعاة (على الشامل: يدفعه صاحب العمل إن أنهى، ويُخصم من العامل إن استقال) + مستحقات أخرى − خصومات.
 */
export function uaeFinalSettlement({ basic, gross, start, end, unpaid = 0, leaveDays = 0, endedBy = "employer", noticeDays = 30, servedDays = 0, salaryDays = 0, other = 0, deductions = 0 }) {
  const d = serviceDuration(start, end, unpaid);
  if (!d) return null;
  const b = nz(basic), w = nz(gross) || b;
  const g = uaeGratuity({ basicSalary: b, years: d.decimalYears });
  const leave = uaeLeaveEncashment({ basicSalary: b, unusedDays: leaveDays });
  const n = uaeNoticePay({ wage: w, noticeDays, servedDays });
  const notice = endedBy === "employer" ? n.amount : -n.amount;
  const salary = (w / rules.ae.notice.daysPerMonth) * nz(salaryDays);
  const total = g.total + leave.amount + salary + notice + nz(other) - nz(deductions);
  return { duration: d, gratuity: g, leave, noticeInfo: n, notice: r2(notice), salary: r2(salary), other: r2(nz(other)), deductions: r2(nz(deductions)), total: r2(total) };
}

/**
 * السعودية: مكافأة نهاية الخدمة حسب السبب + بدل الإجازات (المادة 111) + أجر الأيام غير المدفوعة
 * ± تعويض مهلة الإشعار غير المراعاة (المادة 76) + مستحقات أخرى − خصومات، كلها على الأجر الفعلي.
 * noticeCase: none | employer (أنهى صاحب العمل عقداً غير محدد دون مهلة كاملة) | worker (أنهى العامل دون مهلة كاملة)
 */
export function ksaFinalSettlement({ wage, start, end, reason = "contract_end", leaveDays = 0, noticeCase = "none", givenDays = 0, salaryDays = 0, other = 0, deductions = 0 }) {
  const d = serviceDuration(start, end, 0);
  if (!d) return null;
  const w = nz(wage);
  const eos = ksaEndOfService({ wage: w, years: d.decimalYears, reason });
  const daily = w / rules.sa.annualLeave.daysPerMonth;
  const leave = { dailyWage: r2(daily), amount: r2(daily * nz(leaveDays)) };
  let noticeInfo = null, notice = 0;
  if (noticeCase === "employer" || noticeCase === "worker") {
    noticeInfo = ksaNotice({ wage: w, monthly: true, who: noticeCase, givenDays });
    notice = noticeCase === "employer" ? noticeInfo.amount : -noticeInfo.amount;
  }
  const salary = daily * nz(salaryDays);
  const total = eos.total + leave.amount + salary + notice + nz(other) - nz(deductions);
  return { duration: d, eos, leave, noticeInfo, notice: r2(notice), salary: r2(salary), other: r2(nz(other)), deductions: r2(nz(deductions)), total: r2(total) };
}

/**
 * قطر والكويت وعُمان والبحرين — المستحقات النهائية: مكافأة نهاية الخدمة + بدل الإجازة غير المستخدمة + أجر الأيام غير المدفوعة
 * ± بدل مهلة الإخطار غير المراعاة (noticeCase: employer يدفعه صاحب العمل، worker يُخصم من العامل) + مستحقات أخرى − خصومات.
 * الأجر: basic (الأساسي)، allowances (البدلات الدورية)، social (العلاوة الاجتماعية في البحرين). endedBy: employer | worker (استقالة).
 * البحرين: الجزء من المكافأة عن الخدمة منذ 1/3/2024 تصرفه هيئة التأمين الاجتماعي، فيُطرح من المطلوب من صاحب العمل.
 */
export function gccFinalSettlement({ country, basic = 0, allowances = 0, social = 0, start, end, endedBy = "employer", forfeited = false, leaveDays = 0, noticeCase = "none", servedDays = 0, monthlyPaid = true, salaryDays = 0, other = 0, deductions = 0 }) {
  if (!["qa", "kw", "om", "bh"].includes(country)) return null;
  const d = serviceDuration(start, end, 0);
  if (!d) return null;
  const b = nz(basic), a = nz(allowances), s = nz(social);
  const gross = b + a + s;
  let eos;
  if (country === "qa") eos = qatarGratuity({ basicSalary: b, years: d.decimalYears, forfeited: !!forfeited });
  else if (country === "kw") eos = kuwaitIndemnity({ wage: gross, years: d.decimalYears, reason: endedBy === "worker" ? "resignation" : "employer" });
  else if (country === "om") eos = omanGratuity({ basicSalary: b, start, end });
  else eos = bahrainGratuity({ wage: b + s, start, end });
  if (!eos) return null;
  const leave = gccLeaveEncash({ country, days: leaveDays, basic: b, allowances: a, social: s });
  const noticeWage = country === "qa" ? b : country === "bh" ? b + s : gross;
  const noticeInfo = gccNotice({ country, wage: noticeWage, years: d.decimalYears, monthlyPaid, servedDays });
  const notice = noticeCase === "employer" ? noticeInfo.inLieu : noticeCase === "worker" ? -noticeInfo.inLieu : 0;
  const salary = (gross / 30) * nz(salaryDays);
  const eosTotal = Number(eos.total) || 0;
  const sio = country === "bh" ? Number(eos.sioAmount) || 0 : 0;
  const total = eosTotal + leave.amount + salary + notice + nz(other) - nz(deductions);
  return { country, duration: d, gross: r2(gross), eos, eosTotal: r2(eosTotal), leave, noticeInfo, notice: r2(notice), salary: r2(salary), other: r2(nz(other)), deductions: r2(nz(deductions)), total: r2(total), sio: r2(sio), fromEmployer: r2(total - sio) };
}

/* ------------------------------------------------------------------ */
/* العمالة المنزلية — السعودية والإمارات                                */
/* ------------------------------------------------------------------ */

/**
 * السعودية (لائحة 1445هـ): أجر شهر عن كل 4 سنوات متتالية بالأجر الأخير (م22)، وتعويض أجر شهرين لإنهاء غير مشروع (م25)،
 * وعوض نقدي عن الإجازة غير المستعملة (م12). mode: blocks (كتل كاملة، الحرفي) | prorata.
 * reason: end | employer_unlawful | art26 | worker_art27 | worker_noreason
 */
export function ksaDomesticSettlement({ wage, start, end, mode = "blocks", reason = "end", leaveDays = 0, compMonths }) {
  const D = rules.sa.domestic;
  const d = serviceDuration(start, end, 0);
  if (!d) return null;
  const w = nz(wage);
  const years = d.decimalYears;
  const blocksExact = years / D.eosBlockYears;
  const blocks = mode === "prorata" ? blocksExact : Math.floor(blocksExact + 1e-9);
  const eosGross = blocks * D.eosMonthsPerBlock * w;
  const eos = reason === "art26" ? 0 : eosGross;
  const cm = compMonths === undefined || compMonths === null || compMonths === "" ? D.compMonths : nz(compMonths);
  const comp = reason === "employer_unlawful" ? cm * w : reason === "worker_noreason" ? -cm * w : 0;
  const leave = (w / D.monthDays) * nz(leaveDays);
  const total = eos + comp + leave;
  return { duration: d, years: r2(years), blocks: r2(blocks), blocksExact: r2(blocksExact), eosGross: r2(eosGross), eos: r2(eos), comp: r2(comp), leave: r2(leave), total: r2(total), daily: r2(w / D.monthDays) };
}

/** الإمارات: رصيد الإجازة لعامل الخدمة المساعدة: لا شيء قبل 6 أشهر، يومان/شهر في السنة الأولى، ثم 2.5 يوم/شهر (30 يوماً في السنة). */
export function uaeDomesticLeaveAccrued(months) {
  const D = rules.ae.domestic;
  const m = Math.floor(nz(months));
  if (m < D.leaveMinMonths) return 0;
  return m < 12 ? m * D.leaveDaysPerMonthFirstYear : m * D.leaveDaysPerMonthAfter;
}

/** الإمارات: مكافأة 14 يوماً من الأجر الأساسي عن كل سنة بعد سنة خدمة (تناسبياً)، وبدل الإجازة غير المستخدمة، وتُسقط المكافأة بالانقطاع غير المشروع. */
export function uaeDomesticSettlement({ basic, start, end, unpaid = 0, leaveDays = 0, absence = false, rate }) {
  const D = rules.ae.domestic;
  const d = serviceDuration(start, end, unpaid);
  if (!d) return null;
  const b = nz(basic);
  const daily = b / D.monthDays;
  const perYear = nz(rate) || D.eosDaysPerYear;
  const eligible = d.decimalYears >= D.eosMinServiceYears && !absence;
  const gratuity = eligible ? daily * perYear * d.decimalYears : 0;
  const leave = daily * nz(leaveDays);
  return { duration: d, daily: r2(daily), perYear, eligible, gratuity: r2(gratuity), leave: r2(leave), total: r2(gratuity + leave) };
}

/** الإمارات: استرداد كلفة الاستقدام من المكتب: (الكلفة ÷ أشهر العقد) × الأشهر المتبقية، وكاملة في الشهر الأول أو لعدم اللياقة الطبية في التجربة. */
export function uaeRecruitmentRefund({ cost, contractMonths, monthsWorked, medicallyUnfit = false }) {
  const D = rules.ae.domestic;
  const c = nz(cost), cmo = nz(contractMonths) || D.contractMonthsDefault, mw = nz(monthsWorked);
  const full = mw < 1 || medicallyUnfit;
  const remaining = Math.max(0, cmo - Math.ceil(mw));
  return { full, remaining, refund: r2(full ? c : (c / cmo) * remaining) };
}

/* ------------------------------------------------------------------ */
/* الكويت — معاش التأمينات الاجتماعية للكويتيين                          */
/* ------------------------------------------------------------------ */

/** مكافأة التقاعد بشرائحها: مرتب التسوية × 12 × (10% لأول 5 سنوات، 12% للتالية، 15% للتالية، 20% لما بقي). */
export function kuwaitGratuityTiers(base, years) {
  const K = rules.kw.pension;
  let left = Math.max(0, Number(years) || 0), sum = 0, i = 0;
  const parts = [];
  for (; i < K.gratuityTierYears.length && left > 0; i++) {
    const y = Math.min(left, K.gratuityTierYears[i]);
    parts.push({ years: r2(y), rate: K.gratuityTierRates[i], amount: r2(base * 12 * K.gratuityTierRates[i] * y) });
    sum += base * 12 * K.gratuityTierRates[i] * y;
    left -= y;
  }
  if (left > 0) {
    const rate = K.gratuityTierRates[K.gratuityTierRates.length - 1];
    parts.push({ years: r2(left), rate, amount: r2(base * 12 * rate * left) });
    sum += base * 12 * rate * left;
  }
  return { total: r2(sum), parts };
}

/**
 * معاش التقاعد الأساسي في الكويت: 65% من مرتب التسوية (بحد 1,500) عن 15 سنة + 2% عن كل سنة (و1/12 منها عن كل شهر) حتى 95% عند 30 سنة،
 * مع تخفيض التقاعد المبكر (دائم أو مؤقت)، والحد الأدنى بحسب الحالة الاجتماعية، ومكافأة التقاعد والمكافأة المالية (110/2014).
 */
export function kuwaitPension({ gender = "m", age, serviceYears = 0, serviceMonths = 0, base, supplementary = 0, married = false, children = 0, contribSince2015 = true }) {
  const K = rules.kw.pension;
  const men = gender !== "f";
  const months = Math.max(0, Math.round((Number(serviceYears) || 0) * 12 + (Number(serviceMonths) || 0)));
  const yrs = Math.floor(months / 12), mon = months % 12;
  const decimalYears = months / 12;
  const b = Math.min(nz(base), K.basicWageCap);
  const a = Math.floor(Number(age) || 0);
  const normalAge = men ? K.normalAgeMen : K.normalAgeWomen;
  const earlyMin = normalAge - K.maxEarlyYears;
  const noRed = men ? K.noReductionServiceMen : K.noReductionServiceWomen;
  const tempMin = men ? K.temporaryMinServiceMen : K.temporaryMinServiceWomen;

  if (yrs < K.minServiceYears) return { status: "none", base: r2(b), decimalYears: r2(decimalYears), lump: kuwaitGratuityTiers(b, decimalYears) };
  if (a < earlyMin && yrs < noRed) return { status: "too_young", base: r2(b), decimalYears: r2(decimalYears), earlyMin, normalAge, lump: kuwaitGratuityTiers(b, decimalYears) };

  const pct = Math.min(K.maxPct, K.accrualBase + K.accrualPerYear * (yrs - K.accrualBaseYears) + (K.accrualPerYear / 12) * mon);
  const gross = b * pct;
  let reduction = 0, reductionType = null;
  if (a < normalAge && yrs < noRed) {
    const idx = Math.min(4, Math.max(0, a - earlyMin));
    if (yrs >= tempMin) { reduction = K.earlyReductionTemporary[idx]; reductionType = "temporary"; }
    else { reduction = K.earlyReductionPermanent[idx]; reductionType = "permanent"; }
  }
  const basic = gross * (1 - reduction);
  const sup = nz(supplementary);
  const total = basic + sup;
  const k = Math.max(0, Math.floor(Number(children) || 0));
  const minimum = !married ? K.minPensionSingleOrWoman : k === 0 ? K.minPensionMarriedNoChildren : K.minPensionByChildren[Math.min(k, K.minPensionByChildren.length) - 1];
  const excessYears = Math.max(0, decimalYears - K.maxServiceYears);
  const excessLump = excessYears ? kuwaitGratuityTiers(b, excessYears) : null;
  const ageOver = Math.max(0, a - normalAge);
  const capYears = K.remunerationCapYears[Math.min(ageOver, K.remunerationCapYears.length - 1)];
  const remunerationOk = contribSince2015 || a >= normalAge || decimalYears >= 30;
  const remuneration = remunerationOk ? b * Math.min(decimalYears, capYears) : 0;
  return {
    status: "pension", base: r2(b), decimalYears: r2(decimalYears), pct, gross: r2(gross), reduction, reductionType,
    reductionEndsAge: reductionType === "temporary" ? (men ? K.temporaryEndsAgeMen : K.temporaryEndsAgeWomen) : null,
    basic: r2(basic), supplementary: r2(sup), total: r2(total), minimum, toppedUp: total < minimum, final: r2(Math.max(total, minimum)),
    excessYears: r2(excessYears), excessLump, capYears, remunerationOk, remuneration: r2(remuneration),
  };
}

/* ------------------------------------------------------------------ */
/* السعودية — الضمان الاجتماعي المطور                                   */
/* ------------------------------------------------------------------ */

/**
 * المعاش = (1,320 لرب الأسرة أو المستقل + 660 لكل تابع) − الدخل المحتسب (50% من الدخل المكتسب كالرواتب والمعاشات، و100% من غيره كالإيجار والإعانات).
 * يُستحق إذا كان الدخل المحتسب أقل من الحد الأدنى. سقف الأسرة 5,000 (مصادر ثانوية، وموضع تطبيقه غير محسوم: نعرض القراءتين).
 */
export function ksaSocialSecurity({ dependents = 0, earned = 0, unearned = 0, citizenAccount = 0, countCitizenAccount = false }) {
  const S = rules.sa.socialSecurity;
  const deps = Math.max(0, Math.floor(Number(dependents) || 0));
  const minimum = S.basicHead + S.perDependent * deps;
  const counted = S.earnedRate * nz(earned) + S.unearnedRate * nz(unearned) + (countCitizenAccount ? nz(citizenAccount) : 0);
  const eligible = counted < minimum;
  const raw = eligible ? minimum - counted : 0;
  const capFinal = Math.min(raw, S.familyMax);
  const capMinimum = eligible ? Math.max(0, Math.min(minimum, S.familyMax) - counted) : 0;
  return { minimum, counted: r2(counted), eligible, raw: r2(raw), capFinal: r2(capFinal), capMinimum: r2(capMinimum), capMatters: r2(capFinal) !== r2(capMinimum) };
}

/* ------------------------------------------------------------------ */
/* السعودية — التقاعد المدني والعسكري                                    */
/* ------------------------------------------------------------------ */

/**
 * التقاعد المدني لمن اشترك قبل 3/7/2024: المعاش = آخر راتب أساسي × أشهر الخدمة ÷ 480 (بحد 480 شهراً)، بلا خصم للمبكر.
 * reason: age (بلوغ السن النظامية أو الوفاة أو العجز) | resign | early (طلب بموافقة الجهة) | abolished (إلغاء الوظيفة أو فصل غير تأديبي) | disciplinary
 * monthsAt2024: أشهر الخدمة في 3/7/2024 للمشمول بالجدول الانتقالي (يحدد الأشهر اللازمة للمعاش قبل السن).
 */
export function ksaCivilPension({ lastBasic, months, reason = "resign", transitional = false, monthsAt2024 = 0 }) {
  const C = rules.sa.civilPension;
  const b = nz(lastBasic);
  const m = Math.max(0, Math.floor(Number(months) || 0));
  const counted = Math.min(m, C.maxMonths);
  const pension = (b * counted) / C.divisorMonths;
  let anyExit = C.anyExitMinMonths;
  if (transitional) {
    const row = rules.sa.pension.transitional.earlyTable.find(([lo, hi]) => nz(monthsAt2024) >= lo && nz(monthsAt2024) < hi);
    if (row) anyExit = row[2];
  }
  let status;
  if (reason === "age") status = "pension";
  else if (m >= anyExit) status = "pension";
  else if (reason === "early" && m >= C.earlyApprovalMinMonths && !transitional) status = "pension_conditional";
  else if (reason === "abolished" && m >= C.abolitionMinMonths) status = "pension";
  else if (m >= C.deferredMinMonths) status = "deferred";
  else if (m >= C.notionalMinMonths) status = "notional";
  else status = "lump";
  const rate = reason === "resign" || reason === "disciplinary" ? C.gratuityRateResign : C.gratuityRate;
  const lump = b * 12 * rate * (m / 12);
  const buyMonths = status === "notional" ? C.notionalMaxTotalMonths - m : 0;
  return {
    counted, pct: counted / C.divisorMonths, pension: r2(pension), status, anyExitRequired: anyExit,
    belowMin: pension < C.minPensionUnverified, lumpRate: rate, lump: r2(lump),
    buyMonths, buyCost: r2(b * C.notionalRateInferred * buyMonths), pensionAfterBuy: r2((b * C.notionalMaxTotalMonths) / C.divisorMonths),
  };
}

/** التقاعد العسكري: آخر راتب × الأشهر ÷ 420 (السقف 100% عند 35 سنة استنتاجاً)، ويُستحق بـ18 سنة فعلية أو 20 مدنية وعسكرية منها 8 عسكرية أو بلوغ 55. */
export function ksaMilitaryPension({ lastSalary, months, civilMonths = 0, age = 0 }) {
  const M = rules.sa.militaryPension;
  const m = Math.max(0, Math.floor(Number(months) || 0));
  const total = m + Math.max(0, Math.floor(Number(civilMonths) || 0));
  const counted = Math.min(total, M.maxMonthsInferred);
  const eligible = m >= M.minActualMonths || (total >= M.minCombinedMonths && m >= M.minMilitaryWithinCombined) || nz(age) >= M.pensionAtAge;
  return { counted, pct: counted / M.divisorMonths, pension: r2((nz(lastSalary) * counted) / M.divisorMonths), eligible };
}

/* ------------------------------------------------------------------ */
/* الإمارات — ضريبة الشركات                                             */
/* ------------------------------------------------------------------ */

/**
 * ضريبة الشركات: 0% حتى 375,000 درهم من الدخل الخاضع و9% على ما زاد.
 * إعفاء الأعمال الصغيرة (اختياري): إيرادات ≤ 3 ملايين، للفترات المنتهية حتى 31/12/2029، ولا يشمل الشخص المؤهل في المنطقة الحرة ولا عضو المجموعة متعددة الجنسيات.
 * الخسائر المرحلة تُخصم بحد 75% من الدخل الخاضع للفترة.
 */
export function uaeCorporateTax({ taxableIncome, revenue, losses = 0, person = "company", mne = false, periodEndYear = 2026, electSbr = true }) {
  const C = rules.ae.corporateTax;
  const ti = Number(taxableIncome) || 0;
  const rev = Math.max(0, Number(revenue) || 0);
  const lossesIn = Math.max(0, Number(losses) || 0);
  if (person === "individual" && rev <= C.naturalPersonTurnover) {
    return { status: "outOfScope", tax: 0, taxWithoutSbr: 0, lossUsed: 0, lossLeft: lossesIn, taxableAfterLoss: Math.max(0, ti), sbrEligible: false, effective: 0 };
  }
  const sbrEligible = person !== "qfzp" && !mne && rev <= C.sbrRevenueMax && Number(periodEndYear) <= C.sbrLastPeriodEndYear;
  const lossUsed = ti > 0 ? Math.min(lossesIn, ti * C.lossOffsetCap) : 0;
  const taxableAfterLoss = Math.max(0, ti - lossUsed);
  const taxStd = Math.max(0, taxableAfterLoss - C.zeroBand) * C.rate;
  const sbr = sbrEligible && electSbr;
  return {
    status: sbr ? "sbr" : "taxable",
    tax: sbr ? 0 : r2(taxStd),
    taxWithoutSbr: r2(taxStd),
    lossUsed: sbr ? 0 : r2(lossUsed),
    lossLeft: sbr ? lossesIn : r2(lossesIn - lossUsed),
    taxableAfterLoss: r2(taxableAfterLoss),
    sbrEligible,
    effective: !sbr && ti > 0 ? taxStd / ti : 0,
  };
}

/* ------------------------------------------------------------------ */
/* دبي — زيادة الإيجار (المرسوم 43/2013)                                */
/* ------------------------------------------------------------------ */

/** أقصى زيادة عند التجديد بحسب نسبة انخفاض الإيجار الحالي عن متوسط المؤشر لوحدات مماثلة. */
export function dubaiRentIncrease({ rent, average }) {
  const R = rules.ae.dubaiRent;
  const cur = Math.max(0, Number(rent) || 0);
  const avg = Math.max(0, Number(average) || 0);
  if (!cur || !avg) return null;
  const gapPct = ((avg - cur) / avg) * 100;
  let pct = 0;
  if (gapPct > 0) {
    const band = R.bands.find(([upTo]) => gapPct <= upTo) || R.bands[R.bands.length - 1];
    pct = band[1];
  }
  const maxRent = cur * (1 + pct);
  return { gapPct: Math.round(gapPct * 100) / 100, pct, increase: r2(cur * pct), maxRent: r2(maxRent), monthlyIncrease: r2((cur * pct) / 12) };
}

/* ------------------------------------------------------------------ */
/* السعودية — فاتورة الكهرباء (تعرفة 1 يناير 2027)                       */
/* ------------------------------------------------------------------ */

/**
 * فاتورة الكهرباء الشهرية: شريحتان (حتى 6,000 ك.و.س وما فوقها) + رسوم ثابتة بحسب سعة القاطع لكل قطاع (تُحتسب بعدد أيام الفاتورة) + ضريبة 15%.
 * tariff: new (من 2027) | old (الحالية: 18 و30 هللة للسكني). fixedOverride: رسوم ثابتة يدخلها المستخدم فتحل محل الجدول (أو للتعرفة الحالية).
 */
export function ksaElectricityBill({ kwh, sector = "residential", amps = 60, days = 30, tariff = "new", fixedOverride = null }) {
  const E = rules.sa.electricity;
  const S = E.sectors[sector] || E.sectors.residential;
  const prices = S[tariff] || S.new;
  const k = Math.max(0, Number(kwh) || 0);
  const t1 = Math.min(k, E.tierKwh), t2 = Math.max(0, k - E.tierKwh);
  const consumption = t1 * prices[0] + t2 * prices[1];
  const d = Math.max(1, Number(days) || E.daysPerMonth);
  let fixedMonthly = 0;
  if (fixedOverride !== null && fixedOverride !== undefined && fixedOverride !== "") fixedMonthly = Math.max(0, Number(fixedOverride) || 0);
  else if (tariff === "new") {
    // شريحة سعة القاطع بحدود residentialFixed نفسها لكل القطاعات، والمبلغ من جدول القطاع (sectorFixed لغير السكني)
    const a = Math.max(0, Number(amps) || 0);
    const i = Math.max(0, E.residentialFixed.findIndex(([lo, hi]) => a >= lo && a < hi));
    if (sector === "residential") fixedMonthly = E.residentialFixed[i][2];
    else if (E.sectorFixed && E.sectorFixed[sector]) fixedMonthly = E.sectorFixed[sector][i];
  }
  const fixed = (fixedMonthly * d) / E.daysPerMonth;
  const subtotal = consumption + fixed;
  const vat = subtotal * E.vat;
  return { t1, t2, p1: prices[0], p2: prices[1], consumption: r2(consumption), fixedMonthly, fixed: r2(fixed), subtotal: r2(subtotal), vat: r2(vat), total: r2(subtotal + vat) };
}

/**
 * السعودية — فاتورة المياه الشهرية: شرائح تصاعدية حدّية (كل متر بسعر شريحته)، والصرف الصحي نصف سعر المياه
 * في الاستهلاك والرسوم الثابتة، ورسم ثابت بحسب قطر العداد (+ رسم لكل وحدة سكنية إضافية)، ثم ضريبة القيمة المضافة.
 * tariff: new (من 1/1/2027) | current (قرار مجلس الوزراء 95 لعام 1437هـ، بلا رسم عداد لأنه غير منشور).
 */
export function ksaWaterBill({ m3, sector = "residential", meter = 20, units = 1, sewer = true, tariff = "new", vat = true }) {
  const W = rules.sa.waterBill;
  const T = (tariff === "current" ? W.current : W.new)[sector];
  if (!T) return null;
  const q = Math.max(0, Number(m3) || 0);
  const tiers = [];
  let water = 0;
  T.tiers.forEach(([from, price], i) => {
    const to = i + 1 < T.tiers.length ? T.tiers[i + 1][0] : Infinity;
    const qty = Math.max(0, Math.min(q, to) - from);
    if (qty > 0) {
      tiers.push({ from, to: to === Infinity ? null : to, qty, price, water: r2(qty * price), sewer: sewer ? r2(qty * price * W.sewerShare) : 0 });
      water += qty * price;
    }
  });
  let fixedWater = 0;
  if (tariff !== "current") {
    if (T.fixedFlat) fixedWater = T.fixedFlat;
    else {
      const mm = Number(meter) || 20;
      fixedWater = (T.fixed.find(([max]) => mm <= max) || T.fixed[T.fixed.length - 1])[1];
    }
    if (T.extraUnit) fixedWater += Math.max(0, Math.floor(Number(units) || 1) - 1) * T.extraUnit;
  }
  const sewerCharge = sewer ? water * W.sewerShare : 0;
  const fixedSewer = sewer ? fixedWater * W.sewerShare : 0;
  const subtotal = water + sewerCharge + fixedWater + fixedSewer;
  const tax = vat ? subtotal * W.vat : 0;
  return {
    tiers, water: r2(water), sewer: r2(sewerCharge), fixedWater, fixedSewer, fixed: fixedWater + fixedSewer,
    consumption: r2(water + sewerCharge), subtotal: r2(subtotal), vat: r2(tax), total: r2(subtotal + tax),
    perM3: q ? r2((subtotal + tax) / q) : null,
  };
}

/**
 * السعودية — «نطاقات»: وزن الموظف السعودي بدوام كامل بحسب أجره المسجل في التأمينات، في كل مرحلة:
 * الحالية (4,000 كامل و3,000 نصف)، ومن 25/4/2027 (5,000)، ومن 25/4/2028 (6,000).
 * نطاق النصف بعد التعديل غير منشور رسمياً؛ halfBand=true يفترض بقاء نطاق الألف ريال تحت الحد.
 */
export function nitaqatWeight(wage, phaseIndex = 0, halfBand = true) {
  const P = rules.sa.nitaqat.phases[phaseIndex];
  const w = Number(wage) || 0;
  if (!P) return 0;
  if (w >= P.full) return 1;
  if (w >= P.half && (P.halfOfficial || halfBand)) return 0.5;
  return 0;
}

export function nitaqatPhaseAt(date = new Date()) {
  const iso = typeof date === "string" ? date : new Date(date).toISOString().slice(0, 10);
  const phases = rules.sa.nitaqat.phases;
  let idx = 0;
  phases.forEach((p, i) => { if (iso >= p.from) idx = i; });
  return idx;
}

/** يحلل قائمة أجور نصية: «4500, 5200» أو سطر لكل أجر، مع «4500×10» لعشرة موظفين بالأجر نفسه، والأرقام العربية الهندية. */
export function parseWageList(text) {
  const t = String(text || "").replace(/[٠-٩]/g, (c) => "٠١٢٣٤٥٦٧٨٩".indexOf(c)).replace(/[۰-۹]/g, (c) => "۰۱۲۳۴۵۶۷۸۹".indexOf(c)).replace(/٫/g, ".").replace(/٬/g, ",");
  const out = [];
  for (const raw of t.split(/[\n\r،;؛]+|\s+/)) {
    if (!raw) continue;
    const parts = /^\d{1,3}(,\d{3})+(\.\d+)?([x×*]\d+)?$/i.test(raw) ? [raw.replace(/,/g, "")] : raw.split(",");
    for (const p of parts) {
      const m = p.trim().match(/^(\d+(?:\.\d+)?)(?:\s*[x×*]\s*(\d+))?$/i);
      if (!m) continue;
      const wage = Number(m[1]);
      const n = Math.min(10000, Number(m[2] || 1));
      if (wage > 0) for (let i = 0; i < n; i++) out.push(wage);
    }
  }
  return out;
}

export function nitaqatSummary(wages, halfBand = true) {
  const phases = rules.sa.nitaqat.phases;
  return phases.map((P, i) => {
    let total = 0, full = 0, half = 0, zero = 0, raiseCost = 0, toRaise = 0;
    for (const w of wages) {
      const x = nitaqatWeight(w, i, halfBand);
      total += x;
      if (x === 1) full++; else if (x === 0.5) half++; else zero++;
      if (w < P.full) { raiseCost += P.full - w; toRaise++; }
    }
    return { from: P.from, full: P.full, half: P.half, halfOfficial: P.halfOfficial, total, fullCount: full, halfCount: half, zeroCount: zero, raiseCost: r2(raiseCost), toRaise };
  });
}

/**
 * البحرين — معاش القطاع الخاص للبحريني (القانون 24/1976 بعد 14/2022): 1/50 عن كل سنة من متوسط أجر آخر 5 سنوات،
 * عند 60 مع 180 شهراً، أو مبكراً مع 240 شهراً بتخفيض بحسب السن، وإلا دفعة واحدة 15% × المتوسط × الأشهر.
 */
export function bahrainPension({ age, months, avgWage, year = new Date().getFullYear() }) {
  const P = rules.bh.pension;
  const a = Number(age) || 0;
  const m = Math.max(0, Math.floor(Number(months) || 0));
  const entered = Math.max(0, Number(avgWage) || 0);
  const wage = Math.min(entered, P.wageCap);
  const years = m / 12;
  const pctRaw = years / P.divisor;
  const pct = Math.min(pctRaw, P.maxPct);
  const gross = wage * pct;
  let status, reduction = 0;
  if (a >= P.age && m >= P.minMonths) status = "oldAge";
  else if (a < P.age && m >= P.earlyMinMonths) {
    status = "early";
    reduction = (P.earlyReduction.find(([lim]) => a < lim) || [0, 0])[1];
  } else if (a >= P.age) status = "lump";
  else status = "notYet";
  const pension = status === "oldAge" || status === "early" ? gross * (1 - reduction) : 0;
  const lump = m >= P.refundBelowMonths ? P.lumpPct * wage * m : 0;
  const rates = P.employerRates;
  const employerRate = (rates.slice().reverse().find(([y]) => year >= y) || rates[0])[1];
  return {
    status, months: m, years, wage, wageCapped: entered > P.wageCap, pctRaw, pct, capped: pctRaw > P.maxPct,
    gross: r2(gross), reduction, pension: r2(pension), belowMin: pension > 0 && pension < Math.min(P.minPension, wage),
    lump: r2(lump), refundOnly: m < P.refundBelowMonths,
    atSixty: m >= P.minMonths ? r2(gross) : 0, lumpAtSixty: m >= P.minMonths ? 0 : r2(lump),
    monthsToEarly: Math.max(0, P.earlyMinMonths - m), monthsToMin: Math.max(0, P.minMonths - m),
    employee: r2(wage * P.employeeRate), employer: r2(wage * employerRate), employerRate,
  };
}

/** عُمان — سن كبار السن: 60 ويرتفع سنة كل 7 سنوات من نفاذ القانون (1/1/2024) حتى 65 (أول رفع 1/1/2031 استنتاجاً). */
export function omanOldAge(iso) {
  const O = rules.om.pension;
  const y = Number(String(iso).slice(0, 4)) || 2024;
  return Math.min(O.ageMax, O.oldAge + Math.max(0, Math.floor((y - Number(O.effective.slice(0, 4))) / O.ageStepEveryYears)));
}

/**
 * عُمان — معاش كبار السن (المادة 73): 2% × متوسط القيمة المستقبلية للأجور × سنوات الخدمة منذ 1/1/2024
 * + 2% × الراتب الأخير (12/2023) المعاد تقييمه حتى الاستحقاق × سنوات الخدمة السابقة.
 * إعادة التقييم سنوية بمتوسط نمو الأجور (3% لعامي 2024 و2025، وما بعدهما افتراض growth).
 * الخصم (المادة 78): 5% لكل سنة من السنوات الخمس الأولى قبل سن عدم الخصم، ثم 1%، بالتناسب الشهري تقديراً.
 */
export function omanPension({ gender = "m", birth, retire, priorYears = 0, finalSalary = 0, postYears = null, avgWage = 0, growth = null, guarantee = 0 }) {
  const O = rules.om.pension;
  const age = ageCalc({ birth, asOf: retire });
  if (!age) return null;
  const ageExact = age.years + age.months / 12 + age.days / 365;
  const R = toUTC(retire).getUTCFullYear();
  const gDefault = growth === null || growth === undefined || growth === "" ? O.growthDefault : Number(growth);
  const g = (y) => (O.growth[String(y)] !== undefined ? O.growth[String(y)] : gDefault);
  const factorFrom = (y) => {
    let f = 1;
    for (let t = y; t < R; t++) f *= 1 + g(t);
    return f;
  };
  const sp = toUTC(retire) > toUTC(O.effective) ? ageCalc({ birth: O.effective, asOf: retire }) : null;
  const span = sp ? sp.years + sp.months / 12 + sp.days / 365 : 0;
  const post = postYears === null || postYears === undefined || postYears === "" ? span : Math.max(0, Math.min(Number(postYears) || 0, span));
  const months = Math.round(post * 12);
  let sumF = 0;
  const startY = Number(O.effective.slice(0, 4));
  for (let i = 0; i < months; i++) sumF += factorFrom(startY + Math.floor(i / 12));
  const avgFactor = months ? sumF / months : 0;
  const wage = Math.min(Math.max(0, Number(avgWage) || 0), O.wageCap);
  const avgFV = wage * avgFactor;
  const partA = O.accrual * avgFV * post;
  const prior = Math.max(0, Number(priorYears) || 0);
  const final = Math.max(0, Number(finalSalary) || 0);
  const priorFactor = factorFrom(startY);
  let revalued = final * priorFactor;
  if (revalued > O.wageCap) revalued = Math.max(final, O.wageCap);
  const partB = O.accrual * revalued * prior;
  const gross = partA + partB;

  const oldAge = omanOldAge(retire);
  const noReductionAge = gender === "f" ? oldAge - O.womanGap : oldAge;
  const service = prior + post;
  const anyAgeYears = O.anyAgeServiceYears + (oldAge - O.oldAge);
  let status = "full", yearsEarly = 0;
  if (ageExact + 1e-9 < noReductionAge) {
    const byAge = ageExact + 1e-9 >= noReductionAge - O.earlyMaxYears && service + 1e-9 >= O.earlyMinServiceYears;
    const byService = service + 1e-9 >= anyAgeYears;
    if (byAge || byService) {
      status = "early";
      yearsEarly = noReductionAge - ageExact;
    } else status = "deferred";
  }
  const reduction = status === "early" ? Math.min(O.reductionFirstYears, yearsEarly) * O.reductionFirst + Math.max(0, yearsEarly - O.reductionFirstYears) * O.reductionAfter : 0;
  let pension = status === "deferred" ? 0 : gross * (1 - reduction);
  const g0 = Math.max(0, Number(guarantee) || 0);
  const guaranteeApplied = status !== "deferred" && g0 > pension;
  if (guaranteeApplied) pension = g0;
  return {
    age, ageExact, oldAge, noReductionAge, service, post, prior, anyAgeYears, status, yearsEarly, reduction,
    wage, wageCapped: (Number(avgWage) || 0) > O.wageCap, avgFactor, avgFV: r2(avgFV), partA: r2(partA),
    priorFactor, revalued: r2(revalued), partB: r2(partB), gross: r2(gross), pension: r2(pension), guaranteeApplied,
    transitional: prior >= O.transitionalPriorYears,
    employee: r2(wage * O.employeeRate), employer: r2(wage * O.employerRate),
  };
}

/**
 * قطر — معاش القطري (القانون 1/2022): 1/30 من راتب حساب المعاش × سنوات الاشتراك بحد 100% (م34).
 * الحكومي: آخر راتب حساب اشتراك؛ الخاص: متوسط 3 سنوات بحد 130% من راتب أولاها (م29).
 * الشروط لغير الوفاة والعجز: 25 سنة منها 20 فعلية، و50 سنة في الاستقالة (م24)، أو جدول القرار 11/2024 لمن كان في الخدمة قبل 2023 (م83).
 * التخفيض 2.5% (الاستقالة وأسباب أخرى) أو 3% (الفصل التأديبي) عن كل سنة دون 60 للرجل و55 للمرأة (م36).
 * reason: age | resign | other | disciplinary.
 */
export function qatarPension({ sector = "gov", gender = "m", reason = "age", ageYears, ageMonths = 0, years, months = 0, actualYears = null, salary, firstYearSalary = null, legacy = false, birthYear = null }) {
  const Q = rules.qa.pension;
  const roundY = (y, m) => Math.floor(Number(y) || 0) + ((Number(m) || 0) > 6 ? 1 : 0);
  const Y = roundY(years, months);
  const totalMonths = Math.floor(Number(years) || 0) * 12 + Math.floor(Number(months) || 0);
  const age = roundY(ageYears, ageMonths);
  const actual = actualYears === null || actualYears === undefined || actualYears === "" ? Y : Math.max(0, Number(actualYears) || 0);
  const entered = Math.max(0, Number(salary) || 0);
  let S = Math.min(entered, Q.salaryCap);
  let avgCapped = false;
  const first = Number(firstYearSalary) || 0;
  if (sector === "private" && first > 0 && S > Q.privateAvgCap * first) {
    S = Q.privateAvgCap * first;
    avgCapped = true;
  }
  let settleYears = Y, eligible, legacyApplied = false, th = { age: Q.resignMinAge, actual: Q.minActualYears, contrib: Q.minYears }, transitional = false, payAge = null, reduction = 0;
  if (reason === "age") {
    if (legacy && Y >= Q.legacyFullFrom) { settleYears = Math.max(Y, Q.legacyFullYears); legacyApplied = true; }
    else if (legacy && Y >= Q.legacyPartialFrom) { settleYears = Y + Q.legacyPartialAdd; legacyApplied = true; }
    eligible = legacyApplied || (Y >= Q.minYears && actual >= Q.minActualYears);
  } else {
    if (legacy && birthYear) {
      const row = Q.transitional.find(([by]) => Number(birthYear) <= by) || Q.transitional[Q.transitional.length - 1];
      th = { age: row[1], actual: row[2], contrib: row[3] };
      transitional = true;
    }
    eligible = Y >= th.contrib && actual >= th.actual;
    if (eligible && reason === "resign" && age < th.age) payAge = th.age;
    const ref = gender === "f" ? Q.refAgeFemale : Q.refAgeMale;
    reduction = Math.max(0, ref - age) * (reason === "disciplinary" ? Q.reductionDisciplinary : Q.reductionResign);
  }
  const pctRaw = settleYears / Q.divisor;
  const pct = Math.min(1, pctRaw);
  const gross = S * pct;
  let pension = eligible ? Math.max(0, gross * (1 - reduction)) : 0;
  let minApplied = false;
  if (eligible && sector === "gov" && reason === "age" && pension < Q.minPensionGov) { pension = Q.minPensionGov; minApplied = true; }
  const employeeShare = Q.employeeRate * S * totalMonths;
  const lumpRaw = S * Y;
  const lump = !eligible && totalMonths > 12 ? Math.min(lumpRaw, Q.lumpCapOfEmployeeShare * employeeShare) : 0;
  return {
    Y, totalMonths, age, actual, S, salaryCapped: entered > Q.salaryCap, avgCapped, settleYears, legacyApplied, transitional, th,
    eligible, payAge, reduction, pctRaw, pct, gross: r2(gross), pension: r2(pension), minApplied,
    lump: r2(lump), refundOnly: !eligible && totalMonths <= 12, refund: r2(employeeShare),
    employee: r2(S * Q.employeeRate), employer: r2(S * Q.employerRate),
  };
}

/**
 * مقارنة نسبة معاش التقاعد من راتب الحساب في دول الخليج الست لمواطن بلغ السن الاعتيادية، بعدد سنوات الاشتراك نفسه.
 * تبسيط: أساس الحساب يختلف بين الدول (آخر راتب أو متوسط سنوات)، والحد الأدنى والتكميلي والمكافآت خارج المقارنة.
 */
export function gccPensionCompare({ years, salary = 0 }) {
  const y = Math.max(0, Number(years) || 0);
  const S = Math.max(0, Number(salary) || 0);
  const AE = rules.ae.pension, SA = rules.sa.pension, KW = rules.kw.pension, QA = rules.qa.pension, BH = rules.bh.pension, OM = rules.om.pension;
  const rows = [
    { key: "ae-legacy", country: "ae", age: AE.legacy.retirementAge, minYears: AE.legacy.minYears, pct: y >= AE.legacy.baseYears ? Math.min(AE.legacy.maxPct, AE.legacy.basePct + (y - AE.legacy.baseYears) * AE.legacy.stepPct) : 0, base: "avg60" },
    { key: "ae-new", country: "ae", age: AE.new.retirementAge, minYears: AE.new.minYears, pct: Math.min(AE.new.maxPct, Math.min(y, AE.new.breakYears) * AE.new.accrualUpTo30 + Math.max(0, y - AE.new.breakYears) * AE.new.accrualOver30), base: "avg72" },
    { key: "sa-legacy", country: "sa", age: SA.legacy.retirementAgeHijri, minYears: SA.legacy.minMonths / 12, pct: Math.min(SA.legacy.maxPct, (y * 12) / SA.legacy.divisorMonths), base: "avg24" },
    { key: "sa-new", country: "sa", age: SA.new.retirementAge, minYears: SA.new.minMonths / 12, pct: Math.min(SA.new.maxPct, y * SA.new.accrualPerYear), base: "best180" },
    { key: "kw", country: "kw", age: KW.normalAgeMen, minYears: KW.minServiceYears, pct: y >= KW.accrualBaseYears ? Math.min(KW.maxPct, KW.accrualBase + (y - KW.accrualBaseYears) * KW.accrualPerYear) : 0, base: "kw" },
    { key: "qa", country: "qa", age: QA.retirementAge, minYears: QA.minYears, pct: Math.min(1, y / QA.divisor), base: "qa" },
    { key: "bh", country: "bh", age: BH.age, minYears: BH.minMonths / 12, pct: Math.min(BH.maxPct, y / BH.divisor), base: "avg60" },
    { key: "om", country: "om", age: OM.oldAge, minYears: 0, pct: y * OM.accrual, base: "omCareer" },
  ];
  return rows
    .map((r) => {
      const eligible = y >= r.minYears;
      const pct = r.pct;
      return { ...r, eligible, pct, pension: eligible ? r2(S * pct) : 0 };
    })
    .sort((a, b) => (b.eligible - a.eligible) || b.pct - a.pct);
}

/** أبوظبي — رقم الفترة الانتقالية: 1 من 1/12/2023 إلى 30/11/2024، و2 من 1/12/2024، وهكذا (0 قبل 1/12/2023). */
export function adPeriod(iso) {
  const d = toUTC(iso);
  if (d < toUTC(rules.ae.abuDhabiPension.newFrom)) return 0;
  return d.getUTCFullYear() - 2023 + (d.getUTCMonth() === 11 ? 1 : 0);
}

/** أبوظبي — مسارات الاستحقاق في تاريخ معين. category: new | existing. يعيد أول مسار متحقق أو null. */
export function adEligibility({ category = "new", gender = "m", children = 0, age, years, date, acquired = false }) {
  const A = rules.ae.abuDhabiPension;
  const mother = gender === "f" && Number(children) > 0;
  if (category === "new") {
    const N = A.new;
    if (age >= N.age && years >= N.minYears) return { track: "age60", credited: years };
    if (years >= N.earlyYears && age >= N.earlyAge) return { track: "early", credited: years };
    if (gender === "f" && Number(children) >= 5) {
      const row = N.mothers.slice().reverse().find(([k]) => Number(children) >= k);
      if (row && years >= row[1] && age >= row[2]) return { track: "mother", credited: years, needYears: row[1], needAge: row[2] };
    }
    return null;
  }
  const E = A.existing;
  if (acquired) return { track: "acquired", credited: Math.max(years, E.minCreditedYears) };
  const n = adPeriod(date);
  const yrs = Math.min(E.routeYearsFinal, E.routeYearsBase + E.step * n);
  const age25 = Math.min(E.route25AgeFinal, E.route25AgeFirst + E.step * Math.max(0, n - 1));
  if (years >= E.route25Years && age >= age25) return { track: "route25", credited: years, needAge: age25 };
  if (age >= E.route60Age && years >= yrs) return { track: "route60", credited: Math.max(years, E.minCreditedYears), needYears: yrs };
  if (gender === "f") {
    const ageW = Math.min(E.routeAgeFinal, E.routeWomenAgeBase + E.step * n);
    if (age >= ageW && years >= yrs) return { track: "routeWomen", credited: Math.max(years, E.minCreditedYears), needAge: ageW, needYears: yrs };
  }
  if (mother) {
    const ageM = Math.min(E.routeAgeFinal, E.routeMotherAgeBase + E.step * n);
    if (age >= ageM && years >= yrs) return { track: "routeMotherAge", credited: Math.max(years, E.minCreditedYears), needAge: ageM, needYears: yrs };
    const yrsM = Math.min(E.routeMotherServiceFinal, E.routeMotherServiceBase + E.step * n);
    if (years >= yrsM) return { track: "routeMotherService", credited: years, needYears: yrsM };
  }
  return null;
}

/**
 * أبوظبي — معاش المواطن في صندوق أبوظبي للمعاشات بعد القانون 18/2023: 3.2% عن كل سنة حتى 25 ثم 2% حتى 100% عند 35،
 * على متوسط آخر 72 شهراً، وحد أدنى 10,200 درهم، و3 رواتب عن كل سنة بعد 35، ولا خصم على المبكر.
 * غير المستحق: مكافأة 1.5 / 2 / 3 رواتب عن كل سنة (المادة 45).
 */
export function abuDhabiPension({ category = "new", gender = "m", children = 0, birth, exit, years = 0, months = 0, avgSalary = 0 }) {
  const A = rules.ae.abuDhabiPension;
  const a = ageCalc({ birth, asOf: exit });
  if (!a) return null;
  const ageAt = (iso) => {
    const x = ageCalc({ birth, asOf: iso });
    return x ? x.years + x.months / 12 + x.days / 365 : 0;
  };
  const age = a.years + a.months / 12 + a.days / 365;
  const Y = Math.max(0, Number(years) || 0) + Math.max(0, Number(months) || 0) / 12;
  const C = category === "new" ? A.new : A.existing;
  const S = Math.min(Math.max(0, Number(avgSalary) || 0), C.cap);
  // الحق المكتسب للمشترك الحالي: استيفاء شرط قديم في 30/11/2023
  let acquired = false, Y0 = null;
  if (category !== "new") {
    const E = A.existing;
    const cut = "2023-11-30";
    const after = toUTC(exit) > toUTC(cut) ? (toUTC(exit) - toUTC(cut)) / (365.25 * 86400000) : 0;
    Y0 = Math.max(0, Y - after);
    const age0 = toUTC(exit) > toUTC(cut) ? ageAt(cut) : age;
    const mother = gender === "f" && Number(children) > 0;
    acquired = Y0 >= E.oldAnyAgeYears || (mother && (Y0 >= E.oldMotherAnyAgeYears || (Y0 >= E.oldMotherAgeMinYears && age0 >= E.oldMotherAge))) ||
      (gender !== "f" && age0 >= E.oldMenAge && Y0 >= E.oldAgeMinYears) || (gender === "f" && age0 >= E.oldWomenAge && Y0 >= E.oldAgeMinYears);
  }
  const elig = adEligibility({ category, gender, children, age, years: Y, date: exit, acquired });
  const pctOf = (yrs, credited) => Math.min(A.maxPct, A.accrualFirst * Math.min(Math.max(yrs, credited || 0), A.firstYears) + A.accrualAfter * Math.max(0, Math.min(yrs, A.maxYears) - A.firstYears));
  let pct = 0, gross = 0, pension = 0, minApplied = false, excess = 0, preExcess = 0, gratuity = 0, next = null;
  // م4 ثانياً/2: السنوات الزائدة على 25 قبل 1/12/2023 لا تُحسب لها نسبة، وتُصرف عنها منفعة بالأحكام السابقة (3 رواتب للسنة، تقديراً)
  const counted = Y0 !== null && Y0 > A.firstYears ? A.firstYears + (Y - Y0) : Y;
  if (elig) {
    pct = pctOf(counted, elig.credited);
    gross = S * pct;
    pension = gross;
    if (pension < A.minPension) { pension = A.minPension; minApplied = true; }
    if (counted > A.maxYears) excess = A.excessSalariesPerYear * S * (counted - A.maxYears);
    if (counted < Y) preExcess = A.excessSalariesPerYear * S * (Y0 - A.firstYears);
  } else {
    if (Y >= 1) {
      const g = A.gratuity;
      gratuity = S * (g[0] * Math.min(Y, 5) + g[1] * Math.min(Math.max(Y - 5, 0), 5) + g[2] * Math.max(Y - 10, 0));
    }
    const at = (d, yrs) => adEligibility({ category, gender, children, age: ageAt(d), years: yrs, date: d, acquired: false });
    for (let k = 1; k <= 480; k++) {
      const d = shiftMonths(exit, k);
      if (!at(d, Y + k / 12)) continue;
      // أول يوم مستحق داخل هذا الشهر
      const prev = shiftMonths(exit, k - 1);
      let hit = { d, yrs: Y + k / 12 };
      for (let j = 1; j <= 31; j++) {
        const dj = addDaysUTC(prev, j).toISOString().slice(0, 10);
        if (dj >= d) break;
        const yrs = Y + (k - 1) / 12 + j / 365.25;
        if (at(dj, yrs)) { hit = { d: dj, yrs }; break; }
      }
      const e = at(hit.d, hit.yrs);
      next = { date: hit.d, track: e.track, need: e, years: hit.yrs, age: ageAt(hit.d) };
      break;
    }
  }
  return {
    category, age, years: Y, yearsAtCut: Y0, S, capped: (Number(avgSalary) || 0) > C.cap, period: adPeriod(exit), acquired,
    eligible: !!elig, track: elig ? elig.track : null, need: elig || null, credited: elig ? elig.credited : null,
    counted, pct, gross: r2(gross), pension: r2(pension), minApplied, excess: r2(excess), preExcess: r2(preExcess), gratuity: r2(gratuity), next,
    employee: r2(S * C.employee), employer: r2(S * C.employer), government: r2(S * (C.government || 0)),
  };
}

/**
 * الإمارات — مستهدفات التوطين في القطاع الخاص (القرار الوزاري 279/2022 و455/2023).
 * منشآت 50 عاملاً فأكثر: نمو 2% سنوياً في الوظائف المهارية (1% لكل نصف منذ 2023)، 10% بنهاية 2026.
 * القراءة A — جدول القرار 279: مواطن لكل 50 عاملاً ماهراً أو جزء منها كل سنة، وحد أدنى 1، تراكمياً فوق مواطني خط الأساس؛
 *   النصف الأول = ⌈الزيادة السنوية ÷ 2⌉ (افتراض: لا نص).
 * القراءة B — ⌈النسبة التراكمية × العمالة الماهرة⌉.
 * منشآت 20–49 في 14 نشاطاً: مواطن في 2024 وآخر في 2025 (96,000 / 108,000 عن كل ناقص).
 * إعفاء (ثانوي): مواطنو المنشأة 70% فأكثر من إجمالي عمالتها.
 */
export function uaeEmiratisation({ total, skilled, emiratis = 0, baseline = 0, sector14 = false }) {
  const E = rules.ae.emiratisation;
  const int = (x) => Math.max(0, Math.floor(Number(x) || 0));
  const W = int(total);
  if (!W) return null;
  const S = Math.min(int(skilled), W);
  const have = Math.min(int(emiratis), W);
  const base = int(baseline);
  const exempt = have / W >= E.exemptShare;
  if (W >= E.largeMin) {
    const inc = Math.max(E.minPerYear, Math.ceil(S / E.perSkilled));
    const deadlines = E.deadlines.map((d) => {
      const a = base + inc * d.fullSteps + (d.half ? Math.ceil(inc / 2) : 0);
      const b = Math.ceil(d.pct * S - 1e-9);
      const shortA = Math.max(0, a - have);
      const shortB = Math.max(0, b - have);
      return {
        date: d.date, pct: d.pct, half: !!d.half, per: d.contrib, collect: d.collect, a, b, shortA, shortB,
        contribA: exempt ? 0 : shortA * d.contrib, contribB: exempt ? 0 : shortB * d.contrib,
      };
    });
    return { scope: "large", W, S, have, base, inc, exempt, deadlines, share: have / W };
  }
  if (W >= E.smallMin && sector14) {
    const years = Object.keys(E.small.required).map((y) => {
      const req = E.small.required[y];
      const short = Math.max(0, req - have);
      return { year: Number(y), required: req, short, per: E.small.contrib[y], contrib: exempt ? 0 : short * E.small.contrib[y] };
    });
    return { scope: "small", W, S, have, exempt, years, share: have / W };
  }
  return { scope: "none", W, S, have, small: W >= E.smallMin, share: have / W };
}

/**
 * عُمان — ضريبة دخل الأفراد (المرسوم السلطاني 56/2025، من 1/1/2028):
 * الضريبة = 5% × (الإجمالي − 42,000 − التكاليف − الإعفاءات)، بحد أدنى صفر، والحد على الإجمالي قبل أي خصم.
 * التكاليف: 15% حكمية للإيجار والعمل الحر أو الفعلية. الإعفاءات: اشتراكات التقاعد (للعُماني 7.5% بسقف 3,000 شهرياً)،
 * والتعليم والصحة، والتبرعات والزكاة بحد 5% من الإجمالي، وفوائد قرض المسكن الأساسي، والدخل المعفى بطبيعته (سندات وصكوك حكومية).
 */
export function omanIncomeTax({
  omani = false, monthlySalary = 0, months = 12, gratuity = 0, pension = 0,
  rent = 0, rentActualCost = null, selfEmp = 0, selfEmpActualCost = null, other = 0, exemptIncome = 0,
  pensionContrib = null, education = 0, health = 0, donations = 0, loanInterest = 0,
}) {
  const T = rules.om.incomeTax;
  const n = (x) => Math.max(0, Number(x) || 0);
  const m = Math.min(12, Math.max(0, Number(months) || 0));
  const salary = n(monthlySalary) * m;
  const G = salary + n(gratuity) + n(pension) + n(rent) + n(selfEmp) + n(other) + n(exemptIncome);
  const costOf = (inc, actual) => (actual === null || actual === undefined || actual === "" || isNaN(Number(actual)) ? inc * T.deemedCostPct : Math.min(n(actual), inc));
  const rentCost = costOf(n(rent), rentActualCost);
  const selfCost = costOf(n(selfEmp), selfEmpActualCost);
  const autoContrib = omani ? T.spfEmployeeRate * Math.min(n(monthlySalary), T.spfWageCapMonthly) * m : 0;
  const contrib = pensionContrib === null || pensionContrib === undefined || pensionContrib === "" || isNaN(Number(pensionContrib)) ? autoContrib : n(pensionContrib);
  const donationsAllowed = Math.min(n(donations), T.donationsCapPct * G);
  const exemptions = contrib + n(education) + n(health) + donationsAllowed + n(loanInterest) + n(exemptIncome);
  const costs = rentCost + selfCost;
  const over = Math.max(0, G - T.threshold);
  const taxable = G > T.threshold ? Math.max(0, over - costs - exemptions) : 0;
  const tax = taxable * T.rate;
  // تقدير استقطاع جهة العمل: على الراتب والمكافأة والمعاش ناقص الحد واشتراك التقاعد فقط (م30/2)
  const wageBase = salary + n(gratuity) + n(pension);
  const withholding = Math.max(0, wageBase - T.threshold - contrib) * T.rate;
  return {
    G: r2(G), salary: r2(salary), over: r2(over), rentCost: r2(rentCost), selfCost: r2(selfCost), costs: r2(costs),
    contrib: r2(contrib), autoContrib: r2(autoContrib), donationsAllowed: r2(donationsAllowed), donationsCapped: n(donations) > donationsAllowed,
    exemptions: r2(exemptions), taxable: r2(taxable), tax: Math.round(tax * 1000) / 1000,
    effective: G ? tax / G : 0, filingRequired: G > T.threshold, withholding: Math.round(withholding * 1000) / 1000,
    balance: Math.round((tax - withholding) * 1000) / 1000, monthlyWithholding: m ? Math.round((withholding / m) * 1000) / 1000 : 0,
  };
}

/**
 * قطر والكويت وعُمان والبحرين — أجر العمل الإضافي. المستحق فوق الراتب = أجر الساعة × الساعات × المعامل.
 * أجر الساعة = الأجر (الأساسي في قطر وعُمان، والشامل في الكويت والبحرين) ÷ القاسم (240، والكويت 208).
 * restCash: يوم الراحة/العطلة نقداً (false = يوم بديل أو إجازة تعويضية، فلا مبلغ). consent (عُمان): false = الجرد والطوارئ.
 */
export function gccOvertime({ country, wage, day = 0, night = 0, rest = 0, holiday = 0, restCash = true, consent = true, altDivisor = false }) {
  const O = rules[country] && rules[country].overtime;
  if (!O) return null;
  const w = Math.max(0, Number(wage) || 0);
  const divisor = altDivisor ? O.divisorAlt : O.divisor;
  const hourly = w / divisor;
  const om = country === "om" && !consent;
  const mult = {
    day: om ? O.noConsentDay : O.day,
    night: O.night ? (om ? O.noConsentNight : O.night) : O.day,
    rest: om ? O.noConsentRest : O.rest,
    holiday: om ? O.noConsentHoliday : O.holiday,
  };
  const h = { day: Number(day) || 0, night: Number(night) || 0, rest: Number(rest) || 0, holiday: Number(holiday) || 0 };
  // الكويت: يوم الراحة والعطلة نقداً دائماً ومعهما يوم بديل؛ قطر: العطلة تتبع المادة 74 (نقداً دائماً)
  const cashFor = (k) => {
    if (k === "day" || k === "night") return true;
    if (country === "kw") return true;
    if (country === "qa" && k === "holiday") return true;
    return restCash;
  };
  const rows = ["day", "night", "rest", "holiday"].filter((k) => h[k] > 0).map((k) => {
    const cash = cashFor(k);
    return { type: k, hours: h[k], mult: mult[k], cash, exact: cash ? hourly * h[k] * mult[k] : 0 };
  });
  const total = rows.reduce((a, r) => a + r.exact, 0);
  const r3 = (x) => Math.round(x * 1000) / 1000;
  rows.forEach((r) => (r.amount = r3(r.exact)));
  const substituteDays = country === "kw" ? (h.rest > 0 ? 1 : 0) + (h.holiday > 0 ? 1 : 0) : 0;
  return { country, basis: O.basis, divisor, hourly: Math.round(hourly * 1000) / 1000, rows, total: r3(total), substituteDays, nightApplies: !!O.night };
}

/**
 * قطر والكويت وعُمان والبحرين — مهلة الإخطار وبدلها.
 * قطر: شهر حتى سنتين خدمة ثم شهران، والبدل على الأساسي. الكويت: 3 أشهر للأجر الشهري وشهر لغيره، والبدل على الأجر.
 * عُمان: 30 يوماً للشهري و15 لغيره، والبدل على آخر أجر شامل. البحرين: 30 يوماً، والبدل على الأساسي + العلاوة الاجتماعية.
 */
export function gccNotice({ country, wage, years = 0, monthlyPaid = true, servedDays = 0 }) {
  const N = rules[country] && rules[country].notice;
  if (!N) return null;
  const w = Math.max(0, Number(wage) || 0);
  let days;
  if (country === "qa") days = (Number(years) > N.thresholdYears ? N.monthsOver : N.monthsUpTo) * N.daysPerMonth;
  else if (country === "kw") days = (monthlyPaid ? N.monthlyMonths : N.otherMonths) * N.daysPerMonth;
  else if (country === "om") days = monthlyPaid ? N.monthlyDays : N.otherDays;
  else days = N.days;
  const daily = w / N.daysPerMonth;
  const served = Math.min(days, Math.max(0, Math.floor(Number(servedDays) || 0)));
  const unserved = days - served;
  const r3 = (x) => Math.round(x * 1000) / 1000;
  return { country, basis: N.basis, days, months: Math.round((days / N.daysPerMonth) * 100) / 100, daily: r3(daily), served, unserved, inLieu: r3(daily * unserved), full: r3(daily * days) };
}

/**
 * الإمارات — أهلية الإقامة الذهبية (10 سنوات) والخضراء (5) وإقامة المتقاعدين (5)، بحسب اللائحة 65/2022 وصفحات ICP وGDRFA وADDED.
 * status: yes | maybe (تعارض بين المصادر أو قاعدة محلية) | no. emirate: dubai | abudhabi | other.
 */
export function uaeResidencyCheck(input = {}) {
  const R = rules.ae.residency, G = R.golden, Gr = R.green, Rt = R.retirement;
  const n = (x) => Math.max(0, Number(x) || 0);
  const emirate = input.emirate || "dubai";
  const employed = !!input.employed;
  const skill = Number(input.skill) || 0;
  const degree = input.degree || "none";
  const basic = n(input.basic), total = Math.max(n(input.total), basic);
  const value = n(input.propertyValue), mortgage = Math.min(n(input.mortgage), value), equity = value - mortgage;
  const investment = n(input.investment), tax = n(input.annualTax), revenue = n(input.revenue);
  const inc1 = n(input.freelanceIncome1), inc2 = n(input.freelanceIncome2);
  const age = n(input.age), service = n(input.serviceYears), deposit = n(input.deposit), income = n(input.annualIncome);
  const out = [];
  const push = (id, visa, status, gap = 0) => out.push({ id, visa, status, gap });
  // الذهبية — المهني الماهر
  if (employed && skill >= 1 && skill <= G.skilledMaxLevel && degree === "bachelor") {
    if (basic >= G.skilledSalary) push("g-skilled", "golden", "yes");
    else if (total >= G.skilledSalary) push("g-skilled", "golden", "maybe");
    else push("g-skilled", "golden", "no", G.skilledSalary - total);
  } else push("g-skilled", "golden", "no");
  // الذهبية — العقار
  if (value >= G.property) {
    if (equity >= G.property) push("g-property", "golden", "yes");
    else push("g-property", "golden", emirate === "abudhabi" ? "no" : "maybe", G.property - equity);
  } else push("g-property", "golden", "no", value ? G.property - value : 0);
  // الذهبية — الاستثمار والضرائب وريادة الأعمال
  push("g-investment", "golden", investment >= G.investment || tax >= G.annualTax ? "yes" : "no", investment ? Math.max(0, G.investment - investment) : 0);
  push("g-entrepreneur", "golden", revenue >= G.entrepreneurRevenue ? "yes" : "no", revenue ? Math.max(0, G.entrepreneurRevenue - revenue) : 0);
  // الذهبية — الطلاب والخريجون (لمرة واحدة)
  const st = input.student || "none", score = Number(input.score) || 0, yrs = Number(input.yearsSinceGrad) || 0;
  let stStatus = "no";
  if (st === "school") stStatus = score >= G.highSchool ? "yes" : "no";
  else if (st === "uae-a") stStatus = score >= G.uaeUniA && yrs <= G.gradYears ? "yes" : "no";
  else if (st === "uae-b") stStatus = score >= G.uaeUniB && yrs <= G.gradYears ? "yes" : "no";
  else if (st === "intl-top") stStatus = score >= G.intlGpa && yrs <= G.gradYears ? "yes" : "no";
  if (st !== "none") push("g-student", "golden", stStatus);
  // الخضراء — الموظف الماهر
  if (employed && skill >= 1 && skill <= Gr.skilledMaxLevel && degree === "bachelor") {
    if (basic >= Gr.skilledSalary) push("gr-skilled", "green", "yes");
    else if (total >= Gr.skilledSalary) push("gr-skilled", "green", "maybe");
    else push("gr-skilled", "green", "no", Gr.skilledSalary - total);
  } else push("gr-skilled", "green", "no");
  // الخضراء — العمل الحر (360,000 لكل سنة بالقراءة الحرفية، أو مجموع السنتين)
  if (input.freelance && (degree === "bachelor" || degree === "diploma")) {
    if (inc1 >= Gr.freelanceIncome && inc2 >= Gr.freelanceIncome) push("gr-freelance", "green", "yes");
    else if (inc1 + inc2 >= Gr.freelanceIncome) push("gr-freelance", "green", "maybe");
    else push("gr-freelance", "green", "no", Gr.freelanceIncome - (inc1 + inc2));
  } else push("gr-freelance", "green", "no");
  // الخضراء — المستثمر أو الشريك
  push("gr-investor", "green", investment >= Gr.investor ? (emirate === "abudhabi" ? "maybe" : "yes") : "no", investment ? Math.max(0, Gr.investor - investment) : 0);
  // المتقاعد: 55 أو 15 سنة خدمة (دبي: الاثنان)، وعقار أو وديعة مليون أو دخل 240,000
  const ageOk = age >= Rt.age, serviceOk = service >= Rt.serviceYears;
  const finOk = equity >= Rt.property || deposit >= Rt.deposit || income >= Rt.income;
  const dubaiLoose = income >= Rt.dubaiIncomeReported || (deposit >= Rt.dubaiComboReported && equity >= Rt.dubaiComboReported);
  let ret = "no";
  if (finOk && (emirate === "dubai" ? ageOk && serviceOk : ageOk || serviceOk)) ret = "yes";
  else if (finOk && (ageOk || serviceOk)) ret = "maybe";
  else if (emirate === "dubai" && ageOk && dubaiLoose) ret = "maybe";
  push("retirement", "retirement", ret);
  return { results: out, equity, eligible: out.filter((r) => r.status === "yes"), possible: out.filter((r) => r.status === "maybe") };
}

/**
 * السعودية — تعويض الدفعة الواحدة في التأمينات.
 * القديم (لمن له مدة قبل 3/7/2024): متوسط آخر 24 شهراً × (10% لكل شهر من أول 60 + 12% لما زاد)، وما قبل 1/1/1422هـ بـ6% ثم 7%.
 * الجديد: مجموع اشتراكات المعاشات من الطرفين (18% ثم +1% كل يوليو حتى 22%) اسمياً، وتُقيَّم بمؤشر الأسعار (لا تحسبه الحاسبة).
 */
export function ksaLumpSum({ system = "legacy", months = 0, pre1422Months = 0, avgWage = 0, monthlyWage = 0, start, end }) {
  const L = rules.sa.lumpSum.legacy, N = rules.sa.lumpSum.new;
  if (system === "new") {
    if (!start || !end || isNaN(toUTC(start)) || isNaN(toUTC(end)) || toUTC(end) < toUTC(start)) return null;
    const w = Math.min(Math.max(0, Number(monthlyWage) || 0), rules.sa.workInjury.wageCap);
    const s = toUTC(start), e = toUTC(end);
    const rows = [];
    let total = 0, count = 0;
    let y = s.getUTCFullYear(), m = s.getUTCMonth();
    while (Date.UTC(y, m, 1) <= Date.UTC(e.getUTCFullYear(), e.getUTCMonth(), 1)) {
      const iso = new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 10);
      const rate = N.rates.filter(([d]) => iso >= d.slice(0, 7) + "-01").pop();
      const r = rate ? rate[1] : N.rates[0][1];
      total += w * r;
      count += 1;
      const last = rows[rows.length - 1];
      if (last && last.rate === r) last.months += 1;
      else rows.push({ rate: r, months: 1 });
      m += 1;
      if (m > 11) { m = 0; y += 1; }
    }
    return { system, months: count, rows, nominal: r2(total), lumpOnly: count < N.installmentsFromMonths, pensionEligibleMonths: N.pensionMinMonths };
  }
  const mm = Math.max(0, Math.floor(Number(months) || 0));
  const p = Math.min(mm, Math.max(0, Math.floor(Number(pre1422Months) || 0)));
  const avg = Math.max(0, Number(avgWage) || 0);
  const T = L.tierMonths;
  const pre60 = Math.min(p, T), post60 = Math.min(mm, T) - pre60;
  const preAbove = Math.max(0, p - T), postAbove = Math.max(0, mm - T) - preAbove;
  const factor = pre60 * L.pre1422UpTo60 + post60 * L.pctUpTo60 + preAbove * L.pre1422Above60 + postAbove * L.pctAbove60;
  const lump = avg * factor;
  const pensionNow = mm >= L.pensionMinMonths ? avg * (Math.min(mm, L.divisorMonths) / L.divisorMonths) : 0;
  const buyMonths = mm >= L.pensionMinMonths - L.buyMaxMonths && mm < L.pensionMinMonths ? L.pensionMinMonths - mm : 0;
  return {
    system, months: mm, factor: Math.round(factor * 1000) / 1000, lump: r2(lump), pensionEligible: mm >= L.pensionMinMonths, pensionNow: r2(pensionNow),
    buyMonths, buyCost: r2(buyMonths * L.buyRate * avg), pensionAfterBuy: buyMonths ? r2(avg * (L.pensionMinMonths / L.divisorMonths)) : 0,
  };
}

/**
 * السعودية — تعويضات فرع الأخطار المهنية (إصابة العمل).
 * type: temporary | permanent | death. degree كسر (0.3 = 30%). system: legacy (له مدة قبل 3/7/2024) | new.
 */
export function ksaWorkInjury({ type = "permanent", saudi = true, system = "legacy", wage = 0, days = 0, gosiDays = 0, degree = 0, age = 30, attendance = false, survivors = 1 }) {
  const W = rules.sa.workInjury;
  const avg = Math.min(Math.max(0, Number(wage) || 0), W.wageCap);
  if (type === "temporary") {
    const d = Math.max(0, Math.floor(Number(days) || 0));
    const g = Math.min(d, Math.max(0, Math.floor(Number(gosiDays) || 0)));
    const daily = avg / W.daysPerMonth;
    const total = (d - g) * daily * W.dailyPct + g * daily * W.dailyPctGosiTreatment;
    return { type, daily: r2(daily), days: d, gosiDays: g, fullPay: r2((d - g) * daily * W.dailyPct), gosiPay: r2(g * daily * W.dailyPctGosiTreatment), total: r2(total) };
  }
  const minTotal = system === "new" ? W.totalMinNew : W.totalMinLegacy;
  const totalPension = Math.max(avg, minTotal);
  if (type === "death") {
    const n = Math.max(1, Math.floor(Number(survivors) || 1));
    if (!saudi) return { type, saudi, lump: r2(avg * W.nonSaudiDeathMonths), months: W.nonSaudiDeathMonths };
    const shares = system === "new" ? W.survivorNew : W.survivorLegacy;
    const share = shares[Math.min(n, shares.length) - 1];
    const monthly = totalPension * share;
    const grant = system === "new" ? 0 : Math.min(W.deathGrantCapLegacy, totalPension * W.deathGrantMonthsLegacy);
    return { type, saudi, share, monthly: r2(monthly), grant: r2(grant) };
  }
  // دائم: كلي أو جزئي
  const deg = Math.min(1, Math.max(0, Number(degree) || 0));
  const a = Math.max(0, Number(age) || 0);
  const ageRounded = Math.floor(a) + (a - Math.floor(a) >= 0.5 ? 1 : 0);
  if (deg >= 1) {
    const att = attendance ? (system === "legacy" ? Math.min(totalPension * W.attendancePct, W.attendanceCapLegacy) : totalPension * W.attendancePct) : 0;
    const monthly = totalPension + att;
    if (!saudi) return { type, saudi, kind: "total", monthly: r2(monthly), lump: r2(monthly * W.nonSaudiTotalMonths), months: W.nonSaudiTotalMonths };
    return { type, saudi, kind: "total", monthly: r2(monthly), attendance: r2(att), minApplied: avg < minTotal };
  }
  const partialMonthly = deg * avg;
  if (deg >= W.partialPensionMin) {
    if (!saudi) return { type, saudi, kind: "partial-high", monthly: r2(partialMonthly), lump: r2(partialMonthly * W.nonSaudiPartialMonths), months: W.nonSaudiPartialMonths };
    return { type, saudi, kind: "partial-high", monthly: r2(partialMonthly) };
  }
  const months = Math.max(W.partialLumpMinMonths, W.partialLumpMonths - Math.max(0, ageRounded - W.reduceAboveAge));
  return { type, saudi, kind: "partial-low", monthly: r2(partialMonthly), months, lump: r2(partialMonthly * months) };
}

/**
 * الإمارات — تعويض إصابة العمل (المادة 37 والقرار 657/2022): الأجر أثناء العلاج كامل 6 أشهر ثم نصفه 6،
 * والوفاة والعجز الكلي أجر أساسي 24 شهراً بين 18,000 و200,000، والجزئي النسبة × تعويض الوفاة.
 */
export function uaeWorkInjury({ basic = 0, total = 0, treatmentDays = 0, degree = 0 }) {
  const W = rules.ae.workInjury;
  const b = Math.max(0, Number(basic) || 0);
  const t = Math.max(b, Number(total) || 0);
  const d = Math.max(0, Math.floor(Number(treatmentDays) || 0));
  const fullDays = Math.min(d, W.fullWageMonths * W.daysPerMonth);
  const halfDays = Math.min(Math.max(0, d - fullDays), W.halfWageMonths * W.daysPerMonth);
  const daily = t / W.daysPerMonth;
  const treatmentPay = fullDays * daily + halfDays * daily * 0.5;
  const raw = b * W.deathMonthsBasic;
  const death = Math.min(W.deathMax, Math.max(W.deathMin, raw));
  const deg = Math.min(1, Math.max(0, Number(degree) || 0));
  const partial = deg * death;
  const partialAlt = deg ? Math.min(W.deathMax, Math.max(W.deathMin, deg * raw)) : 0;
  return {
    daily: r2(daily), fullDays, halfDays, uncoveredDays: Math.max(0, d - fullDays - halfDays), fullPay: r2(fullDays * daily), halfPay: r2(halfDays * daily * 0.5), treatmentPay: r2(treatmentPay),
    raw: r2(raw), death: r2(death), clamped: raw !== death, partial: r2(partial), partialAlt: r2(partialAlt), gpssaPartial: r2(deg * W.gpssaPartialBase),
  };
}

/* ------------------------------------------------------------------ */
/* غرامات تجاوز الإقامة والتأشيرات (الإمارات والكويت وقطر) والسعودية     */
/* ------------------------------------------------------------------ */

/** غرامة بشرائح يومية: tiers = [{ upTo: آخر يوم في الشريحة (0 = بلا حد), perDay }]، وcap = 0 بلا سقف. */
function tieredDailyFine(days, tiers, cap = 0) {
  const rows = [];
  let remaining = Math.max(0, days), prev = 0, gross = 0;
  for (const t of tiers) {
    if (!remaining) break;
    const span = t.upTo ? Math.min(remaining, Math.max(0, t.upTo - prev)) : remaining;
    if (span > 0) {
      rows.push({ from: prev + 1, days: span, perDay: t.perDay, amount: span * t.perDay });
      gross += span * t.perDay;
      remaining -= span;
    }
    if (t.upTo) prev = t.upTo;
  }
  const capped = cap > 0 && gross > cap;
  // اليوم الذي يبلغ فيه المجموع السقف
  let capDay = null;
  if (cap > 0) {
    let acc = 0, d = 0, prev2 = 0;
    for (const t of tiers) {
      const len = t.upTo ? t.upTo - prev2 : Infinity;
      const need = cap - acc;
      if (need <= t.perDay * len) { capDay = d + Math.ceil(need / t.perDay); break; }
      acc += t.perDay * len; d += len; prev2 = t.upTo;
    }
  }
  return { rows, gross, total: capped ? cap : gross, capped, capDay };
}

/**
 * غرامة التجاوز: آخر يوم مسموح = تاريخ الانتهاء أو الإلغاء (أو الولادة أو الإصدار) + مهلة السماح،
 * وأيام الغرامة = تاريخ المغادرة أو التسوية − آخر يوم مسموح (يُحتسب يوم المغادرة). country: ae | kw | qa.
 */
// تواريخ UTC صريحة لنصوص "YYYY-MM-DD" حتى لا تنزاح يوماً في المناطق الزمنية السالبة
const utcDay = (x) => {
  if (x instanceof Date) return new Date(Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()));
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(x || ""));
  return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null;
};
const plusDays = (d, n) => new Date(d.getTime() + n * 86400000);
const plusMonths = (d, n) => {
  const y = d.getUTCFullYear(), mo = d.getUTCMonth() + n;
  const last = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, mo, Math.min(d.getUTCDate(), last)));
};
const dayDiff = (a, b) => Math.round((b - a) / 86400000);
const isoUTC = (d) => d.toISOString().slice(0, 10);

export function overstayFine({ country = "ae", type, event, exit }) {
  const R = rules[country] && rules[country].overstay;
  const T = R && R.types[type];
  const ev = utcDay(event), ex = utcDay(exit);
  if (!T || !ev || !ex) return null;
  const lastAllowed = T.graceMonths ? plusMonths(ev, T.graceMonths) : plusDays(ev, T.grace || 0);
  const days = Math.max(0, dayDiff(lastAllowed, ex));
  const perDay = T.perDay ?? R.perDay;
  const tiers = T.tiers || [{ upTo: 0, perDay }];
  const f = tieredDailyFine(days, tiers, T.cap || 0);
  const out = {
    country, type, grace: T.grace ?? null, graceMonths: T.graceMonths || 0,
    lastAllowed: isoUTC(lastAllowed), days, firstFineDay: days ? isoUTC(plusDays(lastAllowed, 1)) : null,
    rows: f.rows, gross: f.gross, total: f.total, capped: f.capped, cap: T.cap || 0, capDay: f.capDay,
  };
  if (T.perDayAlt) out.totalAlt = days * T.perDayAlt;
  if (T.capReported) out.totalCapReported = Math.min(f.gross, T.capReported);
  // إعفاء الإمارات لمن علقوا بإغلاق الأجواء (28/2 إلى 9/7/2026)
  if (country === "ae" && R.waiver && days && (!R.waiver.types || R.waiver.types.includes(type))) {
    const w0 = utcDay(R.waiver.from), w1 = utcDay(R.waiver.to);
    const f0 = plusDays(lastAllowed, 1);
    const a = f0 > w0 ? f0 : w0, b = ex < w1 ? ex : w1;
    const overlap = b >= a ? dayDiff(a, b) + 1 : 0;
    if (overlap) {
      out.waiverDays = overlap;
      out.totalAfterWaiver = tieredDailyFine(days - overlap, tiers, T.cap || 0).total;
    }
  }
  return out;
}

/** السعودية — غرامات الإقامة والتأشيرات بالمخالفة لا باليوم. */
export function ksaResidencyFine({ type = "iqama", offence = 1 }) {
  const F = rules.sa.residencyFines;
  const n = Math.max(1, Math.floor(Number(offence) || 1));
  if (type === "iqama") return n >= 3 ? { type, offence: n, fine: null, deportation: true } : { type, offence: n, fine: F.iqamaLate[n - 1], deportation: false };
  if (type === "finalExit") return { type, fine: F.finalExitUnused, validityDays: F.finalExitValidityDays };
  if (type === "firstIqama") return { type, fine: F.firstIqamaLateFine, days: F.firstIqamaDays };
  if (type === "visitor") return { type, fine: null, fineMax: F.visitorFineMax, jailMonthsMax: F.visitorJailMonthsMax, deportation: true };
  if (type === "exitReentry") return { type, fine: 0, banLifted: F.exitReentryBanLifted, previousBanYears: F.exitReentryBanYears };
  return null;
}

/* ------------------------------------------------------------------ */
/* السعودية — موظفو الدولة: تعويض رصيد الإجازات ومكافأة المتعاقد غير السعودي */
/* ------------------------------------------------------------------ */

/**
 * م133: آخر راتب أساسي ÷ 30 × الأيام. الوفاة والعجز الصحي: كامل الرصيد.
 * غيرهما: min(180، الرصيد القديم قبل 20/3/2018 + min(الرصيد الجديد، 72)).
 */
export function ksaGovLeaveComp({ basic = 0, newDays = 0, oldDays = 0, reason = "retirement" }) {
  const L = rules.sa.govLeave;
  const b = Math.max(0, Number(basic) || 0);
  const nd = Math.max(0, Math.floor(Number(newDays) || 0));
  const od = Math.max(0, Math.floor(Number(oldDays) || 0));
  const daily = b / L.divisor;
  const full = reason === "death" || reason === "disability";
  const days = full ? nd + od : Math.min(L.totalCap, od + Math.min(nd, L.newCap));
  return { daily: r2(daily), balance: nd + od, days, lostDays: nd + od - days, amount: r2(days * daily), full, newCounted: full ? nd : Math.min(nd, L.newCap, Math.max(0, L.totalCap - od)), oldCounted: full ? od : Math.min(od, L.totalCap) };
}

/**
 * م18 من نموذج العقد: نصف راتب شهر عن كل سنة كاملة بشرط 3 سنوات متصلة، بحد 50,000.
 * الاستقالة لا تنقصها، والفصل التأديبي يسقطها (م19)، وإلغاء الوظيفة: راتب شهرين أو باقي العقد أيهما أقل.
 */
export function ksaGovContractorAward({ salary = 0, years = 0, months = 0, reason = "end", remainingMonths = 0 }) {
  const C = rules.sa.govContractor;
  const s = Math.max(0, Number(salary) || 0);
  const totalMonths = Math.max(0, Math.floor(Number(years) || 0) * 12 + Math.floor(Number(months) || 0));
  const fullYears = Math.floor(totalMonths / 12);
  const eligible = fullYears >= C.minYears;
  const raw = eligible ? C.monthsPerYear * s * fullYears : 0;
  const award = Math.min(C.cap, raw);
  const out = { fullYears, eligible, raw: r2(raw), capped: raw > C.cap, award: r2(award), reason };
  if (reason === "disciplinary") return { ...out, award: 0, forfeited: true };
  if (reason === "abolished") {
    const comp = Math.min(C.abolishedMonths, Math.max(0, Number(remainingMonths) || 0)) * s;
    return { ...out, compensation: r2(comp) };
  }
  if (reason === "workInjury") return { ...out, award: 0, treatedAsSaudi: true };
  return out;
}

/* ------------------------------------------------------------------ */
/* العطل الرسمية في الخليج: المواعيد القادمة وأجر العمل فيها            */
/* ------------------------------------------------------------------ */

/** يقسم قائمة تواريخ ISO إلى فترات متصلة: [{start, end, days}] */
export function dateRuns(dates = []) {
  const sorted = [...dates].sort();
  const runs = [];
  for (const d of sorted) {
    const last = runs[runs.length - 1];
    if (last && dayDiff(utcDay(last.end), utcDay(d)) === 1) { last.end = d; last.days++; }
    else runs.push({ start: d, end: d, days: 1 });
  }
  return runs;
}

/** العطل القادمة من تاريخ معين (افتراضياً اليوم)، مرتبة، مع عدد الأيام المتبقية. */
export function upcomingHolidays({ country = "ae", from = new Date() }) {
  const H = rules[country] && rules[country].holidays;
  if (!H) return [];
  const today = utcDay(from);
  const out = [];
  for (const it of H.items) {
    for (const [year, list] of [[2026, it.d2026], [2027, it.d2027]]) {
      for (const run of dateRuns(list || [])) {
        if (utcDay(run.end) < today) continue;
        const alt = year === 2027 && it.alt2027 ? dateRuns(it.alt2027).find((x) => Math.abs(dayDiff(utcDay(x.start), utcDay(run.start))) <= 3) : null;
        out.push({ id: it.id, ar: it.ar, en: it.en, start: run.start, end: run.end, days: run.days, alt: alt && (alt.start !== run.start || alt.end !== run.end) ? alt : null, official: year === 2026 ? !!it.official2026 : !!it.official2027, hijri: !!it.hijri, daysUntil: Math.max(0, dayDiff(today, utcDay(run.start))), ongoing: utcDay(run.start) <= today });
      }
    }
  }
  return out.sort((a, b) => a.start.localeCompare(b.start));
}

/**
 * أجر العمل يوم العطلة الرسمية فوق الراتب الشهري، بحسب الدولة:
 * ae: أجر اليوم (الشامل ÷ 30) + 50% من الأساسي اليومي، أو يوم راحة بديل.
 * sa: كل ساعة = الفعلي ÷ 240 + 50% × الأساسي ÷ 240.
 * qa: الأساسي ÷ 240 × 1.25 (× 1.5 بين 9 مساءً و3 صباحاً).
 * kw: أجر مضاعف (2 × الشامل ÷ 26) ومعه يوم بديل؛ والقراءة الدنيا 1×.
 * om: بموافقة العامل أجر اليوم + 100% من الأساسي اليومي (2 × الأساسي ÷ 30)، ودونها 3×.
 * bh: أجر اليوم + 150% (2.5 × الشامل ÷ 30)، أو يوم بديل باختيار العامل؛ والقراءة الدنيا 1.5×.
 */
export function holidayWorkPay({ country = "ae", basic = 0, total = 0, days = 1, hours = 8, nightHours = 0, consent = true }) {
  const W = rules[country].holidays.workPay;
  const b = Math.max(0, Number(basic) || 0);
  const t = Math.max(b, Number(total) || 0) || b;
  const d = Math.max(0, Number(days) || 0);
  const h = Math.max(0, Math.min(24, Number(hours) || 0));
  const n = Math.max(0, Math.min(h, Number(nightHours) || 0));
  if (country === "ae") {
    const dayWage = t / 30, premium = W.premiumOnBasic * b / 30;
    return { country, perDay: r2(dayWage + premium), dayWage: r2(dayWage), premium: r2(premium), total: r2(d * (dayWage + premium)), substituteDays: d };
  }
  if (country === "sa") {
    const hourly = t / W.hourlyDivisor + W.premiumOnBasic * b / W.hourlyDivisor;
    return { country, hourly: r2(hourly), actualHourly: r2(t / W.hourlyDivisor), premiumHourly: r2(W.premiumOnBasic * b / W.hourlyDivisor), hours: d * h, total: r2(d * h * hourly), compLeaveHours: d * h * W.compLeaveHoursPerHour };
  }
  if (country === "qa") {
    const hb = b / W.hourlyDivisor;
    const dayPart = (h - n) * hb * W.multiplier, nightPart = n * hb * W.nightMultiplier;
    return { country, hourlyBasic: r2(hb), dayHours: d * (h - n), nightHours: d * n, total: r2(d * (dayPart + nightPart)) };
  }
  if (country === "kw") {
    const daily = t / W.dailyDivisor, dailyAlt = t / W.dailyDivisorAlt;
    return { country, daily: r2(daily), total: r2(d * W.multiplier * daily), totalMin: r2(d * W.multiplierAlt * daily), total30: r2(d * W.multiplier * dailyAlt), substituteDays: d };
  }
  if (country === "om") {
    const dailyBasic = b / 30;
    const mult = consent ? W.multiplier : W.multiplierNoConsent;
    return { country, dailyBasic: r2(dailyBasic), consent, total: r2(d * mult * dailyBasic), totalGrossDay: consent ? r2(d * (t / 30 + dailyBasic)) : null, compDays: consent ? d : d * W.compDaysPerDayNoConsent };
  }
  if (country === "bh") {
    const daily = t / 30;
    return { country, daily: r2(daily), total: r2(d * W.multiplier * daily), totalMin: r2(d * W.multiplierAlt * daily), substituteDays: d };
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* إعانات الباحثين عن عمل: حافز (السعودية)، الأمان الوظيفي (عُمان)، التعطل (البحرين) */
/* ------------------------------------------------------------------ */

const rnd3 = (x) => Math.round(x * 1000) / 1000;
const monthsBetween = (a, b) => {
  const x = utcDay(a), y = utcDay(b);
  if (!x || !y) return null;
  let mth = (y.getUTCFullYear() - x.getUTCFullYear()) * 12 + (y.getUTCMonth() - x.getUTCMonth());
  if (y.getUTCDate() < x.getUTCDate()) mth--;
  return mth;
};

/**
 * حافز (إعانة البحث عن عمل): 2,000 × 4 ثم 1,500 × 4 ثم 1,000 × 4 ثم 750 × 3، يُخصم دخل الفرد الشهري وأدنى صرف 100،
 * ويتوقف إن بلغ الدخل الإعانة أو ببلوغ 40. الأسرة: الحد = 3,600 + 1,200 × الأفراد (6,000–22,800) شرط أهلية لا خصم.
 */
export function ksaHafiz({ birth, today = new Date(), status = "graduate", eventDate = null, income = 0, priorPayments = 0, familySize = 2, familyIncome = 0 }) {
  const H = rules.sa.hafiz;
  const t = utcDay(today), b = utcDay(birth);
  const ageMonths = b ? monthsBetween(b, t) : null;
  const age = ageMonths === null ? null : Math.floor(ageMonths / 12);
  const fs = Math.max(2, Math.floor(Number(familySize) || 2));
  const familyCap = Math.min(H.familyCapMax, Math.max(H.familyCapMin, H.familyCapBase + H.familyCapPerMember * fs));
  const reasons = [];
  if (age !== null && age < H.minAge) reasons.push("young");
  if (age !== null && age >= H.maxAge) reasons.push("old");
  if ((Number(familyIncome) || 0) > familyCap) reasons.push("family");
  let waitUntil = null;
  if (status === "graduate" && eventDate) {
    const since = monthsBetween(eventDate, t);
    if (since !== null && since >= H.graduateWindowMonths) reasons.push("graduateWindow");
  }
  if (status === "worked" && eventDate) {
    const since = monthsBetween(eventDate, t);
    if (since !== null && since < H.waitAfterJobMonths) { reasons.push("wait"); waitUntil = isoUTC(plusMonths(utcDay(eventDate), H.waitAfterJobMonths)); }
  }
  // جدول الدفعات
  const inc = Math.max(0, Number(income) || 0);
  const flat = H.tiers.flatMap((x) => Array(x.months).fill(x.amount));
  const start = Math.max(0, Math.min(flat.length, Math.floor(Number(priorPayments) || 0)));
  const monthsTo40 = ageMonths === null ? Infinity : Math.max(0, H.maxAge * 12 - ageMonths);
  const rows = [];
  let total = 0, stoppedBy = null;
  for (let i = start; i < flat.length; i++) {
    const n = i - start;
    if (n >= monthsTo40) { stoppedBy = "age"; break; }
    const base = flat[i];
    if (inc >= base) { stoppedBy = "income"; break; }
    const pay = Math.max(H.minPayment, base - inc);
    rows.push({ month: i + 1, base, pay });
    total += pay;
  }
  return { age, familyCap, eligible: reasons.length === 0, reasons, waitUntil, rows, total, maxTotal: flat.reduce((a, x) => a + x, 0), stoppedBy, payments: rows.length };
}

/** عُمان — بدل الأمان الوظيفي (قاعدة فبراير 2026): 60% × 6 ثم 50% × 3 ثم 40% × 3 من متوسط أجر سنتين، بحد أدنى 115 أو الأجر، بلا سقف. */
export function omanJobSecurity({ avgWage = 0, reason = "termination" }) {
  const J = rules.om.jobSecurity;
  const w = Math.max(0, Number(avgWage) || 0);
  const eligible = reason === "termination";
  const rows = J.schedule.map((s) => {
    const monthly = Math.max(s.rate * w, Math.min(J.minimum, w));
    return { months: s.months, rate: s.rate, monthly: rnd3(monthly), amount: rnd3(monthly * s.months), raisedToMin: s.rate * w < Math.min(J.minimum, w) };
  });
  const total = rows.reduce((a, x) => a + x.amount, 0);
  return { eligible, rows, total: eligible ? rnd3(total) : 0, contribEmployee: rnd3(w * J.contribEmployee), contribEmployer: rnd3(w * J.contribEmployer), months: J.schedule.reduce((a, x) => a + x.months, 0) };
}

/** البحرين — التعويض 60% من متوسط أجر 12 شهراً (200–1,000) حتى 9 أشهر بعد 12 شهر اشتراك متصلة، والإعانة 200/150 للبحريني حتى 9 أشهر. */
export function bahrainUnemployment({ avgWage = 0, contribMonths = 12, reason = "termination", bahraini = true, graduate = true }) {
  const U = rules.bh.unemployment;
  const w = Math.max(0, Number(avgWage) || 0);
  if (reason === "resignation" || reason === "disciplinary") return { kind: "none", reason };
  const allowance = graduate ? U.allowanceGraduate : U.allowanceOther;
  if (reason === "firstJob" || (Number(contribMonths) || 0) < U.firstTimeMonths) {
    if (!bahraini) return { kind: "none", reason: "foreignAllowance" };
    return { kind: "allowance", monthly: allowance, months: U.allowanceMonths, total: allowance * U.allowanceMonths, short: reason !== "firstJob" };
  }
  const raw = U.compRate * w;
  const monthly = Math.min(U.compMax, Math.max(raw, Math.min(U.compMin, w)));
  return { kind: "comp", raw: rnd3(raw), monthly: rnd3(monthly), months: U.compMonths, total: rnd3(monthly * U.compMonths), capped: raw > U.compMax, raisedToMin: raw < Math.min(U.compMin, w), contribEmployee: rnd3(w * U.contribEmployee) };
}

/* ------------------------------------------------------------------ */
/* الإمارات — نافس (قواعد 1 سبتمبر 2026) والكويت — دعم العمالة الوطنية  */
/* ------------------------------------------------------------------ */

/**
 * دعم الرواتب وعلاوة الأبناء و«اشتراك» من نافس.
 * المستفيد الجديد: المبلغ بحسب المؤهل إن كان الإجمالي 6,000–20,000. المستفيد الحالي (مسجل حتى 14/8/2026):
 * ينقص 500 كل 6 أشهر من 1/9/2026 حتى المبلغ الجديد (الراتب حتى 20,000) أو الصفر (فوقه). وتحت 6,000:
 * يتوقف تحت مظلة الوزارة والمصرف المركزي، ويُصرف خارجها 100% ثم 70% ثم 30% حتى نوفمبر 2027.
 */
export function uaeNafis({ category = "emirati", status = "new", education = "bachelor", family = false, salary = 0, current = 0, mohre = true, children = 0, claimant = "father", spouseGov = false, pensionShare = "new", marriageYears = 0, exempt = false, today } = {}) {
  const N = rules.ae.nafis;
  const s = Math.max(0, Number(salary) || 0);
  const kids = Math.max(0, Math.floor(Number(children) || 0));
  const t = utcDay(today || new Date());
  const out = { category, status, salary: s, support: { amount: 0, rows: [], reason: null }, child: { eligible: false, amount: 0, reason: null }, pension: { eligible: false, amount: 0, pct: 0 }, total: 0 };

  if (category !== "emirati") {
    const S = category === "wife" ? N.special.wife : N.special.motherChild;
    let reason = null;
    if (education !== "bachelor") reason = "degree";
    else if (s < N.minSalary) reason = "belowMin";
    else if (s > S.maxSalary) reason = "aboveMax";
    else if (category === "wife") {
      const y = Number(marriageYears) || 0;
      const ok = kids >= S.minChildren || y >= S.minYears || (exempt && y >= S.exemptYears);
      if (!ok) reason = exempt ? "exemptYears" : "family";
    }
    out.support = { amount: reason ? 0 : S.max, upTo: true, rows: [], reason, maxSalary: S.maxSalary };
    out.child.reason = "notEmirati";
    out.total = out.support.amount;
    return out;
  }

  const newAmount = education === "below" ? (family ? N.amounts.belowFamily : N.amounts.below) : N.amounts[education];
  const first = utcDay(N.firstStep);
  if (status === "new") {
    let reason = null;
    if (s < N.minSalary) reason = "belowMin";
    else if (s > N.maxSalary) reason = "aboveMax";
    out.support = { amount: reason ? 0 : newAmount, newAmount, rows: [], reason };
  } else {
    let start = Math.max(0, Number(current) || 0);
    let assumed = null;
    if (!start) {
      if (education === "below") { start = newAmount; assumed = "noLegacy"; }
      else if (s <= N.legacy.lowMax) { start = N.legacy.low[education]; assumed = "low"; }
      else if (s <= N.legacy.highMax) { start = N.legacy.high[education]; assumed = "high"; }
      else assumed = "aboveOld";
    }
    const rows = [];
    let reason = null;
    let target = s > N.maxSalary ? 0 : newAmount;
    if (!start) { reason = "aboveOld"; }
    else if (s < N.minSalary && mohre) {
      reason = "suspended";
      rows.push({ from: N.firstStep, to: null, amount: 0 });
      target = 0;
    } else if (s < N.minSalary) {
      reason = "outside";
      for (const p of N.outside) rows.push({ from: p.from, to: p.to, amount: r2(start * p.pct), pct: p.pct, months: monthsBetween(utcDay(p.from), plusDays(utcDay(p.to), 1)) });
      rows.push({ from: isoUTC(plusDays(utcDay(N.outside[N.outside.length - 1].to), 1)), to: null, amount: 0 });
      target = 0;
    } else if (start <= target) {
      reason = "noCut";
      rows.push({ from: N.firstStep, to: null, amount: start });
    } else {
      let amt = start, k = 0;
      while (amt > target) {
        amt = Math.max(target, amt - N.step);
        const from = plusMonths(first, k * N.stepMonths);
        rows.push({ from: isoUTC(from), to: amt > target ? isoUTC(plusDays(plusMonths(first, (k + 1) * N.stepMonths), -1)) : null, amount: amt, months: amt > target ? N.stepMonths : null });
        k++;
      }
    }
    let amount = start;
    if (t >= first) for (const r of rows) if (t >= utcDay(r.from)) amount = r.amount;
    const finite = rows.length && rows[rows.length - 1].amount === 0;
    const remaining = finite ? rows.filter((r) => r.to).reduce((a, r) => a + r.amount * (r.months || 0), 0) : null;
    const endsOn = finite ? rows[rows.length - 1].from : null;
    out.support = { amount: reason === "aboveOld" ? 0 : amount, start, assumed, target, newAmount, rows, reason, remaining, endsOn, before: t < first };
  }

  // علاوة الأبناء
  let cr = null;
  if (claimant === "motherOther") cr = "claimant";
  else if (spouseGov) cr = "spouseGov";
  else if (s < N.minSalary) cr = "belowMin";
  else if (s > N.child.maxSalary) cr = "aboveMax";
  else if (!kids) cr = "noKids";
  out.child = { eligible: !cr, amount: cr ? 0 : kids * N.child.perChild, reason: cr, kids };

  // «اشتراك»: حصة المؤمن عليه
  const pct = pensionShare === "old" ? N.pension.shareOld : N.pension.shareNew;
  const pe = s >= N.minSalary && s <= N.pension.maxSalary;
  out.pension = { eligible: pe, amount: pe ? r2(s * pct) : 0, pct };
  out.total = r2(out.support.amount + out.child.amount);
  return out;
}

/** نافس — الدعم المالي المؤقت لمن فقد عمله: 7,000 + 4,500 للزوج غير العامل + 2,400/2,400/1,600 للأبناء، ناقصاً الدخل الآخر، 6 أشهر متتالية و12 إجمالاً. */
export function uaeNafisJobLoss({ reason = "termination", age = 30, spouse = true, children = 0, otherIncome = 0 } = {}) {
  const J = rules.ae.nafis.jobLoss;
  const a = Number(age) || 0;
  if (reason !== "termination") return { eligible: false, why: reason };
  if (a < J.minAge || a > J.maxAge) return { eligible: false, why: "age" };
  const kids = Math.max(0, Math.floor(Number(children) || 0));
  const rows = [{ k: "self", amount: J.self }];
  if (spouse) rows.push({ k: "spouse", amount: J.spouse });
  J.children.slice(0, kids).forEach((amount, i) => rows.push({ k: "child", n: i + 1, amount }));
  const gross = rows.reduce((x, r) => x + r.amount, 0);
  const deduction = Math.min(gross, Math.max(0, Number(otherIncome) || 0));
  const monthly = gross - deduction;
  return { eligible: true, rows, gross, deduction, monthly, kidsCounted: Math.min(kids, J.children.length), kidsExtra: Math.max(0, kids - J.children.length), consecutive: J.maxConsecutive, maxMonths: J.maxMonths, totalConsecutive: monthly * J.maxConsecutive, totalMax: monthly * J.maxMonths };
}

/** الكويت — دعم العمالة الوطنية: جدول الفئة (العلاوة الاجتماعية + 220 + زيادة المؤهل + فرق 25%) − 50 فوق 1,250 + 50 لكل ولد حتى 7 + الدراسات العليا والإعاقة. */
export function kuwaitLabourSupport({ category = "uniOther", married = false, children = 0, degree = "none", disability = "none", salary = 0 } = {}) {
  const L = rules.kw.labourSupport;
  const C = L.categories.find((c) => c.id === category) || L.categories[2];
  const i = married ? 1 : 0;
  const social = C.social[i];
  const diff = Math.max(L.diffMin, Math.round(social * L.diffPct));
  const base = C.total[i];
  const s = Math.max(0, Number(salary) || 0);
  const deduction = s > L.bonusThreshold ? L.bonusDeduction : 0;
  const kids = Math.max(0, Math.floor(Number(children) || 0));
  const kidsCounted = Math.min(kids, L.maxChildren);
  const childAmt = kidsCounted * L.perChild;
  const degreeAmt = degree === "phd" ? L.phd : degree === "masters" ? L.masters : 0;
  const disabilityAmt = disability === "severe" ? L.disabilitySevere : disability === "mild" ? L.disabilityMild : 0;
  const total = base - deduction + childAmt + degreeAmt + disabilityAmt;
  const alt = C.disputed ? C.disputed[i] - deduction + childAmt + degreeAmt + disabilityAmt : null;
  return { category: C.id, social, fixed: L.fixed, qual: C.qual, diff, base, deduction, kids, kidsCounted, childAmt, degreeAmt, disabilityAmt, total, alt, disputedBase: C.disputed ? C.disputed[i] : null, formulaOk: social + L.fixed + C.qual + diff === base };
}

/** مقارنة أنظمة التعطل في الخليج: ما يستحقه المواطن أو الوافد في دولة واحدة بحسب الأجر وسبب ترك العمل. */
export function gccUnemployment({ country = "ae", national = true, wage = 0, reason = "termination" } = {}) {
  const w = Math.max(0, Number(wage) || 0);
  const involuntary = reason === "termination";
  const out = [];
  const row = (id, eligible, monthly, months, total, why = null, extra = {}) => out.push({ id, eligible, monthly: eligible ? monthly : 0, months, total: eligible ? total : 0, why, ...extra });
  if (country === "ae") {
    const i = iloe({ basicSalary: w });
    row("ae-iloe", involuntary, i.monthly, i.months, i.total, involuntary ? null : reason, { capped: i.capped, cap: i.cap });
    if (national) {
      const n = uaeNafisJobLoss({ reason: involuntary ? "termination" : reason, spouse: false, children: 0 });
      row("ae-nafis", involuntary, n.monthly || 0, n.consecutive || 6, n.totalConsecutive || 0, involuntary ? null : reason, { maxMonths: 12 });
    }
  } else if (country === "sa") {
    if (national) {
      const s = ksaSaned({ avgWage: w, months: 12 });
      row("sa-saned", involuntary, s.first, 12, s.total, involuntary ? null : reason, { after: s.after });
      row("sa-hafiz", false, 0, 15, 0, "hafizLater");
    } else row("sa-none", false, 0, 0, 0, "saudiOnly");
  } else if (country === "om") {
    if (national) {
      const o = omanJobSecurity({ avgWage: w, reason: involuntary ? "termination" : reason });
      row("om-job-security", o.eligible, o.rows[0].monthly, o.months, o.total, o.eligible ? null : reason);
    } else row("om-none", false, 0, 0, 0, "omaniOnly");
  } else if (country === "bh") {
    const b = bahrainUnemployment({ avgWage: w, contribMonths: 12, reason: involuntary ? "termination" : reason, bahraini: national });
    row("bh-unemployment", b.kind === "comp", b.monthly || 0, b.months || 9, b.total || 0, b.kind === "comp" ? null : reason, { capped: b.capped, raisedToMin: b.raisedToMin });
  } else row(country + "-none", false, 0, 0, 0, "notCovered");
  const best = out.filter((x) => x.eligible).sort((a, b) => b.total - a.total)[0] || null;
  return { country, national, wage: w, rows: out, best };
}

/* ------------------------------------------------------------------ */
/* المناسبات الهجرية القادمة وساعات الدوام في رمضان (الدول الست)        */
/* ------------------------------------------------------------------ */

const HIJRI_EVENTS = { ramadan: [9, 1], eidFitr: [10, 1], arafat: [12, 9], eidAdha: [12, 10], hijriNewYear: [1, 1] };

/** عدد الأيام حتى المناسبة الهجرية القادمة بتقويم أم القرى، مع حالة «رمضان الآن». */
export function hijriEventCountdown({ event = "ramadan", today } = {}) {
  const t = utcDay(today || new Date());
  const h = hijriParts(t);
  if (!h) return null;
  const [mo, d] = HIJRI_EVENTS[event] || HIJRI_EVENTS.ramadan;
  let y = h.year;
  let iso = hijriToGregorian({ year: y, month: mo, day: d });
  if (!iso || utcDay(iso) < t) { y += 1; iso = hijriToGregorian({ year: y, month: mo, day: d }); }
  const days = dayDiff(t, utcDay(iso));
  const out = { event, today: isoUTC(t), hijriToday: h, hijriYear: y, date: iso, days, weeks: Math.floor(days / 7), restDays: days % 7 };
  if (event === "ramadan") {
    out.length = hijriMonthLength(y, 9);
    out.eid = hijriToGregorian({ year: y, month: 10, day: 1 });
    if (h.month === 9) {
      const eidNow = hijriToGregorian({ year: h.year, month: 10, day: 1 });
      out.ongoing = { day: h.day, length: hijriMonthLength(h.year, 9), eid: eidNow, daysToEid: dayDiff(t, utcDay(eidNow)) };
    }
  }
  return out;
}

/** ساعات الدوام في رمضان بحسب الدولة: الإمارات ساعتان أقل للجميع، والسعودية وعُمان والبحرين للمسلم، وقطر والكويت للجميع. */
export function ramadanHours({ country = "sa", normal = 8, days = 5, muslim = true } = {}) {
  const n = Math.max(0, Number(normal) || 0);
  const dd = Math.max(1, Math.min(7, Math.round(Number(days) || 5)));
  let cfg;
  if (country === "ae") cfg = { minus: rules.ae.workHours.ramadanReductionPerDay, all: true };
  else if (country === "sa") cfg = { daily: rules.sa.workHours.ramadanMuslimPerDay, weekly: rules.sa.workHours.ramadanMuslimPerWeek, all: false };
  else {
    const O = rules[country]?.overtime;
    if (!O) return null;
    cfg = { daily: O.ramadanDaily, weekly: O.ramadanWeekly, all: !!O.ramadanAll };
  }
  const applies = cfg.all || muslim;
  let daily = n;
  if (applies) daily = cfg.minus ? Math.max(0, n - cfg.minus) : Math.min(n, cfg.daily ?? Infinity, cfg.weekly ? cfg.weekly / dd : Infinity);
  daily = r2(daily);
  return { country, applies, all: cfg.all, normalDaily: n, normalWeekly: r2(n * dd), daily, weekly: r2(daily * dd), cut: r2(n - daily), capDaily: cfg.daily ?? null, capWeekly: cfg.weekly ?? null, minus: cfg.minus ?? null, days: dd };
}

/** شبكة الشهر الهجري بتقويم أم القرى: أيامه بتواريخها الميلادية، ويوم الأسبوع لأوله (0 = الأحد). */
export function hijriMonthGrid({ year, month }) {
  const y = Number(year), m = Number(month);
  const len = hijriMonthLength(y, m);
  const start = hijriToGregorian({ year: y, month: m, day: 1 });
  if (!len || !start) return null;
  const s = utcDay(start);
  const days = Array.from({ length: len }, (_, i) => ({ d: i + 1, iso: isoUTC(plusDays(s, i)) }));
  return { year: y, month: m, length: len, start, end: days[len - 1].iso, firstWeekday: s.getUTCDay(), days };
}

/* ------------------------------------------------------------------ */
/* الراتب الصافي واشتراكات التأمينات: الإمارات والكويت وقطر والبحرين وعُمان */
/* ------------------------------------------------------------------ */

const sumBy = (rows, k) => rows.reduce((a, r) => a + (r[k] || 0), 0);
const finishNet = (gross, base, rows, dp = 2) => {
  const rd = (x) => Math.round(x * 10 ** dp) / 10 ** dp;
  rows.forEach((r) => { r.employee = rd(r.employee || 0); r.employer = rd(r.employer || 0); r.gov = rd(r.gov || 0); });
  const employee = rd(sumBy(rows, "employee")), employer = rd(sumBy(rows, "employer")), gov = rd(sumBy(rows, "gov"));
  return { gross: rd(gross), base: rd(base), rows, employee, employer, gov, net: rd(gross - employee), cost: rd(gross + employer) };
};

/** الإمارات: اشتراك المواطن في الهيئة الاتحادية (جديد/قديم) أو صندوق أبوظبي (جديد/حالي) أو صندوق الشارقة، والوافد بلا اشتراك. */
export function uaeNetSalary({ national = true, fund = "gpssaNew", sector = "private", basic = 0, housing = 0, other = 0, nafis = false } = {}) {
  const C = rules.ae.contrib;
  const b = Math.max(0, Number(basic) || 0), h = Math.max(0, Number(housing) || 0), o = Math.max(0, Number(other) || 0);
  const gross = b + h + o;
  if (!national) return { ...finishNet(gross, 0, []), national: false, iloePremium: b <= rules.ae.iloe.categoryAMaxBasic ? rules.ae.iloe.premiumA : rules.ae.iloe.premiumB };
  const F = C[fund] || C.gpssaNew;
  let raw = fund === "sharjah" ? b + o : gross;
  let min = 0, max = Infinity;
  if (fund === "gpssaNew") { min = sector === "private" ? F.privateMin : 0; max = sector === "private" ? F.privateMax : F.govMax; }
  else if (fund === "gpssaOld") { min = sector === "private" ? F.privateMin : 0; max = sector === "private" ? F.privateMax : F.govMax; }
  else if (fund === "adpfNew" || fund === "adpfCurrent") { min = sector === "private" ? F.privateMin : 0; max = F.max; }
  const base = Math.min(max, Math.max(min, raw));
  let employerPct = F.employer, govPct = 0;
  if (sector === "private" && fund === "gpssaNew" && base < F.govShareBelow) { govPct = F.govShare; employerPct = F.employer - F.govShare; }
  if (sector === "private" && fund === "gpssaOld") { govPct = F.govShare; employerPct = F.employer - F.govShare; }
  const nafisCovers = !!nafis && sector === "private" && gross >= C.nafisMin && gross <= C.nafisMax;
  const rows = [{ id: "pension", employee: nafisCovers ? 0 : base * F.employee, employer: base * employerPct, gov: base * govPct, nafis: nafisCovers ? base * F.employee : 0 }];
  const out = finishNet(gross, base, rows);
  out.national = true; out.employeePct = F.employee; out.employerPct = employerPct; out.govPct = govPct;
  out.nafis = nafisCovers ? Math.round(base * F.employee * 100) / 100 : 0;
  out.raisedToMin = raw < min; out.capped = raw > max;
  if (fund === "adpfCurrent") out.govAnnualPct = F.govAnnual;
  return out;
}

/** الكويت: للكويتي الأساسي حتى 1,500 والتكميلي حتى 2,750 وزيادة المعاشات والمكافأة المالية والبطالة (للأهلي)، والوافد بلا اشتراك. */
export function kuwaitNetSalary({ national = true, sector = "private", salary = 0 } = {}) {
  const C = rules.kw.contrib;
  const gross = Math.max(0, Number(salary) || 0);
  if (!national) return { ...finishNet(gross, 0, [], 3), national: false };
  const raw = sector === "private" ? Math.max(C.privateMin, gross) : gross;
  const total = Math.min(C.totalCap, raw);
  const bands = { basic: Math.min(C.basicCap, raw), supp: Math.max(0, total - C.basicCap), total };
  const rows = C.branches.filter((x) => !(x.privateOnly && sector !== "private")).map((x) => ({ id: x.id, base: bands[x.band], employee: bands[x.band] * x.employee, employer: bands[x.band] * x.employer }));
  const out = finishNet(gross, total, rows, 3);
  out.national = true; out.raisedToMin = sector === "private" && gross < C.privateMin; out.capped = raw > C.totalCap;
  return out;
}

/** قطر: للقطري 7% و14% على الأساسي والعلاوة الاجتماعية وبدل السكن (بحد 6,000، والعيني كأنه نقدي) بسقف 100,000. */
export function qatarNetSalary({ national = true, basic = 0, social = 0, housing = 0, other = 0 } = {}) {
  const C = rules.qa.contrib;
  const b = Math.max(0, Number(basic) || 0), s = Math.max(0, Number(social) || 0), h = Math.max(0, Number(housing) || 0), o = Math.max(0, Number(other) || 0);
  const gross = b + s + h + o;
  if (!national) return { ...finishNet(gross, 0, []), national: false };
  const raw = b + s + Math.min(C.housingCap, h);
  const base = Math.min(C.max, raw);
  const out = finishNet(gross, base, [{ id: "pension", employee: base * C.employee, employer: base * C.employer }]);
  out.national = true; out.housingCapped = h > C.housingCap; out.capped = raw > C.max;
  return out;
}

/** البحرين: للبحريني معاش 7% و15% (2026) يزيد 1% سنوياً حتى 17%، وإصابات 3%، وتعطل 1%؛ وللوافد إصابات 3% ومكافأة 4.2% أو 8.4% وتعطل 1%. */
export function bahrainNetSalary({ national = true, sector = "private", basic = 0, allowances = 0, year = 2026, over3 = false } = {}) {
  const C = rules.bh.contrib;
  const b = Math.max(0, Number(basic) || 0), a = Math.max(0, Number(allowances) || 0);
  const gross = b + a;
  const y = String(Math.min(2028, Math.max(2026, Number(year) || 2026)));
  if (!national) {
    const capped = Math.min(C.max, gross);
    const rows = [
      { id: "injury", employer: capped * C.expat.injury },
      { id: "unemployment", employee: capped * C.expat.unempEmployee, gov: capped * C.unempGov },
      { id: "eos", employer: gross * (over3 ? C.expat.eosAfter3 : C.expat.eosFirst3) },
    ];
    const out = finishNet(gross, capped, rows, 3);
    out.national = false; out.eosPct = over3 ? C.expat.eosAfter3 : C.expat.eosFirst3;
    return out;
  }
  if (sector === "government") {
    const rows = [{ id: "pension", employee: b * C.government.employee, employer: b * C.government.employer }, { id: "unemployment", employee: b * C.unempEmployee, gov: b * C.unempGov }];
    const out = finishNet(gross, b, rows, 3);
    out.national = true; out.government = true;
    return out;
  }
  const raw = b + Math.min(a, b * C.allowancesCapOfBasic);
  const base = Math.min(C.max, raw);
  const er = C.employerByYear[y];
  const rows = [
    { id: "pension", employee: base * C.employee, employer: base * er },
    { id: "injury", employer: base * C.injury },
    { id: "unemployment", employee: base * C.unempEmployee, gov: base * C.unempGov },
  ];
  const out = finishNet(gross, base, rows, 3);
  out.national = true; out.employerPct = er; out.allowancesCapped = a > b * C.allowancesCapOfBasic; out.capped = raw > C.max;
  return out;
}

/** عُمان: للعُماني معاش 7.5% و11% وإصابات 1% بسقف 3,000، وأمومة 1% ومرضية 1% وأمان وظيفي 0.5% + 0.5% بلا سقف؛ وللوافد على صاحب العمل أمومة 1% ومرضية 1%. */
export function omanNetSalary({ national = true, gross = 0, basic = 0, today } = {}) {
  const C = rules.om.contrib;
  const g = Math.max(0, Number(gross) || 0);
  const t = utcDay(today || new Date());
  const sickOn = t >= utcDay(C.sickFrom);
  if (!national) {
    const rows = [{ id: "maternity", employer: g * C.expat.maternity }];
    if (sickOn) rows.push({ id: "sick", employer: g * C.expat.sick });
    const out = finishNet(g, g, rows, 3);
    out.national = false;
    out.futureSavings = Math.round(Math.max(0, Number(basic) || 0) * C.expat.savings * 1000) / 1000;
    out.futureInjury = Math.round(Math.min(C.cap, g) * C.expat.injury * 1000) / 1000;
    return out;
  }
  const capped = Math.min(C.cap, g);
  const rows = [
    { id: "pension", base: capped, employee: capped * C.employee.pension, employer: capped * C.employer.pension },
    { id: "injury", base: capped, employer: capped * C.employer.injury },
    { id: "maternity", base: g, employer: g * C.employer.maternity },
  ];
  if (sickOn) rows.push({ id: "sick", base: g, employer: g * C.employer.sick });
  rows.push({ id: "jobSecurity", base: g, employee: g * C.employee.jobSecurity, employer: g * C.employer.jobSecurity });
  const out = finishNet(g, capped, rows, 3);
  out.national = true; out.capped = g > C.cap;
  return out;
}

/* ------------------------------------------------------------------ */
/* تكلفة إقامة الأسرة للوافد: الإمارات (اتحادي ودبي) وقطر والكويت والبحرين وعُمان */
/* ------------------------------------------------------------------ */

/** رسوم الإصدار في السنة الأولى، ورسوم التجديد لكل دورة، والكلفة السنوية بعدها، وشرط الراتب. */
export function familyResidenceCost({ country = "ae-dubai", spouse = 1, children = 0, childrenOver10 = 0, parents = 0, years = 2, insurance, inside = false, sponsor = "standard", salary = 0, housing = false } = {}) {
  const F = rules.gcc.familyResidence[country];
  if (!F) return null;
  const sp = Math.min(1, Math.max(0, Math.floor(Number(spouse) || 0)));
  const ch = Math.max(0, Math.floor(Number(children) || 0));
  const pa = Math.max(0, Math.floor(Number(parents) || 0));
  const all = sp + ch + pa, adults = sp + pa;
  let y = Math.max(1, Math.floor(Number(years) || 1));
  if (F.maxYears) y = Math.min(F.maxYears, y);
  if (country === "bh") y = F.cycleYears;
  const prem = insurance === undefined || insurance === null || insurance === "" ? F.insurance : Math.max(0, Number(insurance) || 0);
  const items = [];
  const add = (id, unit, n, stage) => { if (n > 0 && unit > 0) items.push({ id, unit: r2(unit), n, total: r2(unit * n), stage }); };
  if (country === "ae-icp") {
    if (inside) add("inside", F.inside, all, "first");
    add("entry", F.entry, all, "first");
    add("residence", F.resApp + F.resYear * y + F.resSmart, all, "cycle");
    add("eid", F.eidYear * y + F.eidSmart, all, "cycle");
    add("medical", F.medical, adults, "cycle");
    add("parentDeposit", F.parentDeposit + F.parentDepositFee, pa, "deposit");
  } else if (country === "ae-dubai") {
    if (inside) add("inside", F.inside, all, "first");
    add("entry", F.entry * (1 + F.vat), all, "first");
    add("residence", F.resUpTo2 + Math.max(0, y - 2) * F.resExtraYear + F.resExtras, all, "cycle");
    add("eid", F.eidYear * y + F.eidSmart, all, "cycle");
    add("medical", F.medical, adults, "cycle");
  } else if (country === "qa") {
    add("entry", F.entry, all, "first");
    add("medical", F.medical, adults, "first");
    add("permit", F.permitYear * y * (y >= 3 ? 1 - F.threeYearDiscount : 1), all, "cycle");
    add("idCard", F.idCard, all, "cycle");
  } else if (country === "kw") {
    add("entry", F.entry + F.entryHealth, sp + ch + pa, "first");
    add("residence", (F.resYear[sponsor] || F.resYear.standard) * y, sp + ch, "cycle");
    add("parentResidence", F.parentYear * y, pa, "cycle");
    add("health", F.healthYear * y, all, "cycle");
    add("civilId", F.civilId, all, "cycle");
  } else if (country === "bh") {
    add("permit", F.permit + F.admin, sp + ch, "cycle");
    add("smartCard", F.smartCard, sp + ch, "first");
  } else if (country === "om") {
    add("visa", F.visa, all, "first");
    add("renewal", F.renewal, all, "renewal");
    add("card", F.card[String(Math.min(3, y))], adults + Math.min(ch, Math.max(0, Math.floor(Number(childrenOver10) || 0))), "cycle");
    add("medical", F.medical, adults, "cycle");
  }
  const ins = r2(prem * (country === "bh" ? sp + ch : all));
  const firstCycle = r2(items.filter((i) => i.stage !== "renewal").reduce((a, i) => a + i.total, 0));
  const deposit = r2(items.filter((i) => i.stage === "deposit").reduce((a, i) => a + i.total, 0));
  const renewal = r2(items.filter((i) => i.stage === "cycle" || i.stage === "renewal").reduce((a, i) => a + i.total, 0));
  const firstYear = r2(firstCycle - deposit + ins);
  const annualAfter = r2(renewal / y + ins);
  const s = Math.max(0, Number(salary) || 0);
  let eligible = null, need = F.salaryMin;
  if (s) {
    if (country === "bh" && pa) need = F.salaryMinParents;
    else if (housing && F.salaryMinHousing) need = F.salaryMinHousing;
    eligible = s >= need;
  }
  return { country, currency: F.currency, years: y, persons: all, adults, items, insurance: ins, insurancePerPerson: prem, firstYear, deposit, renewalCycle: renewal, annualAfter, eligible, need };
}

/* ------------------------------------------------------------------ */
/* السعودية — مواعيد صرف الرواتب والدعم وعدّاد الأيام                  */
/* ------------------------------------------------------------------ */

export const KSA_PAY_ITEMS = ["salary", "citizen", "social", "pension", "saned", "hafiz", "disability", "sakani", "stipend"];

function saHolidayOn(iso) {
  const H = rules.sa.holidays;
  if (!H) return null;
  for (const it of H.items) for (const list of [it.d2026, it.d2027]) if ((list || []).includes(iso)) return { id: it.id, ar: it.ar, en: it.en };
  return null;
}

/**
 * موعد صرف شهر استحقاق واحد (month: 1–12). القواعد في rules.sa.payDates:
 * fixed/practice: إزاحة الجمعة والسبت بحسب shift؛ والعطلة الرسمية تُعلَّم فقط (تبكير العيد قرار ظرفي)
 * إلا إذا حُدد holidayShift فيُنقل الموعد إلى أول يوم عمل في اتجاهه (معاشات التقاعد وساند: آخر يوم عمل قبلها).
 * announced: لا قاعدة للعطلة؛ يبقى التاريخ الاسمي مع unsure.
 * exceptions: مواعيد أعلنتها الجهة فعلاً لشهر بعينه ("YYYY-MM").
 */
export function ksaPayDate({ item = "salary", year, month }) {
  const PD = rules.sa.payDates;
  const P = PD && PD.items[item];
  const y = Number(year), m = Number(month);
  if (!P || !y || !m) return null;
  const key = `${y}-${String(m).padStart(2, "0")}`;
  const nominal = isoUTC(new Date(Date.UTC(y, m - 1, P.day)));
  const out = { item, month: key, nominal, date: nominal, shifted: false, reason: null, unsure: false, announced: false, status: P.status, holiday: null };
  const ex = P.exceptions && P.exceptions[key];
  if (ex) {
    Object.assign(out, { date: ex, shifted: ex !== nominal, reason: "announced", announced: true });
  } else {
    const wd = utcDay(nominal).getUTCDay();
    let d = utcDay(nominal);
    if (PD.weekend.includes(wd)) {
      const step = P.shift ? P.shift[wd] : null;
      if (step) {
        d = plusDays(d, step);
        out.reason = wd === 5 ? "friday" : "saturday";
      } else out.unsure = true;
    }
    if (P.holidayShift) {
      for (let guard = 0; guard < 20 && (PD.weekend.includes(d.getUTCDay()) || saHolidayOn(isoUTC(d))); guard++) {
        if (!out.reason) out.reason = "holiday";
        d = plusDays(d, Math.sign(P.holidayShift));
      }
    }
    out.date = isoUTC(d);
    out.shifted = out.date !== nominal;
  }
  out.holiday = saHolidayOn(out.date);
  out.weekday = utcDay(out.date).getUTCDay();
  out.hijri = hijriParts(out.date);
  return out;
}

/** المواعيد القادمة لبند واحد من تاريخ اليوم (موعد اليوم يُحسب)، بحساب كل شهر استحقاق؛ والإزاحة قد تنقل موعد شهر إلى آخر الشهر السابق. */
export function ksaNextPayDates({ item = "salary", today, count = 12 } = {}) {
  const t = utcDay(today || new Date());
  if (!t || !rules.sa.payDates.items[item]) return [];
  const tIso = isoUTC(t);
  const y0 = t.getUTCFullYear(), m0 = t.getUTCMonth();
  const out = [];
  for (let i = 0; out.length < count && i < count + 3; i++) {
    const yy = y0 + Math.floor((m0 + i) / 12), mm = ((m0 + i) % 12) + 1;
    const p = ksaPayDate({ item, year: yy, month: mm });
    if (p && p.date >= tIso) out.push({ ...p, days: dayDiff(t, utcDay(p.date)) });
  }
  return out;
}

/** أقرب موعد لكل بند، مرتبة من الأقرب. */
export function ksaPayCountdown({ today, items = KSA_PAY_ITEMS } = {}) {
  const t = utcDay(today || new Date());
  return items.map((item) => ksaNextPayDates({ item, today: t, count: 1 })[0]).filter(Boolean).sort((a, b) => a.date.localeCompare(b.date) || items.indexOf(a.item) - items.indexOf(b.item));
}

/* ------------------------------------------------------------------ */
/* مواعيد الرواتب والمعاشات في الإمارات                                */
/* ------------------------------------------------------------------ */
export const UAE_PAY_ITEMS = ["federal", "gpssa", "adpf", "private"];
let aeHolidayCache = null;
const aeHolidays = () => {
  if (!aeHolidayCache) {
    aeHolidayCache = new Map();
    for (const it of rules.ae.holidays.items) for (const k of ["d2026", "d2027"]) for (const d of it[k] || []) aeHolidayCache.set(d, it);
  }
  return aeHolidayCache;
};
const aeWeekend = (iso) => { const w = new Date(`${iso}T00:00:00Z`).getUTCDay(); return w === 6 || w === 0; };
const aeOff = (iso) => aeWeekend(iso) || aeHolidays().has(iso);
const prevIso = (iso) => isoUTC(new Date(Date.parse(`${iso}T00:00:00Z`) - 86400000));
const ymIso = (y, m, d) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
/** موعد دفعة في الإمارات لشهر معيّن: الحكومة الاتحادية (30)، ومعاشات GPSSA (الجدول الرسمي أو تقدير)، وصندوق أبوظبي (26)، واستحقاق أجر القطاع الخاص (يوم 1). */
export function uaePayDate({ item = "federal", year, month }) {
  const P = rules.ae.payDates;
  const y = Number(year), m = Number(month);
  if (!P || !P[item] || !y || !m) return null;
  const key = `${y}-${String(m).padStart(2, "0")}`;
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const base = { item, month: key, official: false, estimate: false, unsure: false, reason: null, holiday: null };
  if (item === "federal") {
    const nominal = ymIso(y, m, Math.min(P.federal.day, last));
    let d = nominal;
    while (aeOff(d)) d = prevIso(d);
    const reason = d === nominal ? null : aeHolidays().has(nominal) ? "holiday" : "weekend";
    return { ...base, nominal, date: d, shifted: d !== nominal, reason, estimate: last < P.federal.day };
  }
  if (item === "gpssa") {
    const nominal = ymIso(y, m, Math.min(P.gpssa.base, last));
    const off = P.gpssa.official[key];
    if (off) return { ...base, nominal, date: off, shifted: off !== nominal, official: true };
    let d = nominal;
    const w = new Date(`${d}T00:00:00Z`).getUTCDay();
    if (w === 5) d = prevIso(d);
    while (aeOff(d)) d = prevIso(d);
    return { ...base, nominal, date: d, shifted: d !== nominal, estimate: true, reason: d === nominal ? null : aeHolidays().has(nominal) ? "holiday" : "weekend" };
  }
  if (item === "adpf") {
    const nominal = ymIso(y, m, Math.min(P.adpf.day, last));
    return { ...base, nominal, date: nominal, shifted: false, unsure: aeOff(nominal), holiday: aeHolidays().get(nominal) || null };
  }
  const nominal = ymIso(y, m, P.private.day);
  const prev = new Date(Date.UTC(y, m - 2, 1));
  return { ...base, nominal, date: nominal, shifted: false, unsure: aeOff(nominal), holiday: aeHolidays().get(nominal) || null, forMonth: isoUTC(prev).slice(0, 7) };
}
export function uaeNextPayDates({ item = "federal", today, count = 12 } = {}) {
  const t = utcDay(today || new Date());
  if (!t || !UAE_PAY_ITEMS.includes(item)) return [];
  const tIso = isoUTC(t);
  const y0 = t.getUTCFullYear(), m0 = t.getUTCMonth();
  const out = [];
  for (let i = 0; out.length < count && i < count + 3; i++) {
    const yy = y0 + Math.floor((m0 + i) / 12), mm = ((m0 + i) % 12) + 1;
    const p = uaePayDate({ item, year: yy, month: mm });
    if (p && p.date >= tIso) out.push({ ...p, days: dayDiff(t, utcDay(p.date)) });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* تقاويم المدارس 2026–2027 وعدّاد «كم باقي على الإجازة»                */
/* ------------------------------------------------------------------ */

const BREAK_WORD = /عطلة|إجازة/;

/** أحداث تقويم مدارس دولة (مع متغيّرها) مضافاً إليها العطل الرسمية من rules[country].holidays. */
export function schoolEvents({ country = "sa", variant } = {}) {
  const S = rules.gcc && rules.gcc.school;
  const C = S && S[String(country).toUpperCase()];
  if (!C) return null;
  const vid = variant || C.defaultVariant || (C.variants && C.variants[0] && C.variants[0].id) || null;
  const V = (C.variants || []).find((v) => v.id === vid) || null;
  let ev = (C.events || []).slice();
  if (V) {
    const drop = new Set([...(V.removeIds || []), ...(V.events || []).map((e) => e.id)]);
    ev = ev.filter((e) => !drop.has(e.id)).concat(V.events || []);
    const P = V.inherit && (C.variants || []).find((v) => v.id === V.inherit);
    if (P) ev = ev.concat((P.events || []).filter((e) => (V.inheritTypes || []).includes(e.type) && !drop.has(e.id)));
  }
  const H = rules[String(country).toLowerCase()] && rules[String(country).toLowerCase()].holidays;
  if (H) {
    for (const it of H.items) {
      for (const list of [it.d2026, it.d2027]) {
        for (const run of dateRuns(list || [])) ev.push({ id: `pub-${it.id}-${run.start}`, nameAr: it.ar, nameEn: it.en, type: "holiday", start: run.start, end: run.end, audience: "all", official: true });
      }
    }
  }
  ev.sort((a, b) => a.start.localeCompare(b.start) || (a.official ? 1 : 0) - (b.official ? 1 : 0));
  return { country: String(country).toLowerCase(), variant: V ? V.id : vid, variantName: V ? V.nameAr : null, variantNameEn: V ? V.nameEn : null, variants: (C.variants || []).map((v) => ({ id: v.id, nameAr: v.nameAr, nameEn: v.nameEn })), year: C.year, semesters: C.semesters, weekend: (V && V.weekend) || C.weekend || [5, 6], events: ev, asOf: S.asOf };
}

/**
 * العطلة القادمة (أو الجارية) والأيام المتبقية عليها، وأيام الدراسة المتبقية، وآخر يوم دراسي.
 * تُدمج العطل المتلاصقة أو التي لا يفصلها إلا عطلة نهاية الأسبوع، وتُمدّ بعطلة نهاية الأسبوع الملاصقة.
 * audience: students | teachers.
 */
export function schoolCountdown({ country = "sa", variant, today, audience = "students" } = {}) {
  const S = schoolEvents({ country, variant });
  if (!S) return null;
  const t = isoUTC(utcDay(today || new Date()));
  const W = S.weekend;
  const wk = (iso) => W.includes(utcDay(iso).getUTCDay());
  const add = (iso, n) => isoUTC(plusDays(utcDay(iso), n));
  const forAud = (e) => !e.audience || e.audience === "all" || e.audience === audience;
  const isOff = (e) => forAud(e) && (e.type === "break" || e.type === "holiday" || (e.type === "teachers" && audience === "teachers" && BREAK_WORD.test(e.nameAr || "")));
  const offs = S.events.filter((e) => isOff(e) && !(audience === "teachers" && /-kg-/.test(e.id || "")));
  const runs = [];
  for (const e of offs) {
    const last = runs[runs.length - 1];
    let joinable = false;
    if (last) {
      if (e.start <= add(last.end, 1)) joinable = true;
      else {
        joinable = true;
        for (let d = add(last.end, 1); d < e.start; d = add(d, 1)) if (!wk(d)) { joinable = false; break; }
      }
    }
    if (joinable) {
      if (e.end > last.end) last.end = e.end;
      last.items.push(e);
    } else runs.push({ start: e.start, end: e.end, items: [e] });
  }
  for (const r of runs) {
    let a = r.start, b = r.end;
    while (wk(add(a, -1))) a = add(a, -1);
    while (wk(add(b, 1))) b = add(b, 1);
    r.offStart = a;
    r.offEnd = b;
    r.days = dayDiff(utcDay(a), utcDay(b)) + 1;
    const rets = r.items.map((x) => x.returnDate).filter(Boolean).sort();
    const ret = rets.length ? rets[rets.length - 1] : null;
    r.returnDate = ret && ret > b ? ret : add(b, 1);
    const len = (x) => dayDiff(utcDay(x.start), utcDay(x.end));
    const pool = r.items.filter((x) => !x.official);
    const main = (pool.length ? pool : r.items.slice()).sort((x, y) => ((y.type === "break") - (x.type === "break")) || (len(y) - len(x)))[0];
    r.nameAr = main.nameAr;
    r.nameEn = main.nameEn;
    r.official = r.items.every((x) => x.official);
    r.note = main.note || null;
    if (/summer|year-end|staff-leave/.test(main.id || "") || /الصيفية|نهاية العام/.test(main.nameAr || "")) {
      r.summer = true;
      if (r.days < 14) Object.assign(r, { offEnd: null, days: null, returnDate: null, nameAr: audience === "teachers" ? "العطلة الصيفية للمعلمين" : "العطلة الصيفية", nameEn: audience === "teachers" ? "Teachers' summer holiday" : "Summer holiday" });
    }
  }
  const termEvents = S.events.filter((e) => e.type === "term" && (!e.audience || e.audience === "all" || e.audience === "students") && (e.end > e.start || /last-day|end/.test(e.id)));
  const lastDay = termEvents.length ? termEvents.map((e) => e.end).sort().pop() : null;
  // عطل تقع كلها في عطلة نهاية الأسبوع لا تضيف يوماً، والعطل بعد نهاية العام تُستبدل بالعطلة الصيفية
  for (let i = runs.length - 1; i >= 0; i--) {
    const r = runs[i];
    let weekday = false;
    for (let d = r.start; d <= r.end; d = add(d, 1)) if (!wk(d)) { weekday = true; break; }
    if (!weekday || (lastDay && r.offStart > add(lastDay, audience === "teachers" ? 75 : 3))) runs.splice(i, 1);
  }
  if (lastDay && audience === "students") {
    const sStart = add(lastDay, 1);
    const ex = runs.find((r) => r.offStart >= sStart && r.offStart <= add(sStart, 3));
    const C = rules.gcc.school[String(country).toUpperCase()];
    const nys = C && C.nextYearStart;
    if (ex) {
      ex.summer = true;
      if (ex.days < 14) Object.assign(ex, { offEnd: nys ? add(nys, -1) : null, days: nys ? dayDiff(utcDay(ex.offStart), utcDay(nys)) : null, returnDate: nys || null, nameAr: "العطلة الصيفية", nameEn: "Summer holiday" });
    } else runs.push({ start: sStart, end: nys ? add(nys, -1) : null, offStart: sStart, offEnd: nys ? add(nys, -1) : null, days: nys ? dayDiff(utcDay(sStart), utcDay(nys)) : null, returnDate: nys || null, items: [], nameAr: "العطلة الصيفية", nameEn: "Summer holiday", official: false, summer: true });
  }
  const ongoing = runs.find((r) => r.offStart <= t && (r.offEnd === null || r.offEnd >= t)) || null;
  const next = runs.find((r) => r.offStart > t) || null;
  const offDay = (d) => wk(d) || runs.some((r) => r.offStart <= d && (r.offEnd === null || r.offEnd >= d));
  let schoolDays = null;
  if (next) {
    schoolDays = 0;
    for (let d = ongoing ? add(ongoing.offEnd, 1) : t; d < next.offStart; d = add(d, 1)) if (!offDay(d)) schoolDays++;
  }
  return {
    ...S,
    today: t,
    audience,
    runs,
    upcoming: runs.filter((r) => r.offEnd === null || r.offEnd >= t),
    ongoing,
    next,
    daysToNext: next ? dayDiff(utcDay(t), utcDay(next.offStart)) : null,
    daysToReturn: ongoing && ongoing.returnDate ? dayDiff(utcDay(t), utcDay(ongoing.returnDate)) : null,
    schoolDays,
    lastDay,
    daysToLastDay: lastDay && lastDay >= t ? dayDiff(utcDay(t), utcDay(lastDay)) : null,
  };
}

/**
 * حساب المواطن — الحد الأعلى للدعم الشهري (الاستحقاق الكامل): 720 لرب الأسرة أو المستقل، و360 لكل تابع 18 فأكثر، و216 لكل تابع دون 18،
 * بسقف دعم أسرة الأساس (رب أسرة + تابعان 18 فأكثر + 3 دون 18 = 2,088) منذ دفعة أكتوبر 2023. لا دعم إذا تجاوز دخل الأسرة 20,000
 * (الحد الأقصى للحد المانع). المبلغ الفعلي يقل فوق حد الإعفاء الخاص بكل أسرة، وهو غير منشور، فلا تحسبه الدالة.
 */
export function ksaCitizenAccountMax({ type = "head", adults = 0, children = 0, income = 0, assets = "no" } = {}) {
  const C = rules.sa.citizenAccount;
  const ind = type === "independent";
  const ad = ind ? 0 : Math.max(0, Math.floor(Number(adults) || 0));
  const ch = ind ? 0 : Math.max(0, Math.floor(Number(children) || 0));
  const head = C.fullPerWeight;
  const perAdult = Math.round(C.fullPerWeight * C.weights.adult);
  const perChild = Math.round(C.fullPerWeight * C.weights.child);
  const uncapped = head + perAdult * ad + perChild * ch;
  const upper = Math.min(uncapped, C.capAmount);
  const w = Math.round((C.weights.head + C.weights.adult * ad + C.weights.child * ch) * 100) / 100;
  const inc = Math.max(0, Number(income) || 0);
  const overIncome = inc > C.incomeCutoffMax;
  const assetsOver = assets === "yes";
  return {
    type: ind ? "independent" : "head", adults: ad, children: ch, members: 1 + ad + ch, w, capWeight: C.capWeight,
    head, perAdult, perChild, uncapped, upper, capped: uncapped > C.capAmount, cap: C.capAmount,
    income: inc, overIncome, assetsOver, maybeEligible: !overIncome && !assetsOver, result: overIncome || assetsOver ? 0 : upper,
    additionalSupportUntil: C.additionalSupportUntil, avgFamily: C.avgFamilyOct2026,
  };
}

/**
 * راتب الموظف العُماني في الجهاز الإداري للدولة (جدول المرسوم 78/2013): الأساسي = بداية الدرجة + عدد العلاوات × العلاوة الدورية،
 * والبدلات الست ثابتة للدرجة. الاستقطاع 7.5% معاش على الأساسي والبدلات بسقف 3,000 ر.ع، و0.5% أمان وظيفي بلا سقف.
 * الترقية: الأعلى من بداية الدرجة الأعلى أو الأساسي + علاوة منها (م44).
 */
export function omanCivilSalary({ grade = 11, increments = 0 } = {}) {
  const S = rules.om.civilScale;
  const G = S.grades[String(Math.floor(Number(grade) || 0))];
  if (!G) return null;
  const n = Math.max(0, Math.floor(Number(increments) || 0));
  const basic = G.basicStart + n * G.increment;
  const allowances = G.housing + G.electricity + G.water + G.phone + G.transport + G.costOfLiving;
  const total = basic + allowances;
  const pensionBase = Math.min(total, S.pension.cap);
  const pension = Math.round(pensionBase * S.pension.employee * 1000) / 1000;
  const jobSecurity = Math.round(total * S.pension.jobSecurity * 1000) / 1000;
  const deductions = Math.round((pension + jobSecurity) * 1000) / 1000;
  const g = Math.floor(Number(grade));
  const up = S.grades[String(g - 1)];
  let promotion = null;
  if (up) {
    const pb = Math.max(up.basicStart, basic + up.increment);
    const pa = up.housing + up.electricity + up.water + up.phone + up.transport + up.costOfLiving;
    promotion = { grade: g - 1, basic: pb, total: pb + pa };
  }
  return { grade: g, increments: n, ...G, basic, allowances, total, pensionBase, pension, jobSecurity, deductions, net: Math.round((total - deductions) * 1000) / 1000, nextBasic: basic + G.increment, promotion };
}

/**
 * راتب المواطن في الحكومة الاتحادية الإماراتية (الجدول 1 من القرار 23/2012): الأساسي والسكن (أعزب أو متزوج) وغلاء المعيشة والعلاوة الاجتماعية
 * والمواصلات شاملة منحة الرئيس، وعلاوة الأبناء 600 لكل ابن، وعلاوة المؤهل اختياراً. الاشتراك 11% (من سُجّل من 31/10/2023) أو 5%
 * على الأساسي والسكن والغلاء والاجتماعية والأبناء. العلاوة الدورية من عمود «العلاوة السنوية» اختياراً «استنتاج».
 */
export function uaeFederalSalary({ grade = 7, married = true, children = 0, scheme = "new", qualification = "none", increments = 0 } = {}) {
  const F = rules.ae.federalScale;
  const G = F.grades[String(Math.floor(Number(grade) || 0))];
  if (!G) return null;
  const n = Math.max(0, Math.floor(Number(increments) || 0));
  const basic = G.basic + n * G.annual;
  const housing = married ? G.housingMarried : G.housingSingle;
  const kids = Math.max(0, Math.floor(Number(children) || 0)) * F.childPerMonth;
  const qual = F.qualification[qualification] || 0;
  const total = basic + housing + G.costOfLiving + G.social + G.transport + kids + qual;
  const base = Math.min(basic + housing + G.costOfLiving + G.social + kids, F.pension.cap);
  const rate = scheme === "legacy" ? F.pension.legacyEmployee : F.pension.newEmployee;
  const contribution = r2(base * rate);
  return { grade: Math.floor(Number(grade)), increments: n, basic, housing, costOfLiving: G.costOfLiving, social: G.social, transport: G.transport, children: kids, qualification: qual, annual: G.annual, total, pensionBase: base, rate, contribution, employer: r2(base * F.pension.employer), net: r2(total - contribution) };
}

/**
 * راتب الموظف الكويتي في الحكومة (جدول المرتبات العام المتداول): الأساسي = أول المربوط + (الخطوة − 1) × العلاوة، والعلاوة الاجتماعية
 * حسب الدرجة والحالة، وعلاوة الأولاد 50 لكل ولد حتى 7، وغلاء المعيشة 120 خارج وعاء التأمينات، والمكافأة الخاصة اختيارية.
 */
export function kuwaitCivilSalary({ grade = "6", step = 1, married = false, children = 0, special = false } = {}) {
  const S = rules.kw.civilScale;
  const G = S.grades.find((g) => g.id === String(grade));
  if (!G) return null;
  const st = Math.min(G.steps, Math.max(1, Math.floor(Number(step) || 1)));
  const basic = G.start + (st - 1) * G.increment;
  const social = married ? G.socialMarried : G.socialSingle;
  const kids = Math.min(S.childMax, Math.max(0, Math.floor(Number(children) || 0))) * S.childPerMonth;
  const bonus = special ? G.specialBonus : 0;
  const gross = basic + social + kids + S.costOfLiving + bonus;
  const ins = kuwaitNetSalary({ national: true, sector: "government", salary: basic + social + kids });
  return { grade: G.id, nameAr: G.nameAr, nameEn: G.nameEn, group: G.group, step: st, maxStep: G.steps, basic, social, children: kids, costOfLiving: S.costOfLiving, special: bonus, specialBonus: G.specialBonus, gross, base: ins.base, deduction: ins.employee, net: Math.round((gross - ins.employee) * 1000) / 1000, nextBasic: st < G.steps ? basic + G.increment : null, increment: G.increment };
}

/**
 * راتب الموظف القطري (جدول القانون 15/2016): الأساسي من خطوات الدرجة أو الأساسي الفعلي، والعلاوة الاجتماعية وبدل السكن حسب الدرجة والحالة
 * (القرار 34/2025)، والتنقل يدخله المستخدم. الاستقطاع 7% على الأساسي والاجتماعية والسكن بحد 6,000. والعلاوة القادمة في 1 يناير بنسبة الأداء بسقف نهاية المربوط.
 */
export function qatarCivilSalary({ grade = "7", step = 1, basic = null, married = false, transport = 0, rating = "meets" } = {}) {
  const S = rules.qa.civilScale;
  const fixed = S.fixed[grade];
  let G = S.grades.find((g) => g.id === String(grade));
  if (!G && !fixed) return null;
  let b;
  if (fixed) {
    b = fixed;
    G = { id: grade, socialMarried: 6400, socialSingle: 4000, housingMarried: 6000, housingSingle: 3500, increment: 0, max: fixed };
  } else {
    const custom = basic !== null && basic !== "" && Number(basic) > 0;
    const st = Math.min(G.steps.length, Math.max(1, Math.floor(Number(step) || 1)));
    b = custom ? Math.min(Number(basic), G.max) : G.steps[st - 1];
  }
  const social = married ? G.socialMarried : G.socialSingle;
  const housing = married ? G.housingMarried : G.housingSingle;
  const tr = Math.max(0, Number(transport) || 0);
  const net = qatarNetSalary({ national: true, basic: b, social, housing, other: tr });
  const pct = S.incrementPct[rating] ?? 1;
  const raise = Math.round(G.increment * pct);
  const next = Math.min(G.max, b + raise);
  return { grade: String(grade), basic: b, social, housing, transport: tr, gross: net.gross, base: net.base, deduction: net.employee, net: net.net, increment: G.increment, pct, raise, nextBasic: fixed ? null : next, atMax: !fixed && b >= G.max, overflowBonus: fixed ? 0 : Math.max(0, b + raise - G.max), max: G.max };
}

/**
 * راتب الموظف البحريني (جداول جهاز الخدمة المدنية): الأساسي من الجدول والدرجة والرتبة، وعلاوة تحسين المستوى المعيشي (85 أو 100) والانتقال 20
 * والعلاوة الاجتماعية يدخلها المستخدم. الاستقطاع 7% تقاعد و1% تعطل على الأساسي وحده.
 */
export function bahrainCivilSalary({ scale = "generalRegular", grade = "6", index = 0, living = 0, transport = true, social = 0 } = {}) {
  const S = rules.bh.civilScale;
  const T = S.scales[scale];
  if (!T) return null;
  const G = T.grades[String(grade)];
  if (!G) return null;
  const i = Math.min(G.values.length - 1, Math.max(0, Math.floor(Number(index) || 0)));
  const basic = G.values[i];
  const allowances = (Number(living) || 0) + (transport ? S.transport : 0) + Math.max(0, Number(social) || 0);
  const ins = bahrainNetSalary({ national: true, sector: "government", basic, allowances });
  const pension = ins.rows.find((r) => r.id === "pension").employee;
  const unemployment = ins.rows.find((r) => r.id === "unemployment").employee;
  return { scale, grade: String(grade), index: i, ranked: G.ranked, rank: G.ranked ? i : null, basic, increment: G.increment, living: Number(living) || 0, transport: transport ? S.transport : 0, social: Math.max(0, Number(social) || 0), gross: ins.gross, pension, unemployment, deduction: ins.employee, net: ins.net, nextBasic: i + 1 < G.values.length ? G.values[i + 1] : null, max: G.values[G.values.length - 1] };
}

/** سلم الوظائف الهندسية (نفاذ 31/12/2024): 4 فئات، ومستويات بأربع درجات، وبدل نقل حسب الفئة، وبدل إدارة المشاريع 3,000 اختيارياً. */
export function ksaEngineeringSalary({ cat = "engineer", level = 1, step = 1, system = "civil", project = false, asOf = new Date() } = {}) {
  const E = rules.sa.engineeringScale;
  const C = E.cats[cat];
  if (!C) return null;
  const lv = Math.floor(Number(level) || 1);
  const L = C.levels[String(lv)];
  if (!L) return null;
  const s = Math.floor(Number(step) || 1);
  if (s < 1 || s > L.steps.length) return null;
  const basic = L.steps[s - 1];
  const pm = project ? E.projectAllowance : 0;
  const rate = system === "gosiNew" ? gosiNewEntrantPensionRate(asOf) : E.retirementRate;
  const deduction = r2(basic * rate);
  const gross = basic + C.transport + pm;
  const lastStep = s === L.steps.length;
  const nextLevel = C.levels[String(lv + 1)];
  return {
    cat, level: lv, step: s, basic, transport: C.transport, project: pm, gross, rate, deduction, net: r2(gross - deduction),
    increment: L.increment, civilRank: L.civilRank, nextBasic: lastStep ? null : L.steps[s], lastStep,
    nextLevelFirst: lastStep && nextLevel ? nextLevel.steps[0] : null, topOfCategory: lastStep && !nextLevel,
    levels: Object.keys(C.levels).length, allowance2027: rules.sa.allowance2027.amount,
  };
}
/** سلم رواتب الضباط (تقديري): الأساسي حسب الرتبة والدرجة، وبدل النقل م59، والتقاعد 9%، وراتب الترقية للرتبة التالية (م53). */
export function ksaOfficerSalary({ rank = "mulazim", step = 1 } = {}) {
  const O = rules.sa.militaryScale.officers;
  const R = O.ranks[rank];
  if (!R) return null;
  const s = Math.floor(Number(step) || 1);
  if (s < 1 || s > R.steps.length) return null;
  const basic = R.steps[s - 1];
  const car = R.transport === null;
  const transport = car ? 0 : R.transport;
  const deduction = r2(basic * O.retirementRate);
  const gross = basic + transport;
  const nextBasic = s < R.steps.length ? R.steps[s] : null;
  const i = O.order.indexOf(rank);
  const nr = O.order[i + 1];
  let promotion = null;
  if (nr) {
    const N = O.ranks[nr];
    const idx = N.steps[0] > basic ? 0 : N.steps.findIndex((v) => v > basic);
    promotion = idx >= 0 ? { rank: nr, step: idx + 1, basic: N.steps[idx], raise: N.steps[idx] - basic } : { rank: nr, step: N.steps.length, basic: N.steps[N.steps.length - 1], raise: N.steps[N.steps.length - 1] - basic };
  }
  return {
    rank, step: s, maxStep: R.steps.length, basic, transport, car, gross, rate: O.retirementRate, deduction, net: r2(gross - deduction),
    state: r2(basic * O.stateRate), nextBasic, increment: nextBasic ? nextBasic - basic : null, promotion, allowance2027: rules.sa.allowance2027.amount,
  };
}
/** علاوة الغلاء في البحرين (من يناير 2026): 130 أو 97 أو 75 ديناراً حسب دخل رب الأسرة، ولا شيء فوق 1,000. */
export function bahrainCostOfLiving({ income = 0, category = "couple" } = {}) {
  const C = rules.bh.costOfLiving;
  const inc = Math.max(0, Number(income) || 0);
  const cat = Object.prototype.hasOwnProperty.call(C.categories, category) ? category : "couple";
  const idx = C.brackets.findIndex((b) => inc <= b.max);
  const okCat = C.categories[cat];
  const amount = okCat && idx >= 0 ? C.brackets[idx].amount : 0;
  return {
    income: inc, category: cat, bracket: idx >= 0 ? idx + 1 : null, amount, annual: amount * 12,
    prev: okCat && idx >= 0 ? C.brackets[idx].prev : 0, reason: !okCat ? "category" : idx < 0 ? "income" : null,
    boundary: C.brackets.some((b) => Math.abs(inc - b.max) < 0.0005),
  };
}
/** مواعيد صرف علاوة الغلاء البحرينية: يوم 15 من كل شهر (الإعلان الرسمي 2020). */
export function bahrainColPayDates({ from = new Date(), count = 6 } = {}) {
  const d = toUTC(from);
  let m = d.getUTCFullYear() * 12 + d.getUTCMonth() + (d.getUTCDate() > rules.bh.costOfLiving.payDay ? 1 : 0);
  const out = [];
  for (let i = 0; i < count; i++, m++) out.push(`${Math.floor(m / 12)}-${String((m % 12) + 1).padStart(2, "0")}-${String(rules.bh.costOfLiving.payDay).padStart(2, "0")}`);
  return out;
}
/** منفعة دعم دخل الأسر في عُمان: 115 × جذر عدد الأفراد (ومن يرعى مسناً أو معاقاً بفردين) ناقص الدخل، بحد أدنى 25 أو 15، مع منفعة الطفولة. */
export function omanFamilyIncomeSupport({ members = 4, caregivers = 0, income = 0, idleMen = 0, children = 0, students = 0, asOf = new Date() } = {}) {
  const S = rules.om.socialProtection;
  const m = Math.max(1, Math.floor(Number(members) || 1));
  const cg = Math.min(m, Math.max(0, Math.floor(Number(caregivers) || 0)));
  const n = m + cg;
  const target = r2(S.fis.base * Math.sqrt(n));
  const imputed = Math.min(m, Math.max(0, Math.floor(Number(idleMen) || 0))) * S.fis.imputedMale;
  const actual = Math.max(0, Number(income) || 0);
  const counted = r2(actual + imputed);
  const gap = r2(target - counted);
  const min = m === 1 ? S.fis.minOne : S.fis.minTwoPlus;
  const fis = gap > 0 ? r2(Math.max(gap, min)) : 0;
  const kids = Math.min(m, Math.max(0, Math.floor(Number(children) || 0)));
  const stu = Math.min(kids, Math.max(0, Math.floor(Number(students) || 0)));
  const studentRate = fis > 0 && toUTC(asOf) >= new Date(`${S.child.studentFrom}-01T00:00:00Z`) ? S.child.student : S.child.amount;
  const childSchool = (kids - stu) * S.child.amount + stu * studentRate;
  const childSummer = kids * S.child.amount;
  return {
    members: m, caregivers: cg, n, target, actual, imputed, counted, gap, min, fis, eligible: gap > 0, raisedToMin: gap > 0 && gap < min,
    children: kids, students: stu, studentRate, childSchool, childSummer, totalSchool: r2(fis + childSchool), totalSummer: r2(fis + childSummer),
  };
}
/** منفعة كبار السن في عُمان: 115 من شهر بلوغ 60، واختبار الدخل من أبريل 2026 (كاملة حتى 1,020 ولا شيء من 1,250، والتخفيض بينهما تقديري)، والأعلى مع منفعة الإعاقة. */
export function omanElderlyBenefit({ birth = "", income = 0, disabled = false, asOf = new Date() } = {}) {
  const S = rules.om.socialProtection;
  const E = S.elderly;
  const b = birth ? new Date(`${String(birth).slice(0, 10)}T00:00:00Z`) : null;
  if (!b || isNaN(b)) return null;
  const now = toUTC(asOf);
  const start = new Date(Date.UTC(b.getUTCFullYear() + E.age, b.getUTCMonth(), 1));
  const eligibleNow = now >= start;
  const monthsToStart = eligibleNow ? 0 : (start.getUTCFullYear() - now.getUTCFullYear()) * 12 + start.getUTCMonth() - now.getUTCMonth();
  const testFrom = new Date(`${E.incomeTestFrom}-01T00:00:00Z`);
  const testActive = (eligibleNow ? now : start) >= testFrom;
  const inc = Math.max(0, Number(income) || 0);
  let elderly = E.amount;
  let band = "full";
  if (testActive && inc >= E.zeroFrom) { elderly = 0; band = "none"; }
  else if (testActive && inc > E.fullMax) { elderly = r2(Math.max(0, E.amount - E.taperRate * (inc - E.fullMax))); band = "taper"; }
  const disability = disabled ? S.disability : 0;
  const paid = Math.max(elderly, disability);
  return {
    start: start.toISOString().slice(0, 10), eligibleNow, monthsToStart, testActive, income: inc, band, elderly, disability, paid,
    paidAs: disability > elderly ? "disability" : "elderly", annual: paid * 12, ageRaiseRisk: start >= new Date(`${E.ageRaiseEarliest}T00:00:00Z`),
  };
}
/** حاسبة بدل 500 ريال (الأمر الملكي 25/10/2026): الاستحقاق حسب الفئة، والدخل الجديد، ومقارنة زيادة فاتورتي الكهرباء والمياه في 2027. */
export function ksaAllowance500({ category = "civil", income = 0, survivors = 1, kwh = 0, amps = 60, m3 = 0, meter = 20, sewer = true, oldFee = null } = {}) {
  const A = rules.sa.allowance2027;
  const ok = A.categories[category] === 1;
  const n = Math.max(1, Math.floor(Number(survivors) || 1));
  const raw = ok ? (category === "survivors" ? A.amount / n : A.amount) : 0;
  const amount = r2(raw);
  const inc = Math.max(0, Number(income) || 0);
  const k = Math.max(0, Number(kwh) || 0);
  const w = Math.max(0, Number(m3) || 0);
  // «خدمة العداد» الحالية تستبدلها التعريفة الثابتة من 2027 (الأسئلة الشائعة للتعريفة المعدلة، الشركة السعودية للطاقة)،
  // ومبلغها من فاتورة المستخدم قبل الضريبة إن أدخله؛ وبدونه لا تُطرح (البند 170).
  const hasOld = oldFee !== null && oldFee !== undefined && oldFee !== "";
  const meterFee = hasOld ? Math.max(0, Number(oldFee) || 0) : null;
  const eOld = k ? ksaElectricityBill({ kwh: k, tariff: "old", fixedOverride: hasOld ? meterFee : 0 }).total : 0;
  const eNew = k ? ksaElectricityBill({ kwh: k, amps, tariff: "new" }).total : 0;
  const wOld = w ? ksaWaterBill({ m3: w, meter, sewer, tariff: "current" }).total : 0;
  const wNew = w ? ksaWaterBill({ m3: w, meter, sewer, tariff: "new" }).total : 0;
  const billIncrease = r2(eNew - eOld + (wNew - wOld));
  return {
    category, eligible: ok, amount, annual: r2(raw * 12), income: inc, newIncome: r2(inc + amount), pct: inc ? r2((amount / inc) * 100) : null,
    from: category === "socialSecurity" ? A.socialSecurityFrom : A.from, addedToBasic: A.addedToBasic,
    electricity: { old: eOld, new: eNew, diff: r2(eNew - eOld) }, water: { old: wOld, new: wNew, diff: r2(wNew - wOld) },
    billIncrease, net: r2(amount - billIncrease), hasBills: Boolean(k || w), meterFee,
  };
}
/** مكافأة الطالب الجامعي (م41 من اللائحة المالية للجامعات) بعد حسم صندوق الطلاب، ومكافأة التفوق السنوية. */
export function ksaUniversityStipend({ category = "science", excellence = false } = {}) {
  const U = rules.sa.universityStipend;
  const gross = U.amounts[category];
  if (gross === undefined) return null;
  const tvtc = category.startsWith("tvtc");
  const deduction = tvtc ? 0 : gross >= U.fund.threshold ? U.fund.high : U.fund.low;
  const net = gross - deduction;
  const exc = excellence && (category === "science" || category === "humanities") ? U.excellence : 0;
  return { category, gross, deduction, net, excellence: exc, annual: net * 12 + exc, tvtc, graduate: category === "graduate" ? { books: gross, thesis: U.thesis } : null };
}
/** دعم ريف: نافذة الصرف (1–10 من كل شهر)، وتقدير الدعم حسب القطاع بأسعار منشورة (2022–2023) وسقف 54,000 سنوياً. */
export function ksaReefWindow({ today = new Date() } = {}) {
  const R = rules.sa.reef;
  const t = utcDay(today);
  const y = t.getUTCFullYear(), m = t.getUTCMonth(), d = t.getUTCDate();
  const inWindow = d >= R.window[0] && d <= R.window[1];
  const startY = inWindow ? y : m === 11 ? y + 1 : y;
  const startM = inWindow ? m : (m + 1) % 12;
  const start = isoUTC(new Date(Date.UTC(startY, startM, R.window[0])));
  const end = isoUTC(new Date(Date.UTC(startY, startM, R.window[1])));
  return { inWindow, start, end, days: inWindow ? 0 : dayDiff(t, utcDay(start)), daysToEnd: dayDiff(t, utcDay(end)) };
}
export function ksaReefSupport({ sector = "productive", capital = 0, grains = 0, sesame = 0, watermelon = 0, lemonKg = 0, lemonTrees = 0, sheep = 0, camels = 0, cows = 0 } = {}) {
  const R = rules.sa.reef;
  const n = (x) => Math.max(0, Number(x) || 0);
  if (sector === "productive") {
    const cap = n(capital);
    const monthly = r2(Math.min(cap * R.productive.pct, R.productive.monthlyCap));
    const months = monthly > 0 ? Math.ceil(cap / monthly - 1e-9) : 0;
    return { sector, monthly, months, total: r2(Math.min(cap, monthly * months)), yearly: r2(Math.min(monthly * 12, R.annualCap, cap)), capped: cap * R.productive.pct > R.productive.monthlyCap };
  }
  if (sector === "rainfed") {
    const amount = r2(n(grains) * R.rainfed.grains + n(sesame) * R.rainfed.sesame + n(watermelon) * R.rainfed.watermelon);
    return { sector, amount: Math.min(amount, R.annualCap), capped: amount > R.annualCap, raw: amount };
  }
  if (sector === "lemon") {
    const amount = r2(n(lemonKg) * R.lemon.kg + n(lemonTrees) * R.lemon.tree);
    return { sector, amount: Math.min(amount, R.annualCap), capped: amount > R.annualCap, raw: amount };
  }
  if (sector === "livestock") {
    const heads = n(sheep) + n(camels) + n(cows);
    const amount = r2(n(sheep) * R.livestock.sheep + n(camels) * R.livestock.camel + n(cows) * R.livestock.cow);
    return { sector, amount, heads, inRange: heads >= R.livestock.minHerd && heads <= R.livestock.maxHerd };
  }
  if (sector === "fisherman") return { sector, amount: R.fishermanCap };
  return null;
}
/* ------------------------------------------------------------------ */
/* المواريث بحسب نظام الأحوال الشخصية السعودي (م/73، 1443هـ)            */
/* ------------------------------------------------------------------ */
const fgcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const Fr = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = fgcd(n, d); return { n: n / g, d: d / g }; };
const fadd = (a, b) => Fr(a.n * b.d + b.n * a.d, a.d * b.d);
const fsub = (a, b) => Fr(a.n * b.d - b.n * a.d, a.d * b.d);
const fmul = (a, b) => Fr(a.n * b.n, a.d * b.d);
const fdiv = (a, b) => Fr(a.n * b.d, a.d * b.n);
const FZERO = Fr(0), FONE = Fr(1);
export const KSA_HEIRS = [
  ["husband", "زوج", "Husband", 1], ["wives", "زوجة", "Wife", 4], ["sons", "ابن", "Son"], ["daughters", "بنت", "Daughter"],
  ["sonsSons", "ابن ابن", "Son's son"], ["sonsDaughters", "بنت ابن", "Son's daughter"], ["father", "أب", "Father", 1], ["mother", "أم", "Mother", 1],
  ["grandfather", "جد (أبو الأب)", "Paternal grandfather", 1], ["patGrandmother", "جدة لأب (أم الأب)", "Paternal grandmother", 1], ["matGrandmother", "جدة لأم (أم الأم)", "Maternal grandmother", 1],
  ["fullBrothers", "أخ شقيق", "Full brother"], ["fullSisters", "أخت شقيقة", "Full sister"], ["patBrothers", "أخ لأب", "Paternal half-brother"], ["patSisters", "أخت لأب", "Paternal half-sister"],
  ["matSiblings", "أخ أو أخت لأم", "Maternal half-sibling"], ["fullNephews", "ابن أخ شقيق", "Full brother's son"], ["patNephews", "ابن أخ لأب", "Half-brother's son"],
  ["fullUncles", "عم شقيق", "Full paternal uncle"], ["patUncles", "عم لأب", "Paternal half-uncle"], ["fullCousins", "ابن عم شقيق", "Full uncle's son"], ["patCousins", "ابن عم لأب", "Half-uncle's son"],
];
/**
 * ملفات قواعد المواريث: sa = نظام الأحوال الشخصية السعودي (الجد يحجب الإخوة م212، ولا مشتركة م227، والأب لا يحجب أمه م214).
 * grandfather: "exclude" يحجب الإخوة، أو "share" يقاسمهم بطريقة زيد (الأحظ من المقاسمة وثلث الباقي والسدس، مع المعادّة).
 */
export const INHERITANCE_PROFILES = {
  sa: { grandfather: "exclude", mushtaraka: false, akdariyya: false, malikiyya: false, fatherExcludesPatGm: false, noHeirs: "treasury" },
  zayd: { grandfather: "share", mushtaraka: true, akdariyya: true, malikiyya: true, fatherExcludesPatGm: true, noHeirs: "treasury" },
};
const fmax = (a, b) => (a.n * b.d >= b.n * a.d ? a : b);
const fle = (a, b) => a.n * b.d <= b.n * a.d;
/** يوزّع التركة الصافية على الورثة بكسور دقيقة: الفروض ثم التعصيب ثم العول أو الرد (لغير الزوجين)، بحسب ملف القواعد. */
export function gccInheritance(input = {}, profile = INHERITANCE_PROFILES.sa) {
  const P = { ...INHERITANCE_PROFILES.sa, ...profile };
  const c = {};
  for (const [k, , , max] of KSA_HEIRS) c[k] = Math.min(max || 99, Math.max(0, Math.floor(Number(input[k]) || 0)));
  if (c.husband && c.wives) return { error: "spouses" };
  const ex = {};
  const has = (k) => c[k] > 0 && !ex[k];
  if (c.sons) { if (c.sonsSons) ex.sonsSons = "sons"; if (c.sonsDaughters) ex.sonsDaughters = "sons"; }
  if (!ex.sonsDaughters && c.sonsDaughters && c.daughters >= 2 && !c.sonsSons) ex.sonsDaughters = "daughters";
  const maleDesc = has("sons") || has("sonsSons");
  const femaleDesc = has("daughters") || has("sonsDaughters");
  const desc = maleDesc || femaleDesc;
  if (c.father && c.grandfather) ex.grandfather = "father";
  if (c.mother && c.matGrandmother) ex.matGrandmother = "mother";
  if (c.mother && c.patGrandmother) ex.patGrandmother = "mother";
  if (P.fatherExcludesPatGm && c.father && c.patGrandmother && !ex.patGrandmother) ex.patGrandmother = "father";
  const father = has("father"), gf = has("grandfather");
  const sibBlock = has("sons") ? "sons" : has("sonsSons") ? "sonsSons" : father ? "father" : gf && P.grandfather === "exclude" ? "grandfather" : null;
  if (sibBlock) for (const k of ["fullBrothers", "fullSisters", "patBrothers", "patSisters"]) if (c[k]) ex[k] = sibBlock;
  if (c.matSiblings) {
    const b = ["sons", "daughters", "sonsSons", "sonsDaughters"].find((k) => has(k)) || (father ? "father" : gf ? "grandfather" : null);
    if (b) ex.matSiblings = b;
  }
  // الجد مع الإخوة الأشقاء أو لأب بطريقة زيد
  const jadd = P.grandfather === "share" && gf && ["fullBrothers", "fullSisters", "patBrothers", "patSisters"].some((k) => has(k));
  const fullSisterMAG = !jadd && has("fullSisters") && !has("fullBrothers") && femaleDesc;
  if (!jadd) for (const k of ["patBrothers", "patSisters"]) if (c[k] && !ex[k]) { if (has("fullBrothers")) ex[k] = "fullBrothers"; else if (fullSisterMAG) ex[k] = "fullSisters"; }
  if (!jadd && c.patSisters && !ex.patSisters && c.fullSisters >= 2 && has("fullSisters") && !has("patBrothers")) ex.patSisters = "fullSisters";
  const patSisterMAG = !jadd && has("patSisters") && !has("patBrothers") && femaleDesc;
  const DIST = ["fullNephews", "patNephews", "fullUncles", "patUncles", "fullCousins", "patCousins"];
  const chain = [["sons", has("sons")], ["sonsSons", has("sonsSons")], ["father", father], ["grandfather", gf], ["fullBrothers", !jadd && has("fullBrothers")], ["fullSisters", fullSisterMAG], ["patBrothers", !jadd && has("patBrothers")], ["patSisters", patSisterMAG], ...DIST.map((k) => [k, has(k)])];
  let top = null;
  for (const [k, p] of chain) if (p) { if (!top) top = k; else if (DIST.includes(k)) ex[k] = top; }
  const fard = {};
  const siblingsCount = c.fullBrothers + c.fullSisters + c.patBrothers + c.patSisters + c.matSiblings;
  if (c.husband) fard.husband = desc ? Fr(1, 4) : Fr(1, 2);
  if (c.wives) fard.wives = desc ? Fr(1, 8) : Fr(1, 4);
  let umariyya = false;
  if (c.mother) {
    if (desc || siblingsCount >= 2) fard.mother = Fr(1, 6);
    else if (father && (c.husband || c.wives)) { umariyya = true; fard.mother = fmul(fsub(FONE, fard.husband || fard.wives), Fr(1, 3)); }
    else fard.mother = Fr(1, 3);
  }
  const gms = ["patGrandmother", "matGrandmother"].filter((k) => has(k));
  for (const k of gms) fard[k] = Fr(1, 6 * gms.length);
  if ((father || gf) && desc && !jadd) fard[father ? "father" : "grandfather"] = Fr(1, 6);
  if (has("daughters") && !has("sons")) fard.daughters = c.daughters === 1 ? Fr(1, 2) : Fr(2, 3);
  if (has("sonsDaughters") && !has("sonsSons")) {
    if (!has("daughters")) fard.sonsDaughters = c.sonsDaughters === 1 ? Fr(1, 2) : Fr(2, 3);
    else if (c.daughters === 1) fard.sonsDaughters = Fr(1, 6);
  }
  if (!jadd && has("fullSisters") && !has("fullBrothers") && !fullSisterMAG) fard.fullSisters = c.fullSisters === 1 ? Fr(1, 2) : Fr(2, 3);
  if (!jadd && has("patSisters") && !has("patBrothers") && !patSisterMAG) {
    if (!has("fullSisters")) fard.patSisters = c.patSisters === 1 ? Fr(1, 2) : Fr(2, 3);
    else if (fard.fullSisters && c.fullSisters === 1) fard.patSisters = Fr(1, 6);
  }
  if (has("matSiblings")) fard.matSiblings = c.matSiblings === 1 ? Fr(1, 6) : Fr(1, 3);
  const share = {};
  const residue = {};
  const special = {};
  let awl = null, radd = false, raddSpouse = false, toArham = FZERO, toTreasury = FZERO, mushtaraka = false, akdariyya = false, malikiyya = false, jaddMethod = null;
  // المشتركة: يشترك الأشقاء مع الإخوة لأم في الثلث بالتساوي
  if (P.mushtaraka && c.husband && (fard.mother || gms.length) && has("matSiblings") && c.matSiblings >= 2 && has("fullBrothers") && !desc && !father && !gf) {
    mushtaraka = true;
    const heads = c.matSiblings + c.fullBrothers + c.fullSisters;
    for (const k of ["matSiblings", "fullBrothers", "fullSisters"]) if (c[k]) { special[k] = fmul(Fr(1, 3), Fr(c[k], heads)); }
    delete fard.matSiblings;
    top = null;
  }
  let sumF = Object.values(fard).reduce(fadd, FZERO);
  if (jadd) {
    const R = fsub(FONE, sumF);
    const sib = { fullBrothers: has("fullBrothers") ? c.fullBrothers : 0, fullSisters: has("fullSisters") ? c.fullSisters : 0, patBrothers: has("patBrothers") ? c.patBrothers : 0, patSisters: has("patSisters") ? c.patSisters : 0 };
    const sisters = sib.fullSisters + sib.patSisters, brothers = sib.fullBrothers + sib.patBrothers;
    const onlyHusbandMother = c.husband && fard.mother && Object.keys(fard).length === 2;
    if (P.akdariyya && onlyHusbandMother && !brothers && sisters === 1 && !c.matSiblings) {
      akdariyya = true; jaddMethod = "akdariyya";
      awl = Fr(9, 6);
      share.husband = Fr(9, 27); share.mother = Fr(6, 27); special.grandfather = Fr(8, 27);
      special[sib.fullSisters ? "fullSisters" : "patSisters"] = Fr(4, 27);
    } else if (P.malikiyya && c.husband && (fard.mother || gms.length) && c.matSiblings >= 2 && brothers && !desc) {
      malikiyya = true; jaddMethod = "malikiyya";
      special.grandfather = R;
    } else if (fle(R, Fr(1, 6)) && sumF.n > 0) {
      jaddMethod = "sixth";
      fard.grandfather = Fr(1, 6);
      sumF = fadd(sumF, Fr(1, 6));
    } else {
      const muq = fmul(R, Fr(2, 2 + 2 * brothers + sisters));
      const opts = sumF.n > 0 ? [["sixth", Fr(1, 6)], ["thirdRemainder", fmul(R, Fr(1, 3))], ["muqasama", muq]] : [["third", Fr(1, 3)], ["muqasama", muq]];
      let best = opts[0];
      for (const o of opts) if (!fle(o[1], best[1])) best = o;
      jaddMethod = best[0];
      special.grandfather = best[1];
      let S = fsub(R, best[1]);
      if (sib.fullBrothers) {
        const u = 2 * sib.fullBrothers + sib.fullSisters;
        special.fullBrothers = fmul(S, Fr(2 * sib.fullBrothers, u));
        if (sib.fullSisters) special.fullSisters = fmul(S, Fr(sib.fullSisters, u));
        for (const k of ["patBrothers", "patSisters"]) if (sib[k]) ex[k] = "fullBrothers";
      } else {
        if (sib.fullSisters) {
          const cap = sib.fullSisters === 1 ? Fr(1, 2) : Fr(2, 3);
          const take = fle(S, cap) ? S : cap;
          special.fullSisters = take;
          S = fsub(S, take);
        }
        const u = 2 * sib.patBrothers + sib.patSisters;
        if (u && S.n > 0) {
          if (sib.patBrothers) special.patBrothers = fmul(S, Fr(2 * sib.patBrothers, u));
          if (sib.patSisters) special.patSisters = fmul(S, Fr(sib.patSisters, u));
        }
      }
    }
    if (jaddMethod === "sixth" || malikiyya) for (const k of ["fullBrothers", "fullSisters", "patBrothers", "patSisters"]) if (sib[k] && !special[k]) special[k] = FZERO;
    top = "grandfather";
  }
  const specialSum = Object.values(special).reduce(fadd, FZERO);
  if (!akdariyya) for (const k in fard) share[k] = fard[k];
  if (!akdariyya && sumF.n > sumF.d) {
    awl = sumF;
    for (const k in share) share[k] = fdiv(share[k], sumF);
  } else if (!akdariyya) {
    const R = fsub(fsub(FONE, sumF), specialSum);
    if (R.n > 0) {
      if (top && !jadd) {
        const pair = { sons: "daughters", sonsSons: "sonsDaughters", fullBrothers: "fullSisters", patBrothers: "patSisters" }[top];
        if (pair && has(pair) && !fard[pair]) {
          const units = 2 * c[top] + c[pair];
          residue[top] = fmul(R, Fr(2 * c[top], units));
          residue[pair] = fmul(R, Fr(c[pair], units));
        } else residue[top] = R;
        for (const k in residue) share[k] = fadd(share[k] || FZERO, residue[k]);
      } else if (!jadd) {
        const nonSpouse = Object.keys(fard).filter((k) => k !== "husband" && k !== "wives");
        if (nonSpouse.length) {
          radd = true;
          const S = nonSpouse.map((k) => fard[k]).reduce(fadd, FZERO);
          for (const k of nonSpouse) share[k] = fadd(fard[k], fmul(R, fdiv(fard[k], S)));
        } else if (input.arham) toArham = R;
        else if (c.husband || c.wives) { raddSpouse = true; const k = c.husband ? "husband" : "wives"; share[k] = fadd(share[k], R); }
        else toTreasury = R;
      }
    }
  }
  for (const k in special) share[k] = fadd(share[k] || FZERO, special[k]);
  const heirs = [];
  const SIB = ["fullBrothers", "fullSisters", "patBrothers", "patSisters"];
  for (const [k, ar, en] of KSA_HEIRS) {
    if (!c[k]) continue;
    const sh = share[k] || FZERO;
    let basis;
    if (ex[k]) basis = "excluded";
    else if (mushtaraka && (k === "matSiblings" || k === "fullBrothers" || k === "fullSisters")) basis = "mushtaraka";
    else if (jadd && (k === "grandfather" || SIB.includes(k))) basis = sh.n ? (akdariyya ? "akdariyya" : k === "grandfather" ? `jadd:${jaddMethod}` : "jaddSibling") : "none";
    else basis = fard[k] && residue[k] ? "fardAsaba" : residue[k] ? (k === top && ["fullSisters", "patSisters"].includes(k) ? "asabaMaGhayr" : ["daughters", "sonsDaughters", "fullSisters", "patSisters"].includes(k) ? "asabaBiGhayr" : "asaba") : fard[k] ? (radd || (raddSpouse && (k === "husband" || k === "wives")) ? "fardRadd" : "fard") : "none";
    heirs.push({ key: k, ar, en, count: c[k], basis, excludedBy: ex[k] || null, share: sh, each: Fr(sh.n, sh.d * c[k]), fard: fard[k] || null });
  }
  const total = [...heirs.map((h) => h.share), toArham, toTreasury].reduce(fadd, FZERO);
  let base = 1;
  for (const h of heirs) if (h.each.n) base = (base * h.each.d) / fgcd(base, h.each.d);
  for (const f of [toArham, toTreasury]) if (f.n) base = (base * f.d) / fgcd(base, f.d);
  return { heirs, awl, radd, raddSpouse, umariyya, mushtaraka, akdariyya, malikiyya, jaddMethod, toArham, toTreasury, base, ok: total.n === total.d, top, noHeirs: P.noHeirs };
}
/**
 * الوصية الواجبة على الطريقة المصرية التي أخذت بها قوانين خليجية: يُفرض الابن أو البنت المتوفى قبل المورّث حياً،
 * فيُخرج نصيبه لأولاده بحد الثلث (cap) قبل الورثة، ويُقسم الباقي على الورثة الأحياء بأنصبتهم.
 * فرع الابن لا يستحقها إن لم يوجد ابن حي، لأن أولاد الابن يرثون حينئذ بأنفسهم.
 */
export function inheritanceWithWajiba(input = {}, profile = INHERITANCE_PROFILES.sa, { deadSons = 0, deadDaughters = 0, cap = Fr(1, 3) } = {}) {
  const base = gccInheritance(input, profile);
  if (base.error) return base;
  const livingSons = Math.max(0, Math.floor(Number(input.sons) || 0));
  const ds0 = Math.max(0, Math.floor(Number(deadSons) || 0)), dd = Math.max(0, Math.floor(Number(deadDaughters) || 0));
  const ds = livingSons ? ds0 : 0;
  const out = { ...base, wajiba: null, sonBranchesInherit: !livingSons && ds0 > 0 };
  if (!ds && !dd) return out;
  const hypo = gccInheritance({ ...input, sons: livingSons + ds, daughters: (Math.floor(Number(input.daughters) || 0)) + dd }, profile);
  const perSon = hypo.heirs.find((h) => h.key === "sons")?.each || FZERO;
  const perDau = hypo.heirs.find((h) => h.key === "daughters")?.each || FZERO;
  const raw = fadd(fmul(perSon, Fr(ds)), fmul(perDau, Fr(dd)));
  const capped = !fle(raw, cap);
  const W = capped ? cap : raw;
  const scale = raw.n ? fdiv(W, raw) : FZERO;
  const rest = fsub(FONE, W);
  const heirs = base.heirs.map((h) => ({ ...h, share: fmul(h.share, rest), each: fmul(h.each, rest) }));
  const toArham = fmul(base.toArham, rest), toTreasury = fmul(base.toTreasury, rest);
  const sonBranch = ds ? fmul(perSon, scale) : null, dauBranch = dd ? fmul(perDau, scale) : null;
  let b = 1;
  for (const f of [...heirs.map((h) => h.each), toArham, toTreasury, sonBranch, dauBranch]) if (f && f.n) b = (b * f.d) / fgcd(b, f.d);
  return { ...out, heirs, toArham, toTreasury, base: b, wajiba: { total: W, raw, capped, sonBranch, daughterBranch: dauBranch, deadSons: ds, deadDaughters: dd } };
}
/** المواريث وفق نظام الأحوال الشخصية السعودي. */
export const ksaInheritance = (input = {}) => gccInheritance(input, INHERITANCE_PROFILES.sa);
/** قيمة التركة الصافية للقسمة بعد التجهيز والديون والوصية (بحد الثلث، م190–191). */
export function ksaEstateNet({ estate = 0, funeral = 0, debts = 0, bequest = 0 } = {}) {
  const e = Math.max(0, Number(estate) || 0), f = Math.max(0, Number(funeral) || 0), d = Math.max(0, Number(debts) || 0), b = Math.max(0, Number(bequest) || 0);
  const afterDebts = Math.max(0, e - f - d);
  const cap = r2(afterDebts / 3);
  const allowed = Math.min(b, cap);
  return { estate: e, funeral: f, debts: d, afterDebts: r2(afterDebts), bequest: r2(allowed), bequestCap: cap, overCap: b > cap + 0.004, net: r2(afterDebts - allowed) };
}
/** بدل 500 ريال الشهري من 1 يناير 2027 (لا يدخل في الأساسي): يعيد المبلغ إن كان التاريخ في نفاذه أو بعده. */
export function ksaAllowance2027(asOf = new Date()) {
  const A = rules.sa.allowance2027;
  return toUTC(asOf) >= new Date(`${A.from}T00:00:00Z`) ? A.amount : 0;
}

/**
 * راتب الممارس الصحي من سلم الوظائف الصحية: الأساسي (الفئة × المستوى × الدرجة)، وبدل التفرغ أو فرق ساعات العمل نسبةً من أول مربوط المستوى،
 * وبدلا العدوى 750 والخطر 600، وسقف 90% من أول مربوط المستوى للبدلات النسبية والمكانية معاً، والنقل والإشراف خارج السقف، واستقطاع التقاعد من الأساسي.
 */
export function ksaHealthSalary({ cat = "specialist", level = 1, step = 1, system = "civil", transport = null, infection = false, danger = false, supervision = 0, asOf = new Date() } = {}) {
  const H = rules.sa.healthScale;
  const C = H.cats[cat];
  if (!C) return null;
  const lv = Math.floor(Number(level) || 1);
  const L = C.levels[String(lv)];
  if (!L) return null;
  const s = Math.floor(Number(step) || 1);
  if (s < 1 || s > L.steps.length) return null;
  const basic = L.steps[s - 1];
  const first = L.steps[0];
  const ftPct = C.fullTime[lv - 1];
  const fullTime = r2(first * ftPct);
  const capItems = fullTime + (infection ? H.infection : 0) + (danger ? H.danger : 0);
  const cap = r2(first * H.capPct);
  const capped = Math.min(capItems, cap);
  const tr = transport === null || transport === undefined || transport === "" ? H.transportDefault : Math.max(0, Number(transport) || 0);
  const sup = Math.max(0, Number(supervision) || 0);
  const rate = system === "gosiNew" ? gosiNewEntrantPensionRate(asOf) : H.retirementRate;
  const deduction = r2(basic * rate);
  const gross = r2(basic + capped + tr + sup);
  const lastStep = s === L.steps.length;
  const nextLevel = C.levels[String(lv + 1)];
  return {
    cat, level: lv, step: s, basic, first, ftPct, fullTime, infection: infection ? H.infection : 0, danger: danger ? H.danger : 0,
    capItems: r2(capItems), cap, capped: r2(capped), overCap: capItems > cap + 0.005, transport: tr, supervision: sup,
    gross, rate, deduction, net: r2(gross - deduction), increment: L.increment,
    nextBasic: lastStep ? null : L.steps[s], lastStep, nextLevelFirst: lastStep && nextLevel ? nextLevel.steps[0] : null, topOfScale: lastStep && !nextLevel,
    allowance2027: rules.sa.allowance2027.amount,
  };
}

/** راتب الفرد العسكري (من جندي إلى رئيس رقباء) من الجدول المتداول: الأساسي + بدل النقل − 9% تقاعد عسكري. */
export function ksaMilitarySalary({ rank = "jundi", step = 1 } = {}) {
  const M = rules.sa.militaryScale;
  const R = M.enlisted[rank];
  if (!R) return null;
  const s = Math.floor(Number(step) || 1);
  if (s < 1 || s > R.steps.length) return null;
  const basic = R.steps[s - 1];
  const deduction = r2(basic * M.retirementRate);
  const gross = basic + R.transport;
  return { rank, step: s, basic, transport: R.transport, gross, rate: M.retirementRate, deduction, net: r2(gross - deduction), state: r2(basic * M.stateRate), increment: R.increment, nextBasic: s < R.steps.length ? R.steps[s] : null, maxStep: R.steps.length, allowance2027: rules.sa.allowance2027.amount };
}

/* ------------------------------------------------------------------ */
/* السعودية — سلم رواتب الموظفين العام والوظائف التعليمية               */
/* ------------------------------------------------------------------ */

/**
 * راتب موظف الدولة من السلم: الأساسي + بدل النقل − استقطاع التقاعد (9% مدني، أو نسبة نظام التأمينات الجديد لمن عُيّن من 3/7/2024).
 * scale: civil (rank 1–15, step) | teacher (rank: assistant|practicing|advanced|expert, level, step).
 * العلاوة: الدرجة التالية في 1 يناير، ولا علاوة بعد آخر درجة.
 */
export function ksaGovSalary({ scale = "civil", rank, level = 1, step = 1, system = "civil", transport = null, asOf = new Date() }) {
  let steps, idx, increment, defaultTransport = 0, maxStep, car = false;
  if (scale === "teacher") {
    const R = rules.sa.teacherScale.ranks[rank];
    if (!R) return null;
    const levels = Object.keys(R.levels).sort((a, b) => a - b);
    steps = levels.flatMap((lv) => R.levels[lv].steps);
    const lvSteps = R.levels[String(level)];
    if (!lvSteps) return null;
    const before = levels.filter((lv) => Number(lv) < Number(level)).reduce((n, lv) => n + R.levels[lv].steps.length, 0);
    const s = Math.floor(Number(step) || 1);
    if (s < 1 || s > lvSteps.steps.length) return null;
    idx = before + s - 1;
    increment = idx + 1 < steps.length ? steps[idx + 1] - steps[idx] : 0;
    defaultTransport = rules.sa.teacherScale.transportDefault;
    maxStep = steps.length;
  } else {
    const R = rules.sa.civilScale.ranks[String(rank)];
    if (!R) return null;
    const s = Math.floor(Number(step) || 1);
    if (s < 1 || s > R.maxStep) return null;
    steps = R.steps;
    idx = s - 1;
    increment = idx + 1 < steps.length ? R.increment : 0;
    maxStep = R.maxStep;
    if (R.transport > 0) defaultTransport = R.transport;
    else car = true;
  }
  const basic = steps[idx];
  const tr = transport === null || transport === undefined || transport === "" ? defaultTransport : Math.max(0, Number(transport) || 0);
  const rate = system === "gosiNew" ? gosiNewEntrantPensionRate(asOf) : rules.sa.civilScale.retirementRate;
  const deduction = basic * rate;
  const atMax = idx + 1 >= steps.length;
  return {
    basic, transport: tr, gross: basic + tr, rate, deduction: r2(deduction), net: r2(basic + tr - deduction),
    increment, nextBasic: atMax ? basic : steps[idx + 1], atMax, position: idx + 1, totalSteps: maxStep, car,
  };
}
