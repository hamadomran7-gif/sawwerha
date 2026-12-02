// البند 123 (ج): لا عنوان ولا وصف ولا سطر ثانٍ لصفحة حدث، ولا بطاقة في الرئيسيتين ولا صف في جداول المحاور عن صفحة حدث،
// يسمّي حدثاً انتهى قبل تاريخ البناء (BUILD_DATE=YYYY-MM-DD أو اليوم بتوقيت الإمارات). القاعدة في tools/stale-events.mjs.
// الإصلاح عند الفشل: صياغة بلا حدث بعينه («عدّاد حيّ للإجازة القادمة») أو الحدث التالي فعلاً من جدول الصفحة.
// ما ينقضي قريباً: node tools/stale-events.mjs --days=30 (ويظهر ما ينقضي خلال 14 يوماً في مخرجات الاختبار).
import { test } from "node:test";
import assert from "node:assert/strict";
import { eventTexts, eventDates, staleEvents, expiringWithin, isEventPage, buildDate } from "../tools/stale-events.mjs";

const dates = (text, ref) => eventDates(text, ref).map((d) => d.date);

test("لا نص لصفحة حدث يسمّي حدثاً انتهى قبل تاريخ البناء", (t) => {
  const today = buildDate();
  const texts = eventTexts();
  // حارس: لو تعطّل الاستخراج لنجح الفحص بلا معنى
  assert.ok(texts.length > 100, `نصوص صفحات الأحداث ${texts.length} فقط`);
  assert.ok(texts.filter((x) => eventDates(x.text, x.ref).length).length >= 20, "تواريخ قليلة على غير المتوقع في نصوص صفحات الأحداث");
  for (const s of expiringWithin(14, texts, today)) t.diagnostic(`ينقضي ${s.date} «${s.match}» — ${s.where}`);
  const bad = staleEvents(texts, today).map((b) => `${b.where}: ${b.date} «${b.match}»`);
  assert.deepEqual(bad, [], `أحداث منقضية قبل ${today} — صغها بلا حدث بعينه أو بالحدث التالي`);
});

test("وصف مزروع بتاريخ منقضٍ يفشل، ويمر قبل الحدث", () => {
  const planted = [
    {
      where: "planted-countdown.html description",
      text: "عدّاد الأيام المتبقية على الإجازة القادمة: إجازة الخريف من الجمعة 20 نوفمبر والعودة الاثنين 30 نوفمبر، وكل إجازات 1448.",
      ref: "2026-11-03",
    },
  ];
  assert.deepEqual(staleEvents(planted, "2026-12-02").map((b) => b.date), ["2026-11-20", "2026-11-30"]);
  assert.deepEqual(staleEvents(planted, "2026-11-20"), []);
});

test("السنة: بعد التاريخ أو بعد قائمته، ثم قبله في الجملة، وإلا أول موعد بعد updated", () => {
  assert.deepEqual(dates("ومعاشات الهيئة (26 نوفمبر و25 ديسمبر 2026)", "2026-11-03"), ["2026-11-26", "2026-12-25"]);
  assert.deepEqual(dates("GPSSA pensions (26 November and 25 December 2026)", "2026-11-03"), ["2026-11-26", "2026-12-25"]);
  assert.deepEqual(dates("عطلة 2026 يوما 25 و26 نوفمبر بحسب بيان وزارة العمل", "2026-11-26"), ["2026-11-26"]);
  assert.deepEqual(dates("the 2026 holiday is on 25 and 26 November as announced", "2026-11-26"), ["2026-11-26"]);
  // رقم القرار 15/2025 والعام الدراسي 2026–2027 ليسا سنة الحدث
  assert.deepEqual(dates("عطلة 2027 متوقعة يومي المرسوم السلطاني 15/2025، السبت 20 والأحد 21 نوفمبر", "2026-11-26"), ["2027-11-21"]);
  assert.deepEqual(dates("Royal Decree 15/2025, Saturday 20 and Sunday 21 November", "2026-11-26"), ["2027-11-21"]);
  assert.deepEqual(dates("العام الدراسي 2026–2027 ومنتصف العام 17 يناير", "2026-11-03"), ["2027-01-17"]);
  assert.deepEqual(dates("عدّاد حي حتى 16 ديسمبر 2026، والعطلة يومي 16 و17 ديسمبر", "2026-11-03"), ["2026-12-16", "2026-12-17"]);
  assert.deepEqual(dates("Days left until November 26, 2026", "2026-11-03"), ["2026-11-26"]);
});

test("نهاية المدى، والمستثنى: «منذ» و«كل» والهجري والشهر بلا يوم", () => {
  assert.deepEqual(dates("عيد الاتحاد 2–4 ديسمبر", "2026-11-03"), ["2026-12-04"]);
  assert.deepEqual(dates("منتصف العام 20 ديسمبر – 3 يناير", "2026-11-03"), ["2027-01-03"]);
  assert.deepEqual(dates("Mid-year break 24 January – 4 February", "2026-11-03"), ["2027-02-04"]);
  assert.deepEqual(dates("التأمين منذ 1 مارس 2024، والعلاوة كل 1 يناير", "2026-11-03"), []);
  assert.deepEqual(dates("since 1 June 2026, every 1 January", "2026-11-03"), []);
  assert.deepEqual(dates("حتى 1 شوال 1448، ومعاشان في ديسمبر 2026، ويوم 27 من كل شهر", "2026-11-03"), []);
});

test("النطاق: صفحات الأحداث وحدها، لا صفحات العطل السنوية ولا الحاسبات", () => {
  assert.ok(isEventPage({ slug: "ksa-school-holidays" }));
  assert.ok(isEventPage({ slug: "uae-salary-date" }));
  assert.ok(isEventPage({ slug: "x", h1: "كم باقي على المكافأة الجامعية؟" }));
  assert.ok(isEventPage({ slug: "en-x", title: "Saudi Founding Day Countdown" }));
  assert.ok(!isEventPage({ slug: "qatar-public-holidays", h1: "العطل الرسمية في قطر" }));
  assert.ok(!isEventPage({ slug: "bahrain-end-of-service", h1: "حاسبة نهاية الخدمة في البحرين" }));
});
