// ملف مولّد آلياً من src/rules.json — لا تعدّله يدوياً
export default {
  "_about": "كل الأرقام القانونية في الموقع تأتي من هذا الملف فقط. عند أي تعديل قانوني: عدّل الرقم هنا، حدّث lastReview، ثم أعد البناء.",
  "lastReview": "2026-11-18",
  "ae": {
    "currency": "AED",
    "gratuity": {
      "law": "المرسوم بقانون اتحادي رقم 33 لسنة 2021 بشأن تنظيم علاقات العمل، المادة 51",
      "daysFirstFiveYears": 21,
      "daysAfterFiveYears": 30,
      "firstPeriodYears": 5,
      "capYearsOfWage": 2,
      "minServiceYears": 1,
      "wageBasis": "الأجر الأساسي",
      "daysPerMonth": 30,
      "paymentDeadlineDays": 14,
      "source": "https://mohre.gov.ae"
    },
    "difcDews": {
      "law": "قانون العمل في مركز دبي المالي العالمي، قانون المركز رقم 2 لسنة 2019 (النسخة الموحدة رقم 5، يوليو 2025)، المادتان 65 و66 والجدول 2",
      "rateFirstFiveYears": 5.83,
      "rateAfterFiveYears": 8.33,
      "firstPeriodYears": 5,
      "minBasicShareOfMonthlyWage": 0.5,
      "schemeStartDate": "2020-02-01",
      "paymentDueDayNextMonth": 21,
      "nationalTopUpMinMonthly": 1000,
      "maxFinePerBreachUsd": 2000,
      "legacyGratuityDaysFirstFiveYears": 21,
      "legacyGratuityDaysAfterFiveYears": 30,
      "legacyGratuityCapYearsOfWage": 2,
      "legacyDaysPerYear": 365,
      "source": "https://assets.difc.com/v1/media/edge/images/dubaiintern0078-difcexperie96c5-production-3253/media/project/difcexperiences/difc/difcwebsite/documents/laws--regulations/employment-law.pdf"
    },
    "overtime": {
      "law": "المرسوم بقانون اتحادي 33/2021 المواد 17–21 وقرار مجلس الوزراء 1/2022",
      "hoursPerDay": 8,
      "daysPerMonth": 30,
      "dayMultiplier": 1.25,
      "nightMultiplier": 1.5,
      "nightFrom": "22:00",
      "nightTo": "04:00",
      "restDayMultiplier": 1.5,
      "maxOvertimeHoursPerDay": 2
    },
    "annualLeave": {
      "law": "المرسوم بقانون اتحادي 33/2021 المادة 29",
      "daysPerYear": 30,
      "daysPerMonthAfterSixMonths": 2,
      "encashmentBasis": "الأجر الأساسي",
      "daysPerMonth": 30
    },
    "personalLoan": {
      "law": "نظام مصرف الإمارات المركزي للقروض الشخصية (u.ae، مارس 2026)",
      "maxSalaryMultiple": 20,
      "maxMonths": 48,
      "maxDeductionRatio": 0.5,
      "carLoanMaxLtv": 0.8,
      "carLoanMaxMonths": 60
    },
    "mortgage": {
      "law": "نظام القروض العقارية لمصرف الإمارات المركزي",
      "ltv": {
        "expat": {
          "firstUnder5m": 0.8,
          "firstOver5m": 0.7,
          "second": 0.6
        },
        "national": {
          "firstUnder5m": 0.85,
          "firstOver5m": 0.75,
          "second": 0.65
        },
        "offplan": 0.5
      },
      "priceThreshold": 5000000,
      "maxYears": 25
    },
    "dld": {
      "source": "دائرة الأراضي والأملاك في دبي (رسوم مجمّعة من Property Finder، يوليو 2026)",
      "transferFeePct": 0.04,
      "titleDeedFee": 580,
      "adminFees": 20,
      "trusteeFeeUnder500k": 2000,
      "trusteeFeeOver500k": 4000,
      "trusteeThreshold": 500000,
      "mortgageRegistrationPct": 0.0025,
      "mortgageRegistrationFixed": 290,
      "valuationFeeTypical": 3000,
      "agentCommissionPct": 0.02,
      "vat": 0.05
    },
    "iloe": {
      "law": "المرسوم بقانون اتحادي 13/2022 بشأن التأمين ضد التعطل عن العمل",
      "categoryAMaxBasic": 16000,
      "premiumA": 5,
      "premiumB": 10,
      "compensationRate": 0.6,
      "capA": 10000,
      "capB": 20000,
      "maxMonths": 3,
      "minSubscriptionMonths": 12,
      "claimWithinDays": 30
    },
    "vat": 0.05,
    "sickLeave": {
      "law": "المرسوم بقانون اتحادي 33/2021 المادة 31، واللائحة التنفيذية (قرار مجلس الوزراء 1/2022) المادة 20",
      "maxDays": 90,
      "tiers": [
        {
          "days": 15,
          "frac": 1
        },
        {
          "days": 30,
          "frac": 0.5
        },
        {
          "days": 45,
          "frac": 0
        }
      ],
      "daysPerMonth": 30,
      "notifyWorkingDays": 3
    },
    "maternity": {
      "law": "المرسوم بقانون اتحادي 33/2021 المادتان 30 و32",
      "fullPayDays": 45,
      "halfPayDays": 15,
      "extraUnpaidMaxDays": 45,
      "sickChildFullPayDays": 30,
      "sickChildUnpaidDays": 30,
      "parentalWorkingDays": 5,
      "parentalWithinMonths": 6,
      "nursingMinutesPerDay": 60,
      "nursingMonths": 6,
      "daysPerMonth": 30
    },
    "notice": {
      "law": "المرسوم بقانون اتحادي 33/2021 المادتان 43 و9",
      "minDays": 30,
      "maxDays": 90,
      "probationEmployerDays": 14,
      "probationToUaeEmployerDays": 30,
      "probationLeavingUaeDays": 14,
      "probationMaxMonths": 6,
      "daysPerMonth": 30
    },
    "ramadan": {
      "law": "قرار مجلس الوزراء 1/2022 المادة 15 البند 2، والمرسوم بقانون اتحادي 33/2021 المادتان 17(4) و19(2)",
      "reductionHoursPerDay": 2,
      "overtimeBeyondReduced": "استنتاج من المادة 19(2)، تؤيده أعمدة قانونية، بلا نص رسمي صريح"
    },
    "pension": {
      "new": {
        "law": "المرسوم بقانون اتحادي 57/2023 بشأن المعاشات والتأمينات الاجتماعية (من 31 أكتوبر 2023)",
        "from": "2023-10-31",
        "avgMonths": 72,
        "accrualUpTo30": 0.0267,
        "accrualOver30": 0.04,
        "breakYears": 30,
        "maxPct": 1,
        "retirementAge": 60,
        "minYears": 15,
        "earlyAge": 55,
        "earlyYears": 30,
        "minPension": 10000,
        "contribEmployee": 0.11,
        "contribEmployer": 0.15,
        "govShare": 0.025,
        "govShareBelow": 20000,
        "salaryMin": 3000,
        "salaryMax": 70000,
        "gratuity": [
          1.5,
          2,
          3
        ]
      },
      "legacy": {
        "law": "القانون الاتحادي 7/1999 وتعديلاته (لمن سُجّل قبل 31 أكتوبر 2023)",
        "avgMonths": 60,
        "basePct": 0.6,
        "baseYears": 15,
        "stepPct": 0.02,
        "maxPct": 1,
        "retirementAge": 60,
        "minYears": 15,
        "resignYears": 20,
        "resignAgeBefore2007": 50,
        "resignAgeMenAfter2007": 55,
        "resignAgeWomen": 50,
        "cutoff2007": "2007-02-28",
        "contribEmployee": 0.05,
        "contribEmployer": 0.125,
        "govShare": 0.025,
        "salaryMax": 50000,
        "gratuity": [
          1.5,
          2,
          3
        ]
      }
    },
    "specialLeave": {
      "law": "المرسوم بقانون اتحادي 33/2021 بشأن تنظيم علاقات العمل، المادة 32 (إجازات أخرى)",
      "spouseDeathDays": 5,
      "relativeDeathDays": 3,
      "parentalWorkingDays": 5,
      "parentalWithinMonths": 6,
      "studyWorkingDays": 10,
      "studyServiceYears": 2
    },
    "workHours": {
      "law": "المرسوم بقانون اتحادي 33/2021 المواد 17–19، وقرار مجلس الوزراء 1/2022 المادة 15",
      "hoursPerDay": 8,
      "hoursPerWeek": 48,
      "ramadanReductionPerDay": 2,
      "maxConsecutiveHours": 5,
      "minBreakMinutes": 60,
      "maxOvertimePerDay": 2,
      "maxHoursPer3Weeks": 144
    },
    "domestic": {
      "law": "المرسوم بقانون اتحادي 9 لسنة 2022 بشأن عمال الخدمة المساعدة ولائحته (قرار مجلس الوزراء 106 لسنة 2022)",
      "eosDaysPerYear": 14,
      "eosMinServiceYears": 1,
      "eosRateConfirmed": 0,
      "annualLeaveDaysPerYear": 30,
      "leaveMinMonths": 6,
      "leaveDaysPerMonthFirstYear": 2,
      "leaveDaysPerMonthAfter": 2.5,
      "sickFullPayDays": 15,
      "sickHalfPayDays": 15,
      "finalDuesDeadlineDays": 10,
      "probationMonthsMax": 6,
      "contractMonthsDefault": 24,
      "refundDeadlineDays": 14,
      "claimTimeLimitMonths": 3,
      "monthDays": 30
    },
    "corporateTax": {
      "law": "المرسوم بقانون اتحادي 47/2022 بشأن الضريبة على الشركات والأعمال، وقرار مجلس الوزراء 116/2023 (حد 375,000)، وقرار مجلس الوزراء 49/2023 (الأشخاص الطبيعيون)، والقرار الوزاري 73/2023 المعدل بالقرار 131/2026 (إعفاء الأعمال الصغيرة)",
      "rate": 0.09,
      "zeroBand": 375000,
      "naturalPersonTurnover": 1000000,
      "sbrRevenueMax": 3000000,
      "sbrFirstPeriodStart": "2023-06-01",
      "sbrLastPeriodEndYear": 2029,
      "sbrMneGroupRevenue": 3150000000,
      "lossOffsetCap": 0.75
    },
    "dubaiRent": {
      "law": "مرسوم دبي 43/2013 بتحديد زيادة بدل إيجار العقارات، والقانون 26/2007 المادة 14 (الإخطار قبل 90 يوماً)، ومؤشر دبي الذكي للإيجارات منذ يناير 2025",
      "bands": [
        [
          10,
          0
        ],
        [
          20,
          0.05
        ],
        [
          30,
          0.1
        ],
        [
          40,
          0.15
        ],
        [
          100,
          0.2
        ]
      ],
      "noticeDays": 90
    },
    "abuDhabiPension": {
      "law": "قانون أبوظبي 2/2000 بشأن معاشات ومكافآت التقاعد المدنية، معدلاً بالقانون 18/2023 (نافذ 1/12/2023)",
      "newFrom": "2023-12-01",
      "accrualFirst": 0.032,
      "firstYears": 25,
      "accrualAfter": 0.02,
      "maxPct": 1,
      "maxYears": 35,
      "minPension": 10200,
      "excessSalariesPerYear": 3,
      "privateFloor": 6000,
      "gratuity": [
        1.5,
        2,
        3
      ],
      "new": {
        "age": 60,
        "minYears": 15,
        "earlyAge": 55,
        "earlyYears": 25,
        "mothers": [
          [
            5,
            23,
            52
          ],
          [
            6,
            21,
            49
          ],
          [
            7,
            17.5,
            45
          ]
        ],
        "employee": 0.11,
        "employer": 0.15,
        "government": 0,
        "cap": 100000,
        "capSenior": 150000
      },
      "existing": {
        "employee": 0.05,
        "employer": 0.15,
        "government": 0.06,
        "cap": 150000,
        "oldAnyAgeYears": 25,
        "oldMenAge": 60,
        "oldWomenAge": 55,
        "oldAgeMinYears": 10,
        "oldMotherAnyAgeYears": 15,
        "oldMotherAge": 50,
        "oldMotherAgeMinYears": 10,
        "step": 0.5,
        "route25Years": 25,
        "route25AgeFirst": 45,
        "route25AgeFinal": 55,
        "route60Age": 60,
        "routeYearsBase": 10,
        "routeYearsFinal": 15,
        "routeWomenAgeBase": 55,
        "routeMotherAgeBase": 50,
        "routeAgeFinal": 60,
        "routeMotherServiceBase": 15,
        "routeMotherServiceFinal": 25,
        "minCreditedYears": 15
      }
    },
    "emiratisation": {
      "largeMin": 50,
      "smallMin": 20,
      "smallMax": 49,
      "perSkilled": 50,
      "minPerYear": 1,
      "firstYear": 2022,
      "deadlines": [
        {
          "date": "2025-12-31",
          "fullSteps": 4,
          "half": 0,
          "pct": 0.08,
          "contrib": 108000,
          "collect": "2026-01-01"
        },
        {
          "date": "2026-06-30",
          "fullSteps": 4,
          "half": 1,
          "pct": 0.09,
          "contrib": 60000,
          "collect": "2026-07-01"
        },
        {
          "date": "2026-12-31",
          "fullSteps": 5,
          "half": 0,
          "pct": 0.1,
          "contrib": 120000,
          "collect": "2027-01-01"
        }
      ],
      "monthly": {
        "2022": 6000,
        "2023": 7000,
        "2024": 8000,
        "2025": 9000,
        "2026": 10000
      },
      "small": {
        "required": {
          "2024": 1,
          "2025": 2
        },
        "contrib": {
          "2024": 96000,
          "2025": 108000
        }
      },
      "minSalary": 6000,
      "minSalaryCountFrom": "2026-07-01",
      "skilledMinSalary": 4000,
      "exemptShare": 0.7,
      "graceMonths": 2,
      "fakeMin": 20000,
      "fakeMax": 100000,
      "circumvent": [
        100000,
        300000,
        500000
      ]
    },
    "residency": {
      "law": "قرار مجلس الوزراء 65/2022 (اللائحة التنفيذية لقانون دخول الأجانب وإقامتهم) وقرار 88/2022 للرسوم",
      "golden": {
        "years": 10,
        "property": 2000000,
        "investment": 2000000,
        "annualTax": 250000,
        "entrepreneurRevenue": 1000000,
        "skilledSalary": 30000,
        "skilledMaxLevel": 2,
        "highSchool": 95,
        "uaeUniA": 3.5,
        "uaeUniB": 3.8,
        "intlRank": 100,
        "intlGpa": 3.5,
        "gradYears": 2
      },
      "green": {
        "years": 5,
        "skilledSalary": 15000,
        "skilledMaxLevel": 3,
        "freelanceIncome": 360000,
        "investor": 1000000
      },
      "retirement": {
        "years": 5,
        "age": 55,
        "serviceYears": 15,
        "property": 1000000,
        "deposit": 1000000,
        "income": 240000,
        "dubaiIncomeReported": 180000,
        "dubaiComboReported": 500000
      },
      "fees": {
        "goldenIcpEstimate": 2200,
        "greenIcpEstimate": 1200,
        "gdrfaGolden": 1640,
        "gdrfaGreen": 740,
        "dldGoldenPackage": 9884.75,
        "dldFamilyMember": 5774.5
      }
    },
    "workInjury": {
      "law": "المرسوم بقانون اتحادي 33/2021 المادتان 37 و38، والقرار الوزاري 657/2022",
      "fullWageMonths": 6,
      "halfWageMonths": 6,
      "daysPerMonth": 30,
      "deathMonthsBasic": 24,
      "deathMin": 18000,
      "deathMax": 200000,
      "gpssaPartialBase": 75000,
      "gpssaLegacyDeathLump": 75000
    },
    "overstay": {
      "law": "المرسوم بقانون اتحادي 29/2021 (م11) ولائحته التنفيذية 65/2022 (م64)، وصفحتا ICP لتجديد الإقامة ودفع الغرامات (محدّثتان 11/12/2024)",
      "lastReview": "2026-11-03",
      "perDay": 50,
      "types": {
        "res180": {
          "grace": 180
        },
        "res90": {
          "grace": 90
        },
        "res60": {
          "grace": 60
        },
        "res30": {
          "grace": 30
        },
        "visit": {
          "grace": 0
        },
        "permit": {
          "grace": 7
        },
        "newborn": {
          "grace": 120,
          "perDayAlt": 100
        },
        "eid": {
          "grace": 30,
          "perDay": 20,
          "cap": 1000
        }
      },
      "departurePermit": 200,
      "smartFee": 100,
      "statusChangeInside": 500,
      "waiver": {
        "from": "2026-02-28",
        "to": "2026-07-09",
        "types": [
          "res180",
          "res90",
          "res60",
          "res30",
          "visit",
          "permit"
        ]
      }
    },
    "holidays": {
      "law": "المرسوم بقانون اتحادي 33/2021 (م28) وقرار مجلس الوزراء 27/2024 بشأن العطلات الرسمية (نافذ 1/1/2025)",
      "lastReview": "2026-11-03",
      "items": [
        {
          "id": "newYear",
          "ar": "رأس السنة الميلادية",
          "en": "New Year's Day",
          "days": 1,
          "d2026": [],
          "d2027": [
            "2027-01-01"
          ],
          "hijri": 0,
          "official2026": 0,
          "official2027": 1
        },
        {
          "id": "eidAlFitr",
          "ar": "عيد الفطر",
          "en": "Eid al-Fitr",
          "days": 3,
          "daysMax": 4,
          "d2026": [],
          "d2027": [
            "2027-03-09",
            "2027-03-10",
            "2027-03-11"
          ],
          "alt2027": [
            "2027-03-09",
            "2027-03-10",
            "2027-03-11",
            "2027-03-12"
          ],
          "hijri": 1,
          "official2026": 0,
          "official2027": 0
        },
        {
          "id": "arafat",
          "ar": "يوم عرفة",
          "en": "Arafat Day",
          "days": 1,
          "d2026": [],
          "d2027": [
            "2027-05-15"
          ],
          "alt2027": [
            "2027-05-16"
          ],
          "hijri": 1,
          "official2026": 0,
          "official2027": 0
        },
        {
          "id": "eidAlAdha",
          "ar": "عيد الأضحى",
          "en": "Eid al-Adha",
          "days": 3,
          "d2026": [],
          "d2027": [
            "2027-05-16",
            "2027-05-17",
            "2027-05-18"
          ],
          "alt2027": [
            "2027-05-17",
            "2027-05-18",
            "2027-05-19"
          ],
          "hijri": 1,
          "official2026": 0,
          "official2027": 0
        },
        {
          "id": "hijriNewYear",
          "ar": "رأس السنة الهجرية",
          "en": "Islamic New Year",
          "days": 1,
          "d2026": [],
          "d2027": [
            "2027-06-06"
          ],
          "hijri": 1,
          "official2026": 0,
          "official2027": 0
        },
        {
          "id": "mawlid",
          "ar": "المولد النبوي",
          "en": "Prophet's Birthday",
          "days": 1,
          "d2026": [],
          "d2027": [
            "2027-08-14"
          ],
          "alt2027": [
            "2027-08-15"
          ],
          "hijri": 1,
          "official2026": 0,
          "official2027": 0
        },
        {
          "id": "nationalDay",
          "ar": "عيد الاتحاد (اليوم الوطني)",
          "en": "Eid Al Etihad (National Day)",
          "days": 2,
          "d2026": [
            "2026-12-02",
            "2026-12-03"
          ],
          "d2027": [
            "2027-12-02",
            "2027-12-03"
          ],
          "hijri": 0,
          "official2026": 1,
          "official2027": 1
        }
      ],
      "workPay": {
        "multiplier": 1.5,
        "substituteDay": 1,
        "substituteMode": 1,
        "wageBasis": 3,
        "premiumOnBasic": 0.5,
        "mohreGuideTotalMultiplier": 2.5,
        "weekendOverlapCompDay": 0
      }
    },
    "nafis": {
      "law": "قرارات مجلس تنافسية الكوادر الإماراتية المعلنة في 14 أبريل 2026 والنافذة من 1 سبتمبر 2026",
      "lastReview": "2026-11-03",
      "newFrom": "2026-09-01",
      "existingCutoff": "2026-08-14",
      "programTo": 2040,
      "minSalary": 6000,
      "maxSalary": 20000,
      "amounts": {
        "bachelor": 6000,
        "diploma": 5000,
        "highSchool": 4000,
        "belowFamily": 4000,
        "below": 3000
      },
      "legacy": {
        "lowMax": 20000,
        "highMax": 30000,
        "low": {
          "bachelor": 7000,
          "diploma": 6000,
          "highSchool": 5000
        },
        "high": {
          "bachelor": 3500,
          "diploma": 3000,
          "highSchool": 2500
        }
      },
      "step": 500,
      "stepMonths": 6,
      "firstStep": "2026-09-01",
      "outside": [
        {
          "from": "2026-09-01",
          "to": "2027-02-28",
          "pct": 1
        },
        {
          "from": "2027-03-01",
          "to": "2027-08-31",
          "pct": 0.7
        },
        {
          "from": "2027-09-01",
          "to": "2027-11-30",
          "pct": 0.3
        }
      ],
      "special": {
        "motherChild": {
          "max": 3000,
          "maxSalary": 20000
        },
        "wife": {
          "max": 3000,
          "maxSalary": 15000,
          "minChildren": 2,
          "minYears": 5,
          "exemptYears": 2
        }
      },
      "child": {
        "perChild": 600,
        "maxSalary": 50000
      },
      "pension": {
        "maxSalary": 20000,
        "shareNew": 0.11,
        "shareOld": 0.05
      },
      "jobLoss": {
        "self": 7000,
        "spouse": 4500,
        "children": [
          2400,
          2400,
          1600
        ],
        "maxMonths": 12,
        "maxConsecutive": 6,
        "minAge": 18,
        "maxAge": 60
      }
    },
    "contrib": {
      "law": "المرسوم بقانون اتحادي 57/2023 (م4–5)، والقانون 7/1999 كما عُدّل بالمرسوم بقانون 58/2023، وقانون أبوظبي 2/2000 المعدل بالقانون 18/2023، وقانون الشارقة 5/2018",
      "lastReview": "2026-11-03",
      "gpssaNew": {
        "employee": 0.11,
        "employer": 0.15,
        "govShare": 0.025,
        "govShareBelow": 20000,
        "privateMin": 3000,
        "privateMax": 70000,
        "govMax": 100000
      },
      "gpssaOld": {
        "employee": 0.05,
        "employer": 0.15,
        "govShare": 0.025,
        "privateMin": 1000,
        "privateMax": 50000,
        "govMax": 300000
      },
      "adpfNew": {
        "employee": 0.11,
        "employer": 0.15,
        "privateMin": 6000,
        "max": 100000
      },
      "adpfCurrent": {
        "employee": 0.05,
        "employer": 0.15,
        "govAnnual": 0.06,
        "privateMin": 6000,
        "max": 150000
      },
      "sharjah": {
        "employee": 0.05,
        "employer": 0.15
      },
      "nafisMin": 6000,
      "nafisMax": 20000
    },
    "federalScale": {
      "law": "قرار مجلس الوزراء 23/2012 باعتماد جداول الرواتب في الحكومة الاتحادية (الجدول 1، نافذ 1/1/2012، ترجمة الهيئة الاتحادية)، باقٍ بالمرسوم بقانون 49/2022؛ علاوة الأبناء بالقرار 6/1981؛ المعاشات بالمرسوم بقانون 57/2023",
      "lastReview": "2026-11-03",
      "grades": {
        "1": {
          "basic": 17300,
          "housingSingle": 1500,
          "housingMarried": 2000,
          "costOfLiving": 500,
          "social": 700,
          "transport": 6655,
          "annual": 250
        },
        "2": {
          "basic": 15940,
          "housingSingle": 1500,
          "housingMarried": 2000,
          "costOfLiving": 500,
          "social": 700,
          "transport": 6180,
          "annual": 250
        },
        "3": {
          "basic": 13050,
          "housingSingle": 1500,
          "housingMarried": 2000,
          "costOfLiving": 500,
          "social": 800,
          "transport": 4970,
          "annual": 200
        },
        "4": {
          "basic": 11180,
          "housingSingle": 1500,
          "housingMarried": 2000,
          "costOfLiving": 500,
          "social": 800,
          "transport": 4315,
          "annual": 200
        },
        "5": {
          "basic": 9310,
          "housingSingle": 1500,
          "housingMarried": 2000,
          "costOfLiving": 500,
          "social": 800,
          "transport": 3560,
          "annual": 200
        },
        "6": {
          "basic": 7440,
          "housingSingle": 1500,
          "housingMarried": 2000,
          "costOfLiving": 500,
          "social": 800,
          "transport": 2905,
          "annual": 200
        },
        "7": {
          "basic": 5950,
          "housingSingle": 1500,
          "housingMarried": 2000,
          "costOfLiving": 500,
          "social": 1000,
          "transport": 2880,
          "annual": 125
        },
        "8": {
          "basic": 4845,
          "housingSingle": 1500,
          "housingMarried": 2000,
          "costOfLiving": 500,
          "social": 1000,
          "transport": 2380,
          "annual": 125
        },
        "9": {
          "basic": 3870,
          "housingSingle": 1500,
          "housingMarried": 2000,
          "costOfLiving": 500,
          "social": 1000,
          "transport": 1945,
          "annual": 125
        },
        "10": {
          "basic": 3060,
          "housingSingle": 1224,
          "housingMarried": 1836,
          "costOfLiving": 500,
          "social": 1000,
          "transport": 1580,
          "annual": 125
        },
        "11": {
          "basic": 2975,
          "housingSingle": 1190,
          "housingMarried": 1785,
          "costOfLiving": 500,
          "social": 1000,
          "transport": 1540,
          "annual": 70
        },
        "12": {
          "basic": 2890,
          "housingSingle": 1156,
          "housingMarried": 1734,
          "costOfLiving": 500,
          "social": 1000,
          "transport": 1505,
          "annual": 70
        },
        "13": {
          "basic": 2295,
          "housingSingle": 918,
          "housingMarried": 1377,
          "costOfLiving": 459,
          "social": 1000,
          "transport": 1235,
          "annual": 70
        },
        "14": {
          "basic": 2000,
          "housingSingle": 800,
          "housingMarried": 1200,
          "costOfLiving": 400,
          "social": 1000,
          "transport": 1100,
          "annual": 70
        }
      },
      "ocrCorrections": {
        "11": {
          "basicPrinted": 2925,
          "basicUsed": 2975
        },
        "13": {
          "housingSinglePrinted": 818,
          "housingSingleUsed": 918
        }
      },
      "childPerMonth": 600,
      "qualification": {
        "master": 1000,
        "phd": 2000
      },
      "pension": {
        "newEmployee": 0.11,
        "legacyEmployee": 0.05,
        "employer": 0.15,
        "newFrom": "2023-10-31",
        "cap": 100000
      },
      "bonusMultiple": {
        "3": 1,
        "4": 1.5,
        "5": 2
      },
      "bonusCap": 100000
    },
    "payDates": {
      "law": "الحكومة الاتحادية: تعميم وزارة المالية (مارس 2019) بالصرف يوم 30 وتقديمه إن وافق عطلة؛ معاشات GPSSA: الجدول السنوي الرسمي (أساسه 27)؛ صندوق أبوظبي للتقاعد: يوم 26 بحسب الصندوق؛ القطاع الخاص: القرار الوزاري 0340/2026 (الاستحقاق يوم 1 من 1/6/2026)",
      "lastReview": "2026-11-03",
      "federal": {
        "day": 30,
        "source": "الإمارات اليوم عن تعميم المالية 27/3/2019"
      },
      "gpssa": {
        "base": 27,
        "official": {
          "2026-01": "2026-01-26",
          "2026-02": "2026-02-25",
          "2026-03": "2026-03-19",
          "2026-04": "2026-04-24",
          "2026-05": "2026-05-22",
          "2026-06": "2026-06-26",
          "2026-07": "2026-07-27",
          "2026-08": "2026-08-27",
          "2026-09": "2026-09-25",
          "2026-10": "2026-10-27",
          "2026-11": "2026-11-26",
          "2026-12": "2026-12-25"
        }
      },
      "adpf": {
        "day": 26
      },
      "private": {
        "day": 1,
        "since": "2026-06-01",
        "compliancePct": 0.85,
        "steps": [
          2,
          5,
          11,
          16,
          21
        ]
      }
    },
    "dewa": {
      "law": "تعرفة الشرائح لهيئة كهرباء ومياه دبي (القرار التنفيذي 16/2011 وتحويل المياه إلى المتر المكعب منذ مارس 2025)، وتعرفة الصرف الصحي لبلدية دبي (2025–2027)، ورسم السكن 5%",
      "lastReview": "2026-12-02",
      "vat": 0.05,
      "electricity": {
        "residential": [
          [
            2000,
            0.23
          ],
          [
            4000,
            0.28
          ],
          [
            6000,
            0.32
          ],
          [
            null,
            0.38
          ]
        ],
        "commercial": [
          [
            2000,
            0.23
          ],
          [
            4000,
            0.28
          ],
          [
            6000,
            0.32
          ],
          [
            null,
            0.38
          ]
        ],
        "industrial": [
          [
            10000,
            0.23
          ],
          [
            null,
            0.38
          ]
        ],
        "national": [
          [
            2000,
            0.075
          ],
          [
            4000,
            0.09
          ],
          [
            6000,
            0.105
          ],
          [
            null,
            0.125
          ]
        ]
      },
      "water": {
        "residential": [
          [
            27,
            7.7
          ],
          [
            54,
            8.8
          ],
          [
            null,
            10.12
          ]
        ],
        "commercial": [
          [
            45,
            7.7
          ],
          [
            91,
            8.8
          ],
          [
            null,
            10.12
          ]
        ],
        "industrial": [
          [
            45,
            7.7
          ],
          [
            91,
            8.8
          ],
          [
            null,
            10.12
          ]
        ],
        "national": [
          [
            45.46,
            0
          ],
          [
            null,
            0.33
          ]
        ]
      },
      "fuel": {
        "month": "2027-01",
        "electricity": 0.06,
        "water": 1.1,
        "nationalExempt": true
      },
      "meters": {
        "electricity": {
          "1": 5,
          "2": 6,
          "3": 35
        },
        "water": {
          "1": 5,
          "2": 7
        }
      },
      "sewerage": {
        "gallonsPerM3": 219.969,
        "filsPerGallon": [
          [
            "2015-03-01",
            1
          ],
          [
            "2025-01-01",
            1.5
          ],
          [
            "2026-01-01",
            2
          ],
          [
            "2027-01-01",
            2.8
          ]
        ]
      },
      "housingFee": {
        "rate": 0.05,
        "nationalExempt": true
      }
    },
    "fuel": {
      "law": "لجنة متابعة أسعار الوقود في الإمارات — أسعار التجزئة الشهرية للتر (تُعلن في آخر يوم من الشهر السابق)",
      "lastReview": "2027-01-01",
      "current": "2027-01",
      "keys": [
        "super98",
        "special95",
        "eplus91",
        "diesel"
      ],
      "months": {
        "2026-01": {
          "super98": 2.53,
          "special95": 2.42,
          "eplus91": 2.34,
          "diesel": 2.55
        },
        "2026-02": {
          "super98": 2.45,
          "special95": 2.33,
          "eplus91": 2.26,
          "diesel": 2.52
        },
        "2026-03": {
          "super98": 2.59,
          "special95": 2.48,
          "eplus91": 2.4,
          "diesel": 2.72
        },
        "2026-04": {
          "super98": 3.39,
          "special95": 3.28,
          "eplus91": 3.2,
          "diesel": 4.69
        },
        "2026-05": {
          "super98": 3.66,
          "special95": 3.55,
          "eplus91": 3.48,
          "diesel": 4.69
        },
        "2026-06": {
          "super98": 3.95,
          "special95": 3.83,
          "eplus91": 3.76,
          "diesel": 4.33
        },
        "2026-07": {
          "super98": 3.4,
          "special95": 3.29,
          "eplus91": 3.21,
          "diesel": 3.6
        },
        "2026-08": {
          "super98": 3.6,
          "special95": 3.49,
          "eplus91": 3.41,
          "diesel": 3.8
        },
        "2026-09": {
          "super98": 3.8,
          "special95": 3.69,
          "eplus91": 3.61,
          "diesel": 4.3
        },
        "2026-10": {
          "super98": 4.4,
          "special95": 4.28,
          "eplus91": 4.21,
          "diesel": 4.8
        },
        "2026-11": {
          "super98": 4.16,
          "special95": 4.04,
          "eplus91": 3.97,
          "diesel": 4.75
        },
        "2026-12": {
          "super98": 3.28,
          "special95": 3.16,
          "eplus91": 3.09,
          "diesel": 4.24
        },
        "2027-01": {
          "super98": 3.07,
          "special95": 2.95,
          "eplus91": 2.88,
          "diesel": 3.54
        }
      }
    },
    "salik": {
      "law": "شركة سالك — التعرفة المتغيرة لبوابات دبي منذ 31 يناير 2025، وضريبة القيمة المضافة 5% على كل عبور من 1 يونيو 2026",
      "lastReview": "2026-11-03",
      "rates": {
        "peak": 6,
        "low": 4,
        "sunday": 4,
        "night": 0
      },
      "vat": 0.05,
      "vatFrom": "2026-06-01",
      "weeksPerMonth": 4.33,
      "gates": [
        "البرشاء",
        "جسر القرهود",
        "معبر الخليج التجاري",
        "جسر آل مكتوم",
        "الممزر الجنوبي",
        "الممزر الشمالي",
        "الصفا الجنوبي",
        "الصفا الشمالي",
        "نفق المطار",
        "جبل علي"
      ],
      "gatesEn": [
        "Al Barsha",
        "Al Garhoud Bridge",
        "Business Bay Crossing",
        "Al Maktoum Bridge",
        "Al Mamzar South",
        "Al Mamzar North",
        "Al Safa South",
        "Al Safa North",
        "Airport Tunnel",
        "Jebel Ali"
      ]
    },
    "darb": {
      "law": "قانون أبوظبي 17/2017 بشأن رسوم الطرق؛ مركز النقل المتكامل (أبوظبي للتنقل) — تعديلات 1 سبتمبر 2025",
      "lastReview": "2026-11-03",
      "fee": 4,
      "peak": [
        [
          "07:00",
          "09:00"
        ],
        [
          "15:00",
          "19:00"
        ]
      ],
      "freeDays": "الأحد والعطل الرسمية",
      "capsRemoved": "2025-09-01",
      "weeksPerMonth": 4.33
    },
    "adUtility": {
      "law": "تعرفة طاقة للتوزيع (أبوظبي والعين) للمرافق 2025، سارية من 1 يناير 2025 ومطابقة لتعرفة 2023 و2024، مع رسوم البلدية 5% من الإيجار السنوي لغير المواطن",
      "lastReview": "2026-11-03",
      "since": "2025-01-01",
      "residential": {
        "national": {
          "electricity": [
            0.067,
            0.075
          ],
          "water": [
            2.09,
            2.6
          ],
          "thresholds": {
            "villa": {
              "kwhPerDay": 400,
              "litresPerDay": 7000
            },
            "flat": {
              "kwhPerDay": 30,
              "litresPerDay": 700
            }
          }
        },
        "expat": {
          "electricity": [
            0.268,
            0.305
          ],
          "water": [
            7.84,
            10.41
          ],
          "thresholds": {
            "villa": {
              "kwhPerDay": 200,
              "litresPerDay": 5000
            },
            "flat": {
              "kwhPerDay": 20,
              "litresPerDay": 700
            }
          }
        }
      },
      "commercial": {
        "electricity": 0.2,
        "water": 7.84
      },
      "vat": 0.05,
      "municipalityRate": 0.05
    },
    "etihadWe": {
      "law": "صفحة التعرفة لدى الاتحاد للماء والكهرباء (عجمان وأم القيوين ورأس الخيمة والفجيرة)، حُدّثت 28 سبتمبر 2026: التعرفة ورسم إضافي 5 فلوس للكيلوواط (4 للصناعي)، والمواطن 7.5 فلس و3.3 درهم للمتر المكعب",
      "lastReview": "2026-11-03",
      "electricity": {
        "national": [
          [
            null,
            0.075
          ]
        ],
        "expat": [
          [
            2000,
            0.23
          ],
          [
            4000,
            0.28
          ],
          [
            6000,
            0.32
          ],
          [
            null,
            0.38
          ]
        ],
        "commercial": [
          [
            2000,
            0.23
          ],
          [
            4000,
            0.28
          ],
          [
            6000,
            0.32
          ],
          [
            null,
            0.38
          ]
        ],
        "industrial": [
          [
            null,
            0.4
          ]
        ],
        "government": [
          [
            10000,
            0.23
          ],
          [
            null,
            0.38
          ]
        ]
      },
      "surcharge": {
        "national": 0,
        "expat": 0.05,
        "commercial": 0.05,
        "industrial": 0.04,
        "government": 0.05
      },
      "water": {
        "national": [
          [
            null,
            3.3
          ]
        ],
        "expat": [
          [
            27,
            7.7
          ],
          [
            55,
            8.8
          ],
          [
            null,
            10.12
          ]
        ],
        "commercial": [
          [
            45,
            7.7
          ],
          [
            91,
            8.8
          ],
          [
            null,
            10.12
          ]
        ],
        "industrial": [
          [
            45,
            7.7
          ],
          [
            91,
            8.8
          ],
          [
            null,
            10.12
          ]
        ],
        "government": [
          [
            45,
            7.7
          ],
          [
            91,
            8.8
          ],
          [
            null,
            10.12
          ]
        ]
      },
      "vat": 0.05
    }
  },
  "sa": {
    "currency": "SAR",
    "eos": {
      "law": "نظام العمل السعودي، المواد 84 و85 و87",
      "halfMonthYears": 5,
      "firstPeriodFraction": 0.5,
      "afterPeriodFraction": 1,
      "wageBasis": "الأجر الأخير (الأجر الفعلي: الأساسي + البدلات الثابتة)",
      "resignation": [
        {
          "minYears": 0,
          "maxYears": 2,
          "fraction": 0
        },
        {
          "minYears": 2,
          "maxYears": 5,
          "fraction": 0.3333333333,
          "inclusiveMax": true
        },
        {
          "minYears": 5,
          "maxYears": 10,
          "fraction": 0.6666666667
        },
        {
          "minYears": 10,
          "maxYears": null,
          "fraction": 1
        }
      ]
    },
    "gosi": {
      "law": "نظام التأمينات الاجتماعية ونظام التأمينات الجديد الصادر في يوليو 2024",
      "pensionRateLegacy": 0.09,
      "pensionRateNewStart": 0.09,
      "pensionRateNewStep": 0.005,
      "pensionRateNewMax": 0.11,
      "newSystemStart": "2024-07-03",
      "firstStepDate": "2025-07-01",
      "sanedRate": 0.0075,
      "hazardsRate": 0.02,
      "wageCeiling": 45000,
      "contributoryWage": "الأجر الأساسي + بدل السكن النقدي"
    },
    "annualLeave": {
      "law": "نظام العمل السعودي، المادتان 109 و111",
      "daysPerYear": 21,
      "daysPerYearAfterFive": 30,
      "afterYears": 5,
      "daysPerMonth": 30
    },
    "finance": {
      "law": "تعليمات ساما لنسب الاستقطاع والتعثر (29/4/2013)",
      "maxDeductionEmployee": 0.33,
      "maxDeductionRetiree": 0.25,
      "typicalMaxMonths": 60
    },
    "vat": 0.15,
    "sickLeave": {
      "law": "نظام العمل السعودي المادة 117",
      "maxDays": 120,
      "tiers": [
        {
          "days": 30,
          "frac": 1
        },
        {
          "days": 60,
          "frac": 0.75
        },
        {
          "days": 30,
          "frac": 0
        }
      ],
      "daysPerMonth": 30
    },
    "maternity": {
      "law": "نظام العمل السعودي المادتان 151 و113 (بتعديل المرسوم الملكي م/44، نافذ 19 فبراير 2025)",
      "weeks": 12,
      "mandatoryPostWeeks": 6,
      "maxPreWeeks": 4,
      "unpaidExtensionMonths": 1,
      "sickChildFullPayMonths": 1,
      "marriageDays": 5,
      "deathFamilyDays": 5,
      "deathSiblingDays": 3,
      "paternityDays": 3,
      "paternityWithinDays": 7,
      "gosi": {
        "law": "نظام التأمينات الاجتماعية م41–42 (تعويض الأمومة)، مطبّق منذ 1 يوليو 2025",
        "from": "2025-07-01",
        "months": 3,
        "sickChildExtraMonths": 1,
        "rate": 1,
        "minContribMonths": 12,
        "withinMonths": 36,
        "wageCap": 45000
      }
    },
    "notice": {
      "law": "نظام العمل السعودي المادة 75 (معدلة 2025) والمادة 76",
      "monthlyWorkerDays": 30,
      "monthlyEmployerDays": 60,
      "notMonthlyDays": 30,
      "daysPerMonth": 30
    },
    "art77": {
      "law": "نظام العمل السعودي المادة 77",
      "daysPerYear": 15,
      "minMonths": 2,
      "daysPerMonth": 30
    },
    "overtime": {
      "law": "نظام العمل السعودي المادة 107 (معدلة 2025) والمادة 98، والدليل التوعوي لوزارة الموارد البشرية 2025",
      "premium": 0.5,
      "daysPerMonth": 30,
      "hoursPerDay": 8,
      "compLeaveHoursPerOtHour": 1.5,
      "compLeaveUseWithinDays": 60,
      "compLeaveMaxDaysPerYear": 30,
      "annualCapHours": 720
    },
    "ramadan": {
      "law": "نظام العمل السعودي المادة 98",
      "muslimHoursPerDay": 6,
      "muslimHoursPerWeek": 36
    },
    "pension": {
      "legacy": {
        "law": "نظام التأمينات الاجتماعية (م/33 لعام 1421هـ) ولائحته: المعاش = متوسط آخر 24 شهراً × الأشهر ÷ 480",
        "divisorMonths": 480,
        "maxPct": 1,
        "minPension": 1983.75,
        "retirementAgeHijri": 60,
        "minMonths": 120,
        "earlyMinMonths": 300,
        "avgMonths": 24,
        "daysToCountAsMonth": 13,
        "lumpSumPctFirst60": 0.1,
        "lumpSumPctAfter60": 0.12
      },
      "transitional": {
        "law": "المرسوم الملكي م/273 وقرار مجلس الوزراء 1022 (نافذ 3 يوليو 2024)",
        "effective": "2024-07-03",
        "affectedIfAgeBelow": 48.5,
        "affectedIfMonthsBelow": 240,
        "ageTable": [
          [
            0,
            29,
            780
          ],
          [
            29,
            30,
            776
          ],
          [
            30,
            31,
            772
          ],
          [
            31,
            32,
            768
          ],
          [
            32,
            33,
            764
          ],
          [
            33,
            34,
            760
          ],
          [
            34,
            35,
            756
          ],
          [
            35,
            36,
            752
          ],
          [
            36,
            37,
            748
          ],
          [
            37,
            38,
            744
          ],
          [
            38,
            39,
            740
          ],
          [
            39,
            40,
            736
          ],
          [
            40,
            41,
            732
          ],
          [
            41,
            42,
            728
          ],
          [
            42,
            43,
            724
          ],
          [
            43,
            44,
            720
          ],
          [
            44,
            45,
            716
          ],
          [
            45,
            46,
            712
          ],
          [
            46,
            47,
            708
          ],
          [
            47,
            48,
            704
          ],
          [
            48,
            48.5,
            700
          ]
        ],
        "earlyTable": [
          [
            0,
            180,
            360
          ],
          [
            180,
            192,
            348
          ],
          [
            192,
            204,
            336
          ],
          [
            204,
            216,
            324
          ],
          [
            216,
            228,
            312
          ],
          [
            228,
            240,
            300
          ]
        ]
      },
      "new": {
        "law": "نظام التأمينات الاجتماعية (م/273 لعام 1445هـ) المواد 16 و17 و25 و26",
        "effective": "2024-07-03",
        "retirementAge": 65,
        "minMonths": 180,
        "avgHighestMonths": 180,
        "accrualPerYear": 0.0225,
        "maxPct": 1,
        "earlyMinMonths": 360,
        "earlyMaxMonthsBefore": 120,
        "earlyReductionPerYear": 0.03,
        "earlyReferenceMonths": 480,
        "deferralIncreasePerYear": 0.03,
        "minPensionFull": 4000,
        "minPensionFullMonths": 480,
        "minPensionFloor": 2000,
        "minPensionFloorMonths": 180
      }
    },
    "saned": {
      "law": "نظام التأمينات الاجتماعية 1445 المواد 43–48، ونظام التأمين ضد التعطل (م/18 لعام 1435هـ)",
      "avgMonths": 24,
      "pctFirst3": 0.6,
      "pctAfter3": 0.5,
      "capFirst3": 9000,
      "capAfter3": 7500,
      "maxMonths": 12,
      "windowMonths": 24,
      "firstClaimMonths": 12,
      "firstClaimWithin": 36,
      "applyWithinDays": 90,
      "maxAge": 60
    },
    "expatFees": {
      "law": "قرارات مجلس الوزراء 353 و197 (المقابل المالي)، و325 (التجديد الربع سنوي)، وقرار تعديل رسوم التأشيرات 1438هـ؛ نظام العمل م40؛ ومبالغ المقابل (800 و700 شهرياً) ورسم رخصة العمل (25 لكل 3 أشهر) لكل فترة من دليل وزارة الموارد البشرية لتجزئة المقابل المالي في رخص العمل (24/11/2021)",
      "dependentMonthly": 400,
      "dependentSince": "2020-07-01",
      "levyHigh": 800,
      "levyLow": 700,
      "workPermitAnnual": 100,
      "iqamaAnnualBase": 500,
      "workerIqamaReported": 650,
      "periods": [
        3,
        6,
        9,
        12
      ],
      "smallEstablishment": {
        "maxWorkers": 9,
        "exemptOwnerOnly": 2,
        "exemptOwnerPlusSaudi": 4
      },
      "exitReentry": {
        "singleBase": 200,
        "singleBaseMonths": 2,
        "singleExtra": 100,
        "multipleBase": 500,
        "multipleBaseMonths": 3,
        "multipleExtra": 200,
        "outsideMultiplier": 2,
        "daysPerMonth": 30
      },
      "lateFines": [
        500,
        1000
      ],
      "finalExitUnusedFine": 1000
    },
    "homeFinance": {
      "law": "مبادئ التمويل المسؤول للأفراد (ساما) م13–م19 نافذة 12/8/2018؛ اللائحة التنفيذية لنظام التمويل العقاري وتعاميم ساما بنسب التمويل (آخرها 391000048362)؛ تعميم الرسوم الإدارية 361000091211؛ دليل ضريبة التصرفات العقارية",
      "lastReview": "2026-11-03",
      "incomeLowMax": 15000,
      "incomeHighMin": 25000,
      "salaryDeductionCapEmployee": 0.3333,
      "salaryDeductionCapRetiree": 0.25,
      "nonMortgageCap": 0.45,
      "totalCapLow": 0.55,
      "totalCapLowSubsidizedRegulatory": 0.65,
      "totalCapMid": 0.65,
      "totalCapHighDefault": 0.65,
      "totalCapHighBankMax": 0.7,
      "otherIncomeWeight": 0.5,
      "ltvBaseBank": 0.7,
      "ltvBaseFinanceCo": 0.85,
      "ltvFirstHomeCitizen": 0.9,
      "ltvRedfReduced": 0.95,
      "redfDpReductionMaxPrice": 800000,
      "redfDpReductionMaxAmount": 40000,
      "tenorMaxYearsDefault": 25,
      "tenorMaxYearsExtended": 30,
      "ageAtMaturityDefault": 70,
      "dpSupportHigh": 150000,
      "dpSupportLow": 100000,
      "dpSupportNetSalaryThreshold": 10000,
      "profitSubsidyMaxFinance": 500000,
      "profitSubsidyFullIncomeMax": 14000,
      "profitSubsidyYears": 20,
      "rettRate": 0.05,
      "rettFirstHomeStateBorneUpTo": 1000000,
      "adminFeePct": 0.01,
      "adminFeeCap": 5000,
      "vatRate": 0.15,
      "aprIndicativeLow": 5.5,
      "aprIndicativeHigh": 7.5,
      "aprIndicativeDefault": 6.5
    },
    "specialLeave": {
      "law": "نظام العمل: المادة 113 (معدلة بالمرسوم م/44 نافذ 19/2/2025) والمواد 114 و115 و116 و160",
      "marriage": 5,
      "deathClose": 5,
      "deathSibling": 3,
      "paternity": 3,
      "paternityWithinDays": 7,
      "hajjMin": 10,
      "hajjMax": 15,
      "hajjServiceYears": 2,
      "iddahMonths": 4,
      "iddahDays": 10,
      "iddahNonMuslimDays": 15,
      "examNoticeDays": 15,
      "unpaidSuspendAfterDays": 20
    },
    "workHours": {
      "law": "نظام العمل السعودي المواد 98 و101 و102 و104 و107",
      "hoursPerDay": 8,
      "hoursPerWeek": 48,
      "ramadanMuslimPerDay": 6,
      "ramadanMuslimPerWeek": 36,
      "maxConsecutiveHours": 5,
      "minBreakMinutes": 30,
      "maxPresenceHours": 12,
      "overtimeAnnualCapHours": 720,
      "weeklyRestHours": 24
    },
    "domestic": {
      "law": "لائحة العمالة المنزلية ومن في حكمها — قرار وزير الموارد البشرية 40676 وتاريخ 17/3/1445هـ (أم القرى 6/10/2023، نافذة بعد سنة)",
      "monthDays": 30,
      "probationDaysMax": 90,
      "maxDailyWorkHours": 10,
      "dailyRestHours": 8,
      "weeklyRestHours": 24,
      "annualLeaveDays": 30,
      "annualLeaveAfterYears": 2,
      "sickFullPayDays": 15,
      "sickHalfPayDays": 15,
      "eosMonthsPerBlock": 1,
      "eosBlockYears": 4,
      "compMonths": 2,
      "settlementDaysEmployerEnds": 7,
      "settlementDaysWorkerEnds": 14,
      "deductionCapPct": 25,
      "claimTimeLimitMonths": 12,
      "contractEndsAtAge": 60
    },
    "socialSecurity": {
      "law": "نظام الضمان الاجتماعي (المرسوم الملكي م/32 وتاريخ 4/4/1442هـ) ولائحته التنفيذية، والتوجيه الملكي برفع المبالغ (أكتوبر 2023)",
      "basicHead": 1320,
      "perDependent": 660,
      "currentSince": "2023-11-01",
      "previousHead": 1100,
      "previousDependent": 550,
      "familyMax": 5000,
      "earnedRate": 0.5,
      "unearnedRate": 1,
      "paymentDay": 1,
      "maxMonthsAbroad": 3,
      "independentMinAge": 18,
      "maxCarsIndependent": 1,
      "maxCarsFamily": 3,
      "maxDomesticWorkers": 2
    },
    "civilPension": {
      "law": "نظام التقاعد المدني (م/41 لعام 1393هـ) المواد 13 و15 و16 و18 و19 و23 و23 مكرر (المرسوم م/118 لعام 1443هـ)، وقرار مجلس الوزراء 1022 (1445هـ)",
      "contribEmployee": 0.09,
      "contribGovernment": 0.09,
      "divisorMonths": 480,
      "maxMonths": 480,
      "mandatoryAgeHijri": 60,
      "maxExtensionAgeHijri": 65,
      "anyExitMinMonths": 300,
      "earlyApprovalMinMonths": 240,
      "abolitionMinMonths": 180,
      "deferredMinMonths": 120,
      "notionalMinMonths": 60,
      "notionalMaxTotalMonths": 120,
      "notionalRateInferred": 0.18,
      "gratuityRate": 0.14,
      "gratuityRateResign": 0.1,
      "minPensionUnverified": 1983.75
    },
    "militaryPension": {
      "law": "نظام التقاعد العسكري (م/24 لعام 1395هـ) المادة 7 المعدلة",
      "divisorMonths": 420,
      "maxMonthsInferred": 420,
      "minActualMonths": 216,
      "minCombinedMonths": 240,
      "minMilitaryWithinCombined": 96,
      "pensionAtAge": 55
    },
    "electricity": {
      "law": "إعلان الشركة السعودية للطاقة بتعديل تعرفة الخدمة الكهربائية (25 أكتوبر 2026)، نافذ من 1 يناير 2027؛ والتعرفة السابقة نافذة منذ يناير 2018؛ والرسوم الثابتة لكل قطاع بحسب سعة القاطع، وتعرفة الجمعيات الخيرية، من جدول «تعريفة الخدمة الكهربائية المعدلة» في موقع الشركة (اطُّلع عليه في 18 نوفمبر 2026)",
      "effective": "2027-01-01",
      "vat": 0.15,
      "tierKwh": 6000,
      "daysPerMonth": 30,
      "sectors": {
        "residential": {
          "old": [
            0.18,
            0.3
          ],
          "new": [
            0.21,
            0.33
          ]
        },
        "commercial": {
          "new": [
            0.25,
            0.35
          ]
        },
        "agricultural": {
          "new": [
            0.19,
            0.23
          ]
        },
        "charity": {
          "new": [
            0.17,
            0.21
          ]
        },
        "industrial": {
          "new": [
            0.23,
            0.23
          ]
        },
        "government": {
          "new": [
            0.35,
            0.35
          ]
        }
      },
      "residentialFixed": [
        [
          20,
          100,
          70
        ],
        [
          100,
          200,
          80
        ],
        [
          200,
          300,
          90
        ],
        [
          300,
          100000,
          100
        ]
      ],
      "sectorFixed": {
        "commercial": [
          350,
          500,
          700,
          900
        ],
        "industrial": [
          350,
          500,
          700,
          900
        ],
        "government": [
          350,
          500,
          700,
          900
        ],
        "agricultural": [
          140,
          160,
          180,
          200
        ],
        "charity": [
          140,
          160,
          180,
          200
        ]
      },
      "supportMonthly": 500
    },
    "waterBill": {
      "law": "تعرفة شركة المياه الوطنية المعدلة (إعلان 25/10/2026، نفاذ 1/1/2027)؛ والتعرفة السابقة بقرار مجلس الوزراء 95 في 17/3/1437هـ",
      "effective": "2027-01-01",
      "vat": 0.15,
      "sewerShare": 0.5,
      "new": {
        "residential": {
          "tiers": [
            [
              0,
              1
            ],
            [
              15,
              2
            ],
            [
              30,
              4
            ],
            [
              45,
              6
            ]
          ],
          "fixed": [
            [
              20,
              20
            ],
            [
              40,
              40
            ],
            [
              65,
              60
            ],
            [
              100,
              80
            ],
            [
              100000,
              100
            ]
          ],
          "extraUnit": 20
        },
        "commercial": {
          "tiers": [
            [
              0,
              8
            ]
          ],
          "fixed": [
            [
              20,
              40
            ],
            [
              40,
              60
            ],
            [
              65,
              80
            ],
            [
              100,
              100
            ],
            [
              100000,
              150
            ]
          ]
        },
        "government": {
          "tiers": [
            [
              0,
              10
            ]
          ],
          "fixedFlat": 1000
        }
      },
      "current": {
        "residential": {
          "tiers": [
            [
              0,
              0.1
            ],
            [
              15,
              1
            ],
            [
              30,
              3
            ],
            [
              45,
              4
            ],
            [
              60,
              6
            ]
          ]
        }
      },
      "supportMonthly": 500
    },
    "nitaqat": {
      "law": "القرار الوزاري 61706 في 3/4/1442هـ (نافذ 18/4/2021)، والتوجيه الملكي في 14/5/1448هـ (25/10/2026) برفع حد الاحتساب الكامل إلى 5,000 ثم 6,000 ريال",
      "wageBasis": "الأجر المسجل في التأمينات الاجتماعية (الخاضع للاشتراك)",
      "phases": [
        {
          "from": "2021-04-18",
          "full": 4000,
          "half": 3000,
          "halfOfficial": true
        },
        {
          "from": "2027-04-25",
          "full": 5000,
          "half": 4000,
          "halfOfficial": false
        },
        {
          "from": "2028-04-25",
          "full": 6000,
          "half": 5000,
          "halfOfficial": false
        }
      ],
      "special": {
        "partTime": {
          "weight": 0.5,
          "minWage": 3000,
          "maxEntities": 2
        },
        "flexible": {
          "weight": 0.3333333333333333,
          "hours": 168,
          "minHourly": 25
        },
        "student": {
          "weight": 0.5,
          "minWage": 3000,
          "capShare": 0.1,
          "capShareRestaurants": 0.4
        },
        "disabled": {
          "weight": 4,
          "minWage": 4000,
          "capShare": 0.1
        },
        "released": {
          "weight": 2,
          "years": 2,
          "minWage": 4000,
          "capShare": 0.1
        },
        "totalCapShare": 0.15
      },
      "hrdfSupport": {
        "share": 0.5,
        "capMonthly": 3000,
        "minWageNow": 4000,
        "maxWage": 15000,
        "maxMonths": 24
      }
    },
    "civilScale": {
      "law": "نظام الخدمة المدنية (م/49، 10/7/1397هـ): م17 المعدلة بالمرسوم م/139 (19/10/1441هـ) وم18؛ السلم الملحق (م/18، 22/5/1397هـ) بعد زيادة 15% (أ/227، 1426هـ) وضم بدل الغلاء 15% (أ/23، 20/3/1432هـ) والحد الأدنى 3,000 (أ/62، 13/4/1432هـ)؛ لائحة الحقوق والمزايا المالية (أ/28، 20/3/1432هـ) م36 وم44",
      "note": "أرقام الجدول من مصادر ثانوية متطابقة وفحص حسابي (السلم المتداول منذ 1432هـ)؛ القواعد (العلاوة وبدل النقل) من نصوص رسمية",
      "incrementMonth": 1,
      "incrementDay": 1,
      "retirementRate": 0.09,
      "rank15CarAllowance": 2000,
      "rank15CarMaxMonths": 6,
      "ranks": {
        "1": {
          "steps": [
            3000,
            3135,
            3270,
            3405,
            3540,
            3675,
            3810,
            3945,
            4080,
            4215,
            4350,
            4485,
            4620,
            4755,
            4890
          ],
          "increment": 135,
          "maxStep": 15,
          "transport": 500
        },
        "2": {
          "steps": [
            3430,
            3595,
            3760,
            3925,
            4090,
            4255,
            4420,
            4585,
            4750,
            4915,
            5080,
            5245,
            5410,
            5575,
            5740
          ],
          "increment": 165,
          "maxStep": 15,
          "transport": 500
        },
        "3": {
          "steps": [
            3945,
            4135,
            4325,
            4515,
            4705,
            4895,
            5085,
            5275,
            5465,
            5655,
            5845,
            6035,
            6225,
            6415,
            6605
          ],
          "increment": 190,
          "maxStep": 15,
          "transport": 500
        },
        "4": {
          "steps": [
            4530,
            4760,
            4990,
            5220,
            5450,
            5680,
            5910,
            6140,
            6370,
            6600,
            6830,
            7060,
            7290,
            7520,
            7750
          ],
          "increment": 230,
          "maxStep": 15,
          "transport": 500
        },
        "5": {
          "steps": [
            5240,
            5505,
            5770,
            6035,
            6300,
            6565,
            6830,
            7095,
            7360,
            7625,
            7890,
            8155,
            8420,
            8685,
            8950
          ],
          "increment": 265,
          "maxStep": 15,
          "transport": 500
        },
        "6": {
          "steps": [
            6065,
            6370,
            6675,
            6980,
            7285,
            7590,
            7895,
            8200,
            8505,
            8810,
            9115,
            9420,
            9725,
            10030,
            10335
          ],
          "increment": 305,
          "maxStep": 15,
          "transport": 700
        },
        "7": {
          "steps": [
            7010,
            7375,
            7740,
            8105,
            8470,
            8835,
            9200,
            9565,
            9930,
            10295,
            10660,
            11025,
            11390,
            11755,
            12120
          ],
          "increment": 365,
          "maxStep": 15,
          "transport": 700
        },
        "8": {
          "steps": [
            8010,
            8425,
            8840,
            9255,
            9670,
            10085,
            10500,
            10915,
            11330,
            11745,
            12160,
            12575,
            12990,
            13405,
            13820
          ],
          "increment": 415,
          "maxStep": 15,
          "transport": 700
        },
        "9": {
          "steps": [
            9275,
            9745,
            10215,
            10685,
            11155,
            11625,
            12095,
            12565,
            13035,
            13505,
            13975,
            14445,
            14915,
            15385,
            15855
          ],
          "increment": 470,
          "maxStep": 15,
          "transport": 700
        },
        "10": {
          "steps": [
            10275,
            10785,
            11295,
            11805,
            12315,
            12825,
            13335,
            13845,
            14355,
            14865,
            15375,
            15885,
            16395,
            16905,
            17415
          ],
          "increment": 510,
          "maxStep": 15,
          "transport": 700
        },
        "11": {
          "steps": [
            11815,
            12345,
            12875,
            13405,
            13935,
            14465,
            14995,
            15525,
            16055,
            16585,
            17115,
            17645,
            18175,
            18705
          ],
          "increment": 530,
          "maxStep": 14,
          "transport": 900
        },
        "12": {
          "steps": [
            13435,
            14005,
            14575,
            15145,
            15715,
            16285,
            16855,
            17425,
            17995,
            18565,
            19135,
            19705,
            20275
          ],
          "increment": 570,
          "maxStep": 13,
          "transport": 900
        },
        "13": {
          "steps": [
            15180,
            15785,
            16390,
            16995,
            17600,
            18205,
            18810,
            19415,
            20020,
            20625,
            21230,
            21835
          ],
          "increment": 605,
          "maxStep": 12,
          "transport": 900
        },
        "14": {
          "steps": [
            17015,
            17715,
            18415,
            19115,
            19815,
            20515,
            21215,
            21915,
            22615,
            23315,
            24015
          ],
          "increment": 700,
          "maxStep": 11,
          "transport": 1200
        },
        "15": {
          "steps": [
            20855,
            21720,
            22585,
            23450,
            24315,
            25180,
            26045,
            26910,
            27775,
            28640
          ],
          "increment": 865,
          "maxStep": 10,
          "transport": -1
        }
      }
    },
    "teacherScale": {
      "law": "لائحة الوظائف التعليمية وسلم رواتب شاغلي الوظائف التعليمية (موافقة مجلس الوزراء 1440هـ؛ نفاذ 10/11/1441هـ)؛ تعديلات 12/2019 واللائحة المعدلة 2024",
      "note": "أرقام البيان الصحفي لوزارة التعليم كما نقلتها الصحف (نافذ منذ 1/7/2020)؛ بدل النقل غير متحقق (700 متداول للمعلم الممارس)",
      "effective": "2020-07-01",
      "incrementMonth": 1,
      "incrementDay": 1,
      "transportDefault": 700,
      "ranks": {
        "assistant": {
          "levels": {
            "1": {
              "steps": [
                5200,
                5500,
                5800,
                6100,
                6400,
                6700
              ],
              "increment": 300
            },
            "2": {
              "steps": [
                7000,
                7320,
                7640,
                7960,
                8280,
                8600
              ],
              "increment": 320
            },
            "3": {
              "steps": [
                8920,
                9260,
                9600,
                9940,
                10280,
                10620
              ],
              "increment": 340
            },
            "4": {
              "steps": [
                10960,
                11320,
                11680,
                12040,
                12400,
                12760
              ],
              "increment": 360
            },
            "5": {
              "steps": [
                13120,
                13500,
                13880,
                14260,
                14640,
                15020
              ],
              "increment": 380
            },
            "6": {
              "steps": [
                15400,
                15800,
                16200,
                16600,
                17000,
                17400
              ],
              "increment": 400
            }
          }
        },
        "practicing": {
          "levels": {
            "1": {
              "steps": [
                7570,
                8070,
                8570,
                9070,
                9570,
                10070
              ],
              "increment": 500
            },
            "2": {
              "steps": [
                10570,
                11090,
                11610,
                12130,
                12650,
                13170
              ],
              "increment": 520
            },
            "3": {
              "steps": [
                13690,
                14230,
                14770,
                15310,
                15850,
                16390
              ],
              "increment": 540
            },
            "4": {
              "steps": [
                16930,
                17470,
                18010,
                18550,
                19090,
                19630
              ],
              "increment": 540
            },
            "5": {
              "steps": [
                20170,
                20710,
                21250
              ],
              "increment": 540
            }
          }
        },
        "advanced": {
          "levels": {
            "1": {
              "steps": [
                9950,
                10490,
                11030,
                11570,
                12110,
                12650
              ],
              "increment": 540
            },
            "2": {
              "steps": [
                13190,
                13750,
                14310,
                14870,
                15430,
                15990
              ],
              "increment": 560
            },
            "3": {
              "steps": [
                16550,
                17130,
                17710,
                18290,
                18870,
                19450
              ],
              "increment": 580
            },
            "4": {
              "steps": [
                20030,
                20610,
                21190,
                21770
              ],
              "increment": 580
            }
          }
        },
        "expert": {
          "levels": {
            "1": {
              "steps": [
                12650,
                13250,
                13850,
                14450,
                15050,
                15650
              ],
              "increment": 600
            },
            "2": {
              "steps": [
                16250,
                16870,
                17490,
                18110,
                18730,
                19350
              ],
              "increment": 620
            },
            "3": {
              "steps": [
                19970,
                20610,
                21250,
                21890,
                22530,
                23170
              ],
              "increment": 640
            }
          }
        }
      }
    },
    "lumpSum": {
      "law": "نظام التأمينات الاجتماعية (م/33 لعام 1421هـ) المادة 41 ولائحته، والنظام الجديد (م/273) المادتان 25 و27",
      "legacy": {
        "tierMonths": 60,
        "pctUpTo60": 0.1,
        "pctAbove60": 0.12,
        "pre1422UpTo60": 0.06,
        "pre1422Above60": 0.07,
        "pensionMinMonths": 120,
        "buyMaxMonths": 60,
        "buyRate": 0.18,
        "divisorMonths": 480,
        "payAgeHijri": 60
      },
      "new": {
        "effective": "2024-07-03",
        "payAge": 65,
        "pensionMinMonths": 180,
        "installmentsFromMonths": 60,
        "rates": [
          [
            "2024-07-03",
            0.18
          ],
          [
            "2025-07-01",
            0.19
          ],
          [
            "2026-07-01",
            0.2
          ],
          [
            "2027-07-01",
            0.21
          ],
          [
            "2028-07-01",
            0.22
          ]
        ]
      }
    },
    "workInjury": {
      "law": "نظام التأمينات الاجتماعية (م/273) المواد 28–40، ونظام 1421 معدلاً بالبند سادساً من المرسوم",
      "wageCap": 45000,
      "dailyPct": 1,
      "dailyPctGosiTreatment": 0.75,
      "daysPerMonth": 30,
      "totalMinLegacy": 1983.75,
      "totalMinNew": 2000,
      "attendancePct": 0.5,
      "attendanceCapLegacy": 3500,
      "partialPensionMin": 0.5,
      "partialLumpMonths": 60,
      "reduceAboveAge": 45,
      "partialLumpMinMonths": 36,
      "nonSaudiTotalMonths": 84,
      "nonSaudiPartialMonths": 60,
      "nonSaudiDeathMonths": 84,
      "survivorLegacy": [
        0.5,
        0.75,
        1
      ],
      "survivorNew": [
        0.5,
        0.75
      ],
      "deathGrantMonthsLegacy": 3,
      "deathGrantCapLegacy": 10000
    },
    "residencyFines": {
      "law": "نظام الإقامة ولائحته، وبيان المديرية العامة للجوازات (واس 17/2/2020)، وبيانات الداخلية 2026",
      "lastReview": "2026-11-03",
      "iqamaLate": [
        500,
        1000
      ],
      "renewBeforeDays": 3,
      "finalExitUnused": 1000,
      "finalExitValidityDays": 60,
      "firstIqamaDays": 90,
      "firstIqamaLateFine": 500,
      "visitorFineMax": 50000,
      "visitorJailMonthsMax": 6,
      "exitReentryBanYears": 3,
      "exitReentryBanLifted": "2024-01-16"
    },
    "govLeave": {
      "law": "اللائحة التنفيذية للموارد البشرية في الخدمة المدنية (القرار الوزاري 1550، 9/6/1440هـ) م1 وم130–م136؛ قرار مجلس الوزراء 350 (3/7/1439هـ)",
      "lastReview": "2026-11-03",
      "daysPerYear": 36,
      "newCap": 72,
      "totalCap": 180,
      "legacyCutoff": "2018-03-20",
      "divisor": 30,
      "useWithinYears": 3,
      "maxTakenPerYear": 108,
      "maxTakenSenior": 144
    },
    "govContractor": {
      "law": "نموذج عقد توظيف غير السعوديين على وظيفة بدوام كامل (أطر العمل التنظيمية للائحة الموارد البشرية 1440هـ) م8–م11 وم18–م19",
      "lastReview": "2026-11-03",
      "monthsPerYear": 0.5,
      "minYears": 3,
      "cap": 50000,
      "abolishedMonths": 2,
      "leaveDaysPerYear": 36,
      "ticketPersons": 4
    },
    "holidays": {
      "law": "نظام العمل م107 وم112، واللائحة التنفيذية م24 وتعديل 2022 (يوم التأسيس)",
      "lastReview": "2026-11-03",
      "items": [
        {
          "id": "foundingDay",
          "ar": "يوم التأسيس",
          "en": "Founding Day",
          "days": 1,
          "d2026": [],
          "d2027": [
            "2027-02-22"
          ],
          "hijri": 0,
          "official2026": 0,
          "official2027": 1
        },
        {
          "id": "eidAlFitr",
          "ar": "عيد الفطر",
          "en": "Eid al-Fitr",
          "days": 4,
          "d2026": [],
          "d2027": [
            "2027-03-09",
            "2027-03-10",
            "2027-03-11",
            "2027-03-12"
          ],
          "hijri": 1,
          "official2026": 0,
          "official2027": 0
        },
        {
          "id": "eidAlAdha",
          "ar": "عيد الأضحى",
          "en": "Eid al-Adha (from Arafat Day)",
          "days": 4,
          "d2026": [],
          "d2027": [
            "2027-05-15",
            "2027-05-16",
            "2027-05-17",
            "2027-05-18"
          ],
          "alt2027": [
            "2027-05-16",
            "2027-05-17",
            "2027-05-18",
            "2027-05-19"
          ],
          "hijri": 1,
          "official2026": 0,
          "official2027": 0
        },
        {
          "id": "nationalDay",
          "ar": "اليوم الوطني",
          "en": "National Day",
          "days": 1,
          "d2026": [],
          "d2027": [
            "2027-09-23"
          ],
          "hijri": 0,
          "official2026": 0,
          "official2027": 1
        }
      ],
      "workPay": {
        "multiplier": 1.5,
        "substituteDay": 0,
        "wageBasis": 3,
        "premiumOnBasic": 0.5,
        "hourlyDivisor": 240,
        "compLeaveInsteadWithConsent": 1,
        "compLeaveHoursPerHour": 1.5,
        "weekendOverlapCompDay": 1,
        "nationalOrFoundingDayInsideEidComp": 0
      }
    },
    "hafiz": {
      "law": "تنظيم إعانة البحث عن عمل بقرار مجلس الوزراء 575 (22/9/1442هـ، نافذ 12/8/2021) ولائحته التنفيذية، وصفحة البرنامج لدى صندوق تنمية الموارد البشرية",
      "lastReview": "2026-11-03",
      "tiers": [
        {
          "months": 4,
          "amount": 2000
        },
        {
          "months": 4,
          "amount": 1500
        },
        {
          "months": 4,
          "amount": 1000
        },
        {
          "months": 3,
          "amount": 750
        }
      ],
      "minAge": 20,
      "maxAge": 40,
      "minPayment": 100,
      "familyCapBase": 3600,
      "familyCapPerMember": 1200,
      "familyCapMin": 6000,
      "familyCapMax": 22800,
      "graduateWindowMonths": 24,
      "waitAfterJobMonths": 24
    },
    "payDates": {
      "law": "رواتب الدولة: توجيه ملكي (واس 5/1/2018) بالصرف يوم 27 ميلادي، والمالية: الجمعة تُقدَّم إلى الخميس والسبت تُؤخَّر إلى الأحد؛ حساب المواطن يوم 10 بالقاعدة نفسها؛ معاشات التقاعد وساند يوم 1 منذ 1/5/2024 والجمعة والسبت إلى الخميس قبله (تعميم ساما 2018) والعطلة الرسمية إلى آخر يوم عمل قبلها؛ الضمان المطور يوم 1 وقُدّم من الجمعة والسبت إلى الخميس في 2026؛ حافز يوم 5 (هدف)؛ التأهيل الشامل يوم 26 وعطلة نهاية الأسبوع إلى يوم العمل التالي؛ الدعم السكني يوم 24 وأُودع الأحد حين وافق الجمعة أو السبت في 2026؛ مكافآت الطلاب الجامعيين يوم 27 عرفاً في الجامعات الكبرى (الملك سعود وحائل) والإزاحة استنتاج من قاعدة الرواتب",
      "lastReview": "2026-11-03",
      "weekend": [
        5,
        6
      ],
      "items": {
        "salary": {
          "day": 27,
          "shift": {
            "5": -1,
            "6": 1
          },
          "status": "fixed",
          "exceptions": {
            "2025-03": "2025-03-25",
            "2026-05": "2026-05-24"
          }
        },
        "citizen": {
          "day": 10,
          "shift": {
            "5": -1,
            "6": 1
          },
          "status": "fixed",
          "exceptions": {},
          "eidPrecedent": "2024-04-03"
        },
        "social": {
          "day": 1,
          "shift": {
            "5": -1,
            "6": -2
          },
          "status": "fixed",
          "results": [
            25,
            27
          ],
          "exceptions": {}
        },
        "pension": {
          "day": 1,
          "shift": {
            "5": -1,
            "6": -2
          },
          "holidayShift": -1,
          "status": "fixed",
          "since": "2024-05-01",
          "exceptions": {}
        },
        "saned": {
          "day": 1,
          "shift": {
            "5": -1,
            "6": -2
          },
          "holidayShift": -1,
          "status": "fixed",
          "exceptions": {}
        },
        "hafiz": {
          "day": 5,
          "shift": null,
          "status": "announced",
          "results": [
            2,
            4
          ],
          "exceptions": {}
        },
        "disability": {
          "day": 26,
          "shift": {
            "5": 2,
            "6": 1
          },
          "status": "fixed",
          "exceptions": {}
        },
        "sakani": {
          "day": 24,
          "shift": {
            "5": 2,
            "6": 1
          },
          "status": "practice",
          "exceptions": {}
        },
        "stipend": {
          "day": 27,
          "shift": {
            "5": -1,
            "6": 1
          },
          "status": "practice",
          "exceptions": {}
        }
      }
    },
    "transferFees": {
      "law": "نظام العمل م40/3 (يتحمل صاحب العمل المستقبِل رسوم النقل)؛ لائحة العمالة المنزلية م15/1؛ القرار الوزاري 51848 (التنقل الوظيفي، نافذ 14/3/2021)؛ دليل تجزئة المقابل المالي (11/2021)؛ إعلان الوزارة 7/9/2022 (المتأخرات على صاحب العمل السابق)",
      "lastReview": "2026-11-03",
      "fees": [
        2000,
        4000,
        6000
      ],
      "feesNote": "الجدول من الصحافة عن الوزارة والجوازات (2015–2024)؛ صفحات خدمة الوزارة تكتب «مجانية»",
      "domesticMaxTransfers": 4,
      "domesticOperatingFee": 100,
      "domesticExtraLevy": 9600,
      "domesticFreeCitizen": 4,
      "domesticFreeResident": 2,
      "domesticCaps2023": {
        "ET": 10023,
        "BI": 10457,
        "SL": 10488,
        "UG": 12761,
        "KE": 14135,
        "BD": 16188,
        "LK": 18336,
        "PH": 19270,
        "ID": 21535
      },
      "noConsentMonths": 12,
      "noticeDaysDefault": 90,
      "arrearsToOldSince": "2022-06-09"
    },
    "recruitCost": {
      "law": "قرارات وزارة الموارد البشرية بسقوف تكلفة الاستقدام (14/9/2022 إلى 20/10/2024)؛ قرار مجلس الوزراء 336 (المقابل المالي على العمالة المنزلية الزائدة)؛ الوثيقة النموذجية لتأمين عقد العمالة المنزلية",
      "lastReview": "2026-11-03",
      "vatRate": 0.15,
      "caps": [
        {
          "nat": "PH",
          "max": 14700,
          "vatIncluded": 0,
          "since": "2024-01-15"
        },
        {
          "nat": "LK",
          "max": 13800,
          "vatIncluded": 0,
          "since": "2024-01-15"
        },
        {
          "nat": "BD",
          "max": 11750,
          "vatIncluded": 0,
          "since": "2024-01-15"
        },
        {
          "nat": "TH",
          "max": 10000,
          "vatIncluded": 0,
          "since": "2022-09-14"
        },
        {
          "nat": "KE",
          "max": 9000,
          "vatIncluded": 0,
          "since": "2024-01-15"
        },
        {
          "nat": "UG",
          "max": 8300,
          "vatIncluded": 0,
          "since": "2024-01-15"
        },
        {
          "nat": "SL",
          "max": 7500,
          "vatIncluded": 0,
          "since": "2023-04-03"
        },
        {
          "nat": "BI",
          "max": 7500,
          "vatIncluded": 0,
          "since": "2023-03-01"
        },
        {
          "nat": "ET",
          "max": 5900,
          "vatIncluded": 0,
          "since": "2024-01-15",
          "secondary": 1
        },
        {
          "nat": "TZ",
          "max": 5700,
          "vatIncluded": 1,
          "since": "2024-10-20"
        }
      ],
      "avgJul2026": {
        "PH": 14316,
        "LK": 13914,
        "BD": 7093,
        "KE": 5670,
        "TZ": 5323,
        "BI": 5102,
        "ET": 3972
      },
      "arrivalDaysJul2026": {
        "PH": 50,
        "LK": 47,
        "BD": 56,
        "KE": 49,
        "TZ": 53,
        "BI": 57,
        "ET": 49
      },
      "visaFee": 2000,
      "musanedServiceFee": 150,
      "iqamaIssueFee": 600,
      "levy": {
        "perYear": 9600,
        "citizenFree": 4,
        "residentFree": 2
      },
      "contractMonths": 24,
      "guaranteeDays": 90,
      "recruitMaxDays": 90,
      "extensionDays": 30,
      "latePenaltyPct": 20,
      "cancelInExtensionPct": 15,
      "insuranceReplacementCap": 20000,
      "insuranceOverallLimit": 25000,
      "minWage": {
        "PH": 1500,
        "TH": 1875
      }
    },
    "allowance2027": {
      "amount": 500,
      "from": "2027-01-01",
      "announced": "2026-10-25",
      "addedToBasic": false,
      "note": "أمر ملكي 25/10/2026: بدل شهري 500 ريال للموظفين المدنيين والعسكريين على سلالم الخدمة المدنية وبنود التشغيل وللمتقاعدين، ولا يضاف إلى الأساسي (اليوم 25/10/2026)",
      "categories": {
        "civil": 1,
        "military": 1,
        "operating": 1,
        "retiree": 1,
        "survivors": 1,
        "socialSecurity": 1,
        "saned": 0,
        "private": 0,
        "other": 0
      },
      "retireesFrom": "2027-01-01",
      "socialSecurityFrom": null
    },
    "healthScale": {
      "law": "لائحة الوظائف الصحية (قرار مجلس الخدمة المدنية 1/241، 28/3/1412هـ) وتعديلاتها؛ السلم الحالي بالأمر الملكي 4097/م ب (25/6/1432هـ)؛ البدلات بقرار مجلس الوزراء 178 (1/6/1430هـ) والمرسوم م/30 (2/6/1430هـ)",
      "lastReview": "2026-11-03",
      "incrementMonth": 1,
      "retirementRate": 0.09,
      "fullTimeBasis": "levelFirstStep",
      "capPct": 0.9,
      "infection": 750,
      "danger": 600,
      "supervision": [
        3000,
        5000
      ],
      "transportOptions": [
        500,
        700,
        900,
        1200
      ],
      "transportDefault": 700,
      "order": [
        "consultantPhysician",
        "deputyPhysician",
        "residentPhysician",
        "consultantPharmacist",
        "seniorPharmacist",
        "pharmacist",
        "consultantSpecialist",
        "seniorSpecialist",
        "specialist",
        "technician",
        "healthAssistant"
      ],
      "cats": {
        "consultantPhysician": {
          "nameAr": "طبيب استشاري",
          "nameEn": "Consultant physician",
          "fullTime": [
            0.7,
            0.65,
            0.6,
            0.55,
            0.5,
            0.45,
            0.4
          ],
          "levels": {
            "1": {
              "steps": [
                14950,
                15640,
                16330,
                17020
              ],
              "increment": 690
            },
            "2": {
              "steps": [
                17710,
                18475,
                19240,
                20005
              ],
              "increment": 765
            },
            "3": {
              "steps": [
                20770,
                21600,
                22430,
                23260
              ],
              "increment": 830
            },
            "4": {
              "steps": [
                24090,
                24990,
                25890,
                26790
              ],
              "increment": 900
            },
            "5": {
              "steps": [
                27690,
                28660,
                29630,
                30600
              ],
              "increment": 970
            },
            "6": {
              "steps": [
                31570,
                32605,
                33640,
                34675
              ],
              "increment": 1035
            },
            "7": {
              "steps": [
                35710,
                36820,
                37930,
                39040
              ],
              "increment": 1110
            }
          }
        },
        "deputyPhysician": {
          "nameAr": "طبيب نائب",
          "nameEn": "Deputy physician (registrar)",
          "fullTime": [
            0.7,
            0.65,
            0.6,
            0.55,
            0.5,
            0.45,
            0.4
          ],
          "levels": {
            "1": {
              "steps": [
                11190,
                11745,
                12300,
                12855
              ],
              "increment": 555
            },
            "2": {
              "steps": [
                13410,
                14030,
                14650,
                15270
              ],
              "increment": 620
            },
            "3": {
              "steps": [
                15890,
                16570,
                17250,
                17930
              ],
              "increment": 680
            },
            "4": {
              "steps": [
                18610,
                19355,
                20100,
                20845
              ],
              "increment": 745
            },
            "5": {
              "steps": [
                21590,
                22390,
                23190,
                23990
              ],
              "increment": 800
            },
            "6": {
              "steps": [
                24790,
                25655,
                26520,
                27385
              ],
              "increment": 865
            },
            "7": {
              "steps": [
                28250,
                29180,
                30110,
                31040
              ],
              "increment": 930
            }
          }
        },
        "residentPhysician": {
          "nameAr": "طبيب مقيم",
          "nameEn": "Resident physician",
          "fullTime": [
            0.7,
            0.65,
            0.6,
            0.55,
            0.5,
            0.45,
            0.4
          ],
          "levels": {
            "1": {
              "steps": [
                9200,
                9695,
                10190,
                10685
              ],
              "increment": 495
            },
            "2": {
              "steps": [
                11180,
                11735,
                12290,
                12845
              ],
              "increment": 555
            },
            "3": {
              "steps": [
                13400,
                14020,
                14640,
                15260
              ],
              "increment": 620
            },
            "4": {
              "steps": [
                15880,
                16560,
                17240,
                17920
              ],
              "increment": 680
            },
            "5": {
              "steps": [
                18600,
                19345,
                20090,
                20835
              ],
              "increment": 745
            },
            "6": {
              "steps": [
                21580,
                22380,
                23180,
                23980
              ],
              "increment": 800
            },
            "7": {
              "steps": [
                24780,
                25645,
                26510,
                27375
              ],
              "increment": 865
            }
          }
        },
        "consultantPharmacist": {
          "nameAr": "صيدلي استشاري",
          "nameEn": "Consultant pharmacist",
          "fullTime": [
            0.45,
            0.4,
            0.35,
            0.3,
            0.25,
            0.2,
            0.2
          ],
          "levels": {
            "1": {
              "steps": [
                11075,
                11580,
                12085,
                12590
              ],
              "increment": 505
            },
            "2": {
              "steps": [
                13095,
                13655,
                14215,
                14775
              ],
              "increment": 560
            },
            "3": {
              "steps": [
                15335,
                15955,
                16575,
                17195
              ],
              "increment": 620
            },
            "4": {
              "steps": [
                17815,
                18490,
                19165,
                19840
              ],
              "increment": 675
            },
            "5": {
              "steps": [
                20515,
                21250,
                21985,
                22720
              ],
              "increment": 735
            },
            "6": {
              "steps": [
                23455,
                24245,
                25035,
                25825
              ],
              "increment": 790
            },
            "7": {
              "steps": [
                26615,
                27470,
                28325,
                29180
              ],
              "increment": 855
            }
          }
        },
        "seniorPharmacist": {
          "nameAr": "صيدلي أول",
          "nameEn": "Senior pharmacist",
          "fullTime": [
            0.45,
            0.4,
            0.35,
            0.3,
            0.25,
            0.2,
            0.2
          ],
          "levels": {
            "1": {
              "steps": [
                9180,
                9655,
                10130,
                10605
              ],
              "increment": 475
            },
            "2": {
              "steps": [
                11080,
                11585,
                12090,
                12595
              ],
              "increment": 505
            },
            "3": {
              "steps": [
                13100,
                13660,
                14220,
                14780
              ],
              "increment": 560
            },
            "4": {
              "steps": [
                15340,
                15960,
                16580,
                17200
              ],
              "increment": 620
            },
            "5": {
              "steps": [
                17820,
                18495,
                19170,
                19845
              ],
              "increment": 675
            },
            "6": {
              "steps": [
                20520,
                21255,
                21990,
                22725
              ],
              "increment": 735
            },
            "7": {
              "steps": [
                23460,
                24250,
                25040,
                25830
              ],
              "increment": 790
            }
          }
        },
        "pharmacist": {
          "nameAr": "صيدلي",
          "nameEn": "Pharmacist",
          "fullTime": [
            0.45,
            0.4,
            0.35,
            0.3,
            0.25,
            0.2,
            0.2
          ],
          "levels": {
            "1": {
              "steps": [
                7420,
                7860,
                8300,
                8740
              ],
              "increment": 440
            },
            "2": {
              "steps": [
                9180,
                9655,
                10130,
                10605
              ],
              "increment": 475
            },
            "3": {
              "steps": [
                11080,
                11585,
                12090,
                12595
              ],
              "increment": 505
            },
            "4": {
              "steps": [
                13100,
                13660,
                14220,
                14780
              ],
              "increment": 560
            },
            "5": {
              "steps": [
                15340,
                15960,
                16580,
                17200
              ],
              "increment": 620
            },
            "6": {
              "steps": [
                17820,
                18495,
                19170,
                19845
              ],
              "increment": 675
            },
            "7": {
              "steps": [
                20520,
                21255,
                21990,
                22725
              ],
              "increment": 735
            }
          }
        },
        "consultantSpecialist": {
          "nameAr": "أخصائي استشاري",
          "nameEn": "Consultant specialist",
          "fullTime": [
            0.2,
            0.2,
            0.2,
            0.2,
            0.2,
            0.2,
            0.2
          ],
          "levels": {
            "1": {
              "steps": [
                10535,
                11010,
                11485,
                11960
              ],
              "increment": 475
            },
            "2": {
              "steps": [
                12435,
                12940,
                13445,
                13950
              ],
              "increment": 505
            },
            "3": {
              "steps": [
                14455,
                15015,
                15575,
                16135
              ],
              "increment": 560
            },
            "4": {
              "steps": [
                16695,
                17315,
                17935,
                18555
              ],
              "increment": 620
            },
            "5": {
              "steps": [
                19175,
                19850,
                20525,
                21200
              ],
              "increment": 675
            },
            "6": {
              "steps": [
                21875,
                22610,
                23345,
                24080
              ],
              "increment": 735
            },
            "7": {
              "steps": [
                24815,
                25605,
                26395,
                27185
              ],
              "increment": 790
            }
          }
        },
        "seniorSpecialist": {
          "nameAr": "أخصائي أول",
          "nameEn": "Senior specialist",
          "fullTime": [
            0.2,
            0.2,
            0.2,
            0.2,
            0.2,
            0.2,
            0.2
          ],
          "levels": {
            "1": {
              "steps": [
                8775,
                9215,
                9655,
                10095
              ],
              "increment": 440
            },
            "2": {
              "steps": [
                10535,
                11010,
                11485,
                11960
              ],
              "increment": 475
            },
            "3": {
              "steps": [
                12435,
                12940,
                13445,
                13950
              ],
              "increment": 505
            },
            "4": {
              "steps": [
                14455,
                15015,
                15575,
                16135
              ],
              "increment": 560
            },
            "5": {
              "steps": [
                16695,
                17315,
                17935,
                18555
              ],
              "increment": 620
            },
            "6": {
              "steps": [
                19175,
                19850,
                20525,
                21200
              ],
              "increment": 675
            },
            "7": {
              "steps": [
                21875,
                22610,
                23345,
                24080
              ],
              "increment": 735
            }
          }
        },
        "specialist": {
          "nameAr": "أخصائي",
          "nameEn": "Specialist",
          "fullTime": [
            0.2,
            0.2,
            0.2,
            0.2,
            0.2,
            0.2,
            0.2
          ],
          "levels": {
            "1": {
              "steps": [
                7130,
                7540,
                7950,
                8360
              ],
              "increment": 410
            },
            "2": {
              "steps": [
                8770,
                9210,
                9650,
                10090
              ],
              "increment": 440
            },
            "3": {
              "steps": [
                10530,
                11005,
                11480,
                11955
              ],
              "increment": 475
            },
            "4": {
              "steps": [
                12430,
                12935,
                13440,
                13945
              ],
              "increment": 505
            },
            "5": {
              "steps": [
                14450,
                15010,
                15570,
                16130
              ],
              "increment": 560
            },
            "6": {
              "steps": [
                16690,
                17310,
                17930,
                18550
              ],
              "increment": 620
            },
            "7": {
              "steps": [
                19170,
                19845,
                20520,
                21195
              ],
              "increment": 675
            }
          }
        },
        "technician": {
          "nameAr": "فني",
          "nameEn": "Technician",
          "fullTime": [
            0.2,
            0.2,
            0.2,
            0.2,
            0.2,
            0.2,
            0.2
          ],
          "levels": {
            "1": {
              "steps": [
                4670,
                5030,
                5390,
                5750
              ],
              "increment": 360
            },
            "2": {
              "steps": [
                6110,
                6490,
                6870,
                7250
              ],
              "increment": 380
            },
            "3": {
              "steps": [
                7630,
                8040,
                8450,
                8860
              ],
              "increment": 410
            },
            "4": {
              "steps": [
                9270,
                9710,
                10150,
                10590
              ],
              "increment": 440
            },
            "5": {
              "steps": [
                11030,
                11535,
                12040,
                12545
              ],
              "increment": 505
            },
            "6": {
              "steps": [
                13050,
                13610,
                14170,
                14730
              ],
              "increment": 560
            },
            "7": {
              "steps": [
                15290,
                15910,
                16530,
                17150
              ],
              "increment": 620
            }
          }
        },
        "healthAssistant": {
          "nameAr": "مساعد صحي",
          "nameEn": "Health assistant",
          "fullTime": [
            0.2,
            0.2,
            0.2,
            0.2,
            0.2,
            0.2,
            0.2
          ],
          "levels": {
            "1": {
              "steps": [
                3935,
                4230,
                4525,
                4820
              ],
              "increment": 295
            },
            "2": {
              "steps": [
                5115,
                5440,
                5765,
                6090
              ],
              "increment": 325
            },
            "3": {
              "steps": [
                6415,
                6775,
                7135,
                7495
              ],
              "increment": 360
            },
            "4": {
              "steps": [
                7855,
                8235,
                8615,
                8995
              ],
              "increment": 380
            },
            "5": {
              "steps": [
                9375,
                9815,
                10255,
                10695
              ],
              "increment": 440
            },
            "6": {
              "steps": [
                11135,
                11640,
                12145,
                12650
              ],
              "increment": 505
            },
            "7": {
              "steps": [
                13155,
                13715,
                14275,
                14835
              ],
              "increment": 560
            }
          }
        }
      }
    },
    "militaryScale": {
      "law": "نظام خدمة الأفراد (م/9، 24/3/1397هـ) وسلمه بعد زيادة 1431هـ، مع تثبيت غلاء المعيشة 15% في الأساسي (الأمر أ/23، 1432هـ)",
      "label": "جدول متداول غير منشور رسمياً",
      "confidence": "medium",
      "lastReview": "2026-11-03",
      "incrementMonth": 1,
      "retirementRate": 0.09,
      "stateRate": 0.13,
      "order": [
        "jundi",
        "jundiAwwal",
        "arif",
        "wakilRaqib",
        "raqib",
        "raqibAwwal",
        "raisRuqaba"
      ],
      "enlisted": {
        "jundi": {
          "nameAr": "جندي",
          "nameEn": "Private",
          "steps": [
            3220,
            3350,
            3480,
            3610,
            3740,
            3870,
            4000,
            4130,
            4260,
            4390,
            4520,
            4650,
            4780,
            4910,
            5040
          ],
          "increment": 130,
          "transport": 500
        },
        "jundiAwwal": {
          "nameAr": "جندي أول",
          "nameEn": "Private First Class",
          "steps": [
            3395,
            3540,
            3685,
            3830,
            3975,
            4120,
            4265,
            4410,
            4555,
            4700,
            4845,
            4990,
            5135,
            5280,
            5425
          ],
          "increment": 145,
          "transport": 500
        },
        "arif": {
          "nameAr": "عريف",
          "nameEn": "Corporal",
          "steps": [
            3765,
            3940,
            4115,
            4290,
            4465,
            4640,
            4815,
            4990,
            5165,
            5340,
            5515,
            5690,
            5865,
            6040,
            6215
          ],
          "increment": 175,
          "transport": 500
        },
        "wakilRaqib": {
          "nameAr": "وكيل رقيب",
          "nameEn": "Deputy Sergeant",
          "steps": [
            4455,
            4665,
            4875,
            5085,
            5295,
            5505,
            5715,
            5925,
            6135,
            6345,
            6555,
            6765,
            6975,
            7185,
            7395
          ],
          "increment": 210,
          "transport": 500
        },
        "raqib": {
          "nameAr": "رقيب",
          "nameEn": "Sergeant",
          "steps": [
            5260,
            5510,
            5760,
            6010,
            6260,
            6510,
            6760,
            7010,
            7260,
            7510,
            7760,
            8010,
            8260,
            8510,
            8760
          ],
          "increment": 250,
          "transport": 500
        },
        "raqibAwwal": {
          "nameAr": "رقيب أول",
          "nameEn": "Sergeant First Class",
          "steps": [
            6180,
            6480,
            6780,
            7080,
            7380,
            7680,
            7980,
            8280,
            8580,
            8880,
            9180,
            9480,
            9780,
            10080,
            10380
          ],
          "increment": 300,
          "transport": 700
        },
        "raisRuqaba": {
          "nameAr": "رئيس رقباء",
          "nameEn": "Chief Sergeant",
          "steps": [
            7215,
            7575,
            7935,
            8295,
            8655,
            9015,
            9375,
            9735,
            10095,
            10455,
            10815,
            11175,
            11535,
            11895,
            12255
          ],
          "increment": 360,
          "transport": 700
        }
      },
      "officers": {
        "law": "نظام خدمة الضباط: م52 وم53، وم59 المعدلة بالمرسوم م/32 (5/6/1434هـ)؛ ملحق سلم الرواتب بالمرسوم م/60 (21/9/1431هـ) بعد ضم غلاء المعيشة 15%",
        "label": "تقديري — جدول متداول غير منشور رسمياً، قد يختلف بضع عشرات من الريالات",
        "confidence": "medium-low",
        "lastReview": "2026-11-03",
        "retirementRate": 0.09,
        "stateRate": 0.13,
        "maxDeviation": 55,
        "liwaCarAllowance": 2000,
        "order": [
          "mulazim",
          "mulazimAwwal",
          "naqib",
          "raid",
          "muqaddam",
          "aqid",
          "amid",
          "liwa"
        ],
        "ranks": {
          "mulazim": {
            "nameAr": "ملازم",
            "nameEn": "Second Lieutenant",
            "steps": [
              7590,
              7970,
              8350,
              8730,
              9110,
              9490,
              9870,
              10250,
              10630,
              11010,
              11390,
              11770,
              12150,
              12530,
              12910
            ],
            "transport": 700
          },
          "mulazimAwwal": {
            "nameAr": "ملازم أول",
            "nameEn": "First Lieutenant",
            "steps": [
              8835,
              9275,
              9715,
              10155,
              10595,
              11035,
              11475,
              11915,
              12355,
              12795,
              13235,
              13675,
              14115,
              14555,
              14995
            ],
            "transport": 700
          },
          "naqib": {
            "nameAr": "نقيب",
            "nameEn": "Captain",
            "steps": [
              10600,
              11095,
              11590,
              12085,
              12580,
              13075,
              13570,
              13835,
              14100,
              14365,
              14630,
              14895,
              15160,
              15425,
              15690
            ],
            "transport": 700
          },
          "raid": {
            "nameAr": "رائد",
            "nameEn": "Major",
            "steps": [
              13515,
              13780,
              14045,
              14310,
              14575,
              14840,
              15105,
              15370,
              15635,
              15900,
              16165,
              16430,
              16695,
              16960,
              17225
            ],
            "transport": 900
          },
          "muqaddam": {
            "nameAr": "مقدم",
            "nameEn": "Lieutenant Colonel",
            "steps": [
              14645,
              15115,
              15585,
              16055,
              16525,
              16995,
              17465,
              17935,
              18405,
              18875,
              19345,
              19815,
              20285,
              20755
            ],
            "transport": 900
          },
          "aqid": {
            "nameAr": "عقيد",
            "nameEn": "Colonel",
            "steps": [
              16520,
              17110,
              17700,
              18290,
              18880,
              19470,
              20060,
              20650,
              21240,
              21830,
              22420,
              23010,
              23600
            ],
            "transport": 900
          },
          "amid": {
            "nameAr": "عميد",
            "nameEn": "Brigadier General",
            "steps": [
              18805,
              19455,
              20105,
              20755,
              21405,
              22055,
              22705,
              23355,
              24005,
              24655,
              25305,
              25955
            ],
            "transport": 1200
          },
          "liwa": {
            "nameAr": "لواء",
            "nameEn": "Major General",
            "steps": [
              21390,
              22120,
              22850,
              23580,
              24310,
              25040,
              25770,
              26500,
              27230,
              27960,
              28690
            ],
            "transport": null
          }
        }
      }
    },
    "citizenAccount": {
      "law": "ضوابط برنامج حساب المواطن ومحدداته (أم القرى 8/10/2023)، والتمديد حتى نهاية 2026 (أم القرى 2/12/2025)",
      "lastReview": "2026-11-03",
      "fullPerWeight": 720,
      "weights": {
        "head": 1,
        "adult": 0.5,
        "child": 0.3
      },
      "capWeight": 2.9,
      "capAmount": 2088,
      "incomeCutoffMax": 20000,
      "additionalSupportUntil": "2026-12-31",
      "assetsCap": {
        "family6": 4000000,
        "independent": 1371200
      },
      "avgFamilyOct2026": 1469,
      "shareSupportedOct2026": 0.72,
      "confidence": {
        "fullPerWeight": "medium",
        "weights": "medium",
        "capRule": "high",
        "incomeCutoffMax": "high"
      }
    },
    "engineeringScale": {
      "law": "لائحة الوظائف الهندسية (القرار الوزاري 43695 في 29/3/1446هـ) وسلم رواتبها بقرار مجلس الوزراء 407 (أم القرى 5062 في 27/12/2024؛ النفاذ 31/12/2024)",
      "label": "منقول عن أم القرى عبر الصحافة ومتسق مع اللائحة — ثقة متوسطة إلى عالية",
      "lastReview": "2026-11-03",
      "effective": "2024-12-31",
      "retirementRate": 0.09,
      "projectAllowance": 3000,
      "projectMaxShare": 0.3,
      "entry": {
        "bachelor": [
          "engineer",
          1,
          1
        ],
        "masters": [
          "engineer",
          1,
          3
        ],
        "phd": [
          "engineer",
          2,
          2
        ]
      },
      "order": [
        "engineer",
        "associate",
        "professional",
        "consultant"
      ],
      "cats": {
        "engineer": {
          "nameAr": "مهندس",
          "nameEn": "Engineer",
          "transport": 700,
          "levels": {
            "1": {
              "steps": [
                8650,
                9050,
                9450,
                9850
              ],
              "increment": 400,
              "civilRank": 7
            },
            "2": {
              "steps": [
                10300,
                10750,
                11200,
                11650
              ],
              "increment": 450,
              "civilRank": 7
            },
            "3": {
              "steps": [
                12150,
                12650,
                13150,
                13650
              ],
              "increment": 500,
              "civilRank": 8
            },
            "4": {
              "steps": [
                14200,
                14750,
                15300,
                15850
              ],
              "increment": 550,
              "civilRank": 8
            },
            "5": {
              "steps": [
                16400,
                16950,
                17500,
                18050
              ],
              "increment": 550,
              "civilRank": 8
            },
            "6": {
              "steps": [
                18600,
                19150,
                19700,
                20250
              ],
              "increment": 550,
              "civilRank": 8
            }
          }
        },
        "associate": {
          "nameAr": "مهندس مشارك",
          "nameEn": "Associate Engineer",
          "transport": 700,
          "levels": {
            "1": {
              "steps": [
                10700,
                11300,
                11900,
                12500
              ],
              "increment": 600,
              "civilRank": 9
            },
            "2": {
              "steps": [
                13150,
                13800,
                14450,
                15100
              ],
              "increment": 650,
              "civilRank": 9
            },
            "3": {
              "steps": [
                15750,
                16400,
                17050,
                17700
              ],
              "increment": 650,
              "civilRank": 10
            },
            "4": {
              "steps": [
                18400,
                19100,
                19800,
                20500
              ],
              "increment": 700,
              "civilRank": 10
            },
            "5": {
              "steps": [
                21200,
                21900,
                22600,
                23300
              ],
              "increment": 700,
              "civilRank": 10
            }
          }
        },
        "professional": {
          "nameAr": "مهندس محترف",
          "nameEn": "Professional Engineer",
          "transport": 900,
          "levels": {
            "1": {
              "steps": [
                14850,
                15600,
                16350,
                17100
              ],
              "increment": 750,
              "civilRank": 11
            },
            "2": {
              "steps": [
                17900,
                18700,
                19500,
                20300
              ],
              "increment": 800,
              "civilRank": 12
            },
            "3": {
              "steps": [
                21150,
                22000,
                22850,
                23700
              ],
              "increment": 850,
              "civilRank": 13
            },
            "4": {
              "steps": [
                24550,
                25400,
                26250,
                27100
              ],
              "increment": 850,
              "civilRank": 13
            }
          }
        },
        "consultant": {
          "nameAr": "مهندس مستشار",
          "nameEn": "Consultant Engineer",
          "transport": 1200,
          "levels": {
            "1": {
              "steps": [
                22650,
                23600,
                24550,
                25500
              ],
              "increment": 950,
              "civilRank": 14
            },
            "2": {
              "steps": [
                26550,
                27600,
                28650,
                29700
              ],
              "increment": 1050,
              "civilRank": 14
            },
            "3": {
              "steps": [
                30750,
                31800,
                32850,
                33900
              ],
              "increment": 1050,
              "civilRank": 14
            }
          }
        }
      },
      "experience": {
        "engineer": 0,
        "associate": 6,
        "professional": 12,
        "consultant": 20
      }
    },
    "universityStipend": {
      "law": "اللائحة المنظمة للشؤون المالية في الجامعات م41 (قرار مجلس التعليم العالي 6/2 في 11/6/1416هـ وتعديله 1419هـ)، وقرار مجلس الوزراء 216 (1421هـ)، واللائحة المنظمة لصناديق الطلبة م12 (قرار مجلس شؤون الجامعات 1/13/1444)",
      "lastReview": "2026-11-03",
      "amounts": {
        "science": 1000,
        "humanities": 850,
        "graduate": 900,
        "disabilitySevere": 5240,
        "disabilityModerate": 1500,
        "tvtcCollege": 990,
        "tvtcInstitute": 800
      },
      "fund": {
        "high": 10,
        "low": 5,
        "threshold": 850
      },
      "excellence": 1000,
      "excellenceGpa": 4.5,
      "thesis": {
        "master": 3000,
        "phd": 4000
      },
      "minGpa": 2
    },
    "reef": {
      "law": "برنامج التنمية الريفية الزراعية المستدامة «ريف» (وزارة البيئة والمياه والزراعة)؛ نافذة الصرف من 1 إلى 10 (الوزارة 23/7/1442هـ)؛ الاستمرار حتى نهاية 2032 (مجلس الوزراء 20/10/2026)",
      "lastReview": "2026-11-03",
      "window": [
        1,
        10
      ],
      "annualCap": 54000,
      "maxPrograms": 3,
      "productive": {
        "pct": 0.1,
        "monthlyCap": 4500
      },
      "rainfed": {
        "grains": 2,
        "sesame": 4,
        "watermelon": 0.5
      },
      "lemon": {
        "kg": 0.55,
        "tree": 3.5
      },
      "livestock": {
        "sheep": 8,
        "camel": 40,
        "cow": 60,
        "minHerd": 50,
        "maxHerd": 500
      },
      "fishermanCap": 54000,
      "incomeCap": 6000,
      "retireeIncomeCap": 9000,
      "minAge": 21,
      "fishermenMinAge": 18,
      "until": "2032-12-31"
    },
    "fuel": {
      "law": "الديزل 2.21 ريال للتر منذ 1 يناير 2027 بعد 1.79 في 2026 و1.66 قبله (مباشر ‏1/1/2027 نقلاً عن قائمة الأسعار في موقع أرامكو السعودية)؛ وبنزين 91 و95 و98 والكيروسين كما تعرضها صفحة أرامكو «أسعار المنتجات لشهر ديسمبر 2026» (قرأناها 11 ديسمبر 2026)، بلا تاريخ سريان لكل صنف، وكان الجدول نفسه معروضاً في 1 يناير 2027 بحسب Naseem News",
      "aramcoMonth": "2026-12",
      "lastReview": "2027-01-02",
      "since": "2027-01-01",
      "keys": [
        "g91",
        "g95",
        "diesel",
        "kerosene"
      ],
      "prices": {
        "g91": 2.18,
        "g95": 2.33,
        "diesel": 2.21,
        "kerosene": 1.75,
        "g98": 3.89
      },
      "prev": {
        "diesel": 1.79
      },
      "g98": {
        "launched": "2026-01",
        "launchPrice": 2.88,
        "monthly": true,
        "month": "2026-12"
      }
    }
  },
  "gcc": {
    "vat": {
      "ae": 0.05,
      "sa": 0.15,
      "bh": 0.1,
      "om": 0.05,
      "qa": 0,
      "kw": 0
    },
    "familyResidence": {
      "lastReview": "2026-11-03",
      "ae-icp": {
        "currency": "AED",
        "salaryMin": 4000,
        "salaryMinHousing": 3000,
        "entry": 300,
        "inside": 500,
        "resApp": 100,
        "resYear": 100,
        "resSmart": 100,
        "eidYear": 100,
        "eidSmart": 100,
        "medical": 250,
        "parentDeposit": 5000,
        "parentDepositFee": 20,
        "insurance": 0,
        "maxYears": 3
      },
      "ae-dubai": {
        "currency": "AED",
        "salaryMin": 4000,
        "salaryMinHousing": 3000,
        "entry": 200,
        "vat": 0.05,
        "inside": 520,
        "resUpTo2": 200,
        "resExtraYear": 100,
        "resExtras": 40,
        "eidYear": 100,
        "eidSmart": 100,
        "medical": 320,
        "insurance": 600,
        "maxYears": 3
      },
      "qa": {
        "currency": "QAR",
        "salaryMin": 10000,
        "salaryMinHousing": 6000,
        "entry": 200,
        "permitYear": 400,
        "permitYearAlt": 500,
        "threeYearDiscount": 0.2,
        "idCard": 100,
        "medical": 100,
        "insurance": 0,
        "maxYears": 3
      },
      "kw": {
        "currency": "KWD",
        "salaryMin": 800,
        "entry": 10,
        "entryHealth": 5,
        "resYear": {
          "standard": 20,
          "partner": 40,
          "self": 100
        },
        "parentYear": 300,
        "healthYear": 100,
        "civilId": 5,
        "insurance": 0,
        "maxYears": 5,
        "before": {
          "resYear": 10,
          "healthWife": 40,
          "healthChild": 30
        }
      },
      "bh": {
        "currency": "BHD",
        "salaryMin": 400,
        "salaryMinParents": 1000,
        "permit": 90,
        "admin": 5,
        "cycleYears": 2,
        "smartCard": 10,
        "insurance": 0,
        "insuranceFrom": "2026-09-01"
      },
      "om": {
        "currency": "OMR",
        "salaryMin": 150,
        "visa": 30,
        "renewal": 30,
        "card": {
          "1": 5,
          "2": 10,
          "3": 15
        },
        "cardMinAge": 10,
        "medical": 30,
        "insurance": 0,
        "maxYears": 3
      }
    },
    "school": {
      "asOf": "2026-11-03",
      "SA": {
        "year": "1448",
        "yearGregorian": "2026-2027",
        "semesters": 2,
        "semestersSource": "SA-1;SA-14;SA-16",
        "defaultVariant": "most-regions",
        "events": [
          {
            "id": "sa-admin-return",
            "nameAr": "عودة الإداريين والمشرفين التربويين",
            "nameEn": "Administrators and supervisors return",
            "type": "teachers",
            "start": "2026-08-11",
            "end": "2026-08-11",
            "audience": "teachers",
            "source": "SA-5;SA-8"
          },
          {
            "id": "sa-teachers-return",
            "nameAr": "عودة المعلمين والمعلمات",
            "nameEn": "Teachers return",
            "type": "teachers",
            "start": "2026-08-16",
            "end": "2026-08-16",
            "hijriStart": "3/3/1448",
            "audience": "teachers",
            "source": "SA-4;SA-5;SA-9"
          },
          {
            "id": "sa-term1",
            "nameAr": "الفصل الدراسي الأول",
            "nameEn": "Semester 1",
            "type": "term",
            "start": "2026-08-23",
            "end": "2027-01-07",
            "hijriStart": "10/3/1448",
            "hijriEnd": "29/7/1448",
            "audience": "students",
            "source": "SA-2;SA-3;SA-4"
          },
          {
            "id": "sa-national-day",
            "nameAr": "إجازة اليوم الوطني",
            "nameEn": "National Day holiday",
            "type": "holiday",
            "start": "2026-09-23",
            "end": "2026-09-24",
            "hijriStart": "11/4/1448 (عكاظ) أو 12/4/1448 (المدينة)",
            "audience": "all",
            "note": "مع الجمعة والسبت 23-26 سبتمبر",
            "source": "SA-4;SA-5;SA-13"
          },
          {
            "id": "sa-extra-1",
            "nameAr": "إجازة إضافية (إدارات التعليم)",
            "nameEn": "Extra day off (education departments)",
            "type": "holiday",
            "start": "2026-10-25",
            "end": "2026-10-25",
            "hijriStart": "14/5/1448",
            "audience": "all",
            "source": "SA-10;SA-11;SA-12"
          },
          {
            "id": "sa-autumn",
            "nameAr": "إجازة الخريف",
            "nameEn": "Autumn break",
            "type": "break",
            "start": "2026-11-20",
            "end": "2026-11-28",
            "hijriStart": "10/6/1448",
            "hijriEnd": "18/6/1448",
            "returnDate": "2026-11-30",
            "audience": "all",
            "note": "آخر يوم دراسي الخميس 2026-11-19 (9/6/1448)؛ العودة الاثنين بسبب sa-extra-2",
            "source": "SA-4;SA-5;SA-12;SA-13"
          },
          {
            "id": "sa-extra-2",
            "nameAr": "إجازة إضافية ملاصقة لإجازة الخريف",
            "nameEn": "Extra day off after autumn break",
            "type": "holiday",
            "start": "2026-11-29",
            "end": "2026-11-29",
            "hijriStart": "19/6/1448",
            "audience": "all",
            "source": "SA-10;SA-12"
          },
          {
            "id": "sa-extra-3",
            "nameAr": "إجازة إضافية (آخر يوم في الفصل الأول)",
            "nameEn": "Extra day off (last day of semester 1)",
            "type": "holiday",
            "start": "2027-01-07",
            "end": "2027-01-07",
            "hijriStart": "29/7/1448",
            "audience": "all",
            "source": "SA-10"
          },
          {
            "id": "sa-midyear",
            "nameAr": "إجازة منتصف العام الدراسي",
            "nameEn": "Mid-year break",
            "type": "break",
            "start": "2027-01-08",
            "end": "2027-01-16",
            "hijriStart": "30/7/1448",
            "hijriEnd": "8/8/1448",
            "returnDate": "2027-01-17",
            "audience": "all",
            "source": "SA-4;SA-5"
          },
          {
            "id": "sa-term2",
            "nameAr": "الفصل الدراسي الثاني",
            "nameEn": "Semester 2",
            "type": "term",
            "start": "2027-01-17",
            "end": "2027-06-24",
            "hijriStart": "9/8/1448",
            "hijriEnd": "19/1/1449",
            "audience": "students",
            "source": "SA-4;SA-5"
          },
          {
            "id": "sa-founding-day",
            "nameAr": "إجازة يوم التأسيس",
            "nameEn": "Founding Day holiday",
            "type": "holiday",
            "start": "2027-02-21",
            "end": "2027-02-22",
            "hijriStart": "14/9/1448",
            "hijriEnd": "15/9/1448",
            "returnDate": "2027-02-23",
            "audience": "all",
            "note": "مع الجمعة والسبت 19-22 فبراير",
            "source": "SA-4;SA-5"
          },
          {
            "id": "sa-eid-fitr",
            "nameAr": "إجازة عيد الفطر",
            "nameEn": "Eid al-Fitr break",
            "type": "break",
            "start": "2027-02-26",
            "end": "2027-03-13",
            "hijriStart": "19/9/1448",
            "hijriEnd": "5/10/1448",
            "returnDate": "2027-03-14",
            "audience": "all",
            "note": "المدة ثابتة بالهجري؛ يوم العيد بحسب الرؤية",
            "source": "SA-4;SA-5"
          },
          {
            "id": "sa-extra-4",
            "nameAr": "إجازة إضافية",
            "nameEn": "Extra day off",
            "type": "holiday",
            "start": "2027-04-11",
            "end": "2027-04-11",
            "hijriStart": "4/11/1448",
            "audience": "all",
            "source": "SA-10"
          },
          {
            "id": "sa-eid-adha",
            "nameAr": "إجازة عيد الأضحى",
            "nameEn": "Eid al-Adha break",
            "type": "break",
            "start": "2027-05-07",
            "end": "2027-05-22",
            "hijriStart": "1/12/1448",
            "hijriEnd": "16/12/1448",
            "returnDate": "2027-05-23",
            "audience": "all",
            "note": "returnDate استنتاج",
            "source": "SA-4;SA-5;SA-8"
          },
          {
            "id": "sa-year-end",
            "nameAr": "إجازة نهاية العام الدراسي",
            "nameEn": "End-of-year (summer) break",
            "type": "break",
            "start": "2027-06-25",
            "end": "2027-08-21",
            "hijriStart": "20/1/1449",
            "audience": "students",
            "note": "آخر يوم دراسي الخميس 2027-06-24 (19/1/1449)؛ end وhijriStart استنتاج من موعد عودة 1449",
            "source": "SA-4;SA-5"
          },
          {
            "id": "sa-1449-start",
            "nameAr": "بداية العام الدراسي 1449 للطلاب",
            "nameEn": "Start of 1449 school year (students)",
            "type": "term",
            "start": "2027-08-22",
            "end": "2027-08-22",
            "hijriStart": "20/3/1449",
            "audience": "students",
            "note": "مصدر وحيد من 2025",
            "source": "SA-5"
          }
        ],
        "variants": [
          {
            "id": "most-regions",
            "nameAr": "عموم المناطق",
            "nameEn": "Most regions",
            "events": []
          },
          {
            "id": "makkah-madinah-jeddah-taif",
            "nameAr": "إدارات تعليم مكة المكرمة والمدينة المنورة وجدة والطائف",
            "removeIds": [
              "sa-extra-2",
              "sa-extra-3",
              "sa-extra-4"
            ],
            "events": [
              {
                "id": "sa-teachers-return",
                "nameAr": "عودة المعلمين",
                "nameEn": "Teachers return",
                "type": "teachers",
                "start": "2026-08-23",
                "end": "2026-08-23",
                "hijriStart": "10/3/1448",
                "audience": "teachers",
                "note": "الميلادي استنتاج",
                "source": "SA-8;SA-9"
              },
              {
                "id": "sa-term1",
                "nameAr": "الفصل الدراسي الأول",
                "nameEn": "Semester 1",
                "type": "term",
                "start": "2026-08-30",
                "end": "2027-01-07",
                "hijriStart": "17/3/1448",
                "hijriEnd": "29/7/1448",
                "audience": "students",
                "source": "SA-6;SA-8;SA-9"
              },
              {
                "id": "sa-autumn",
                "nameAr": "إجازة الخريف",
                "nameEn": "Autumn break",
                "type": "break",
                "start": "2026-11-20",
                "end": "2026-11-28",
                "hijriStart": "10/6/1448",
                "hijriEnd": "18/6/1448",
                "returnDate": "2026-11-29",
                "audience": "all",
                "source": "SA-4;SA-5"
              },
              {
                "id": "sa-eid-adha",
                "nameAr": "إجازة عيد الأضحى",
                "nameEn": "Eid al-Adha break",
                "type": "break",
                "start": "2027-04-30",
                "end": "2027-05-22",
                "hijriStart": "23/11/1448",
                "hijriEnd": "16/12/1448",
                "returnDate": "2027-05-23",
                "audience": "all",
                "note": "التحويل الميلادي استنتاج",
                "source": "SA-8"
              },
              {
                "id": "sa-term2",
                "nameAr": "الفصل الدراسي الثاني",
                "nameEn": "Semester 2",
                "type": "term",
                "start": "2027-01-17",
                "end": "2027-07-01",
                "hijriStart": "9/8/1448",
                "hijriEnd": "26/1/1449",
                "audience": "students",
                "source": "SA-4;SA-6"
              },
              {
                "id": "sa-year-end",
                "nameAr": "إجازة نهاية العام الدراسي",
                "nameEn": "End-of-year (summer) break",
                "type": "break",
                "start": "2027-07-02",
                "end": "2027-08-21",
                "audience": "students",
                "note": "آخر يوم دراسي 2027-07-01 (26/1/1449)؛ موعد عودة 1449 للمدن الأربع غير منشور",
                "source": "SA-6"
              }
            ],
            "nameEn": "Makkah, Madinah, Jeddah and Taif"
          }
        ],
        "weekend": [
          5,
          6
        ],
        "nextYearStart": "2027-08-22"
      },
      "AE": {
        "year": "2026-2027",
        "semesters": 3,
        "defaultVariant": "moe",
        "events": [],
        "variants": [
          {
            "id": "moe",
            "nameAr": "مدارس الوزارة (الحكومية والخاصة بمنهاجها)",
            "events": [
              {
                "id": "ae-staff-start",
                "nameAr": "بدء دوام الكادر الإداري والتدريسي",
                "nameEn": "Staff start",
                "type": "teachers",
                "start": "2026-08-24",
                "end": "2026-08-24",
                "audience": "teachers",
                "source": "AE-1"
              },
              {
                "id": "ae-prophet-birthday",
                "nameAr": "المولد النبوي",
                "nameEn": "Prophet's Birthday",
                "type": "holiday",
                "start": "2026-08-28",
                "end": "2026-08-28",
                "audience": "all",
                "source": "AE-1;AE-8"
              },
              {
                "id": "ae-term1",
                "nameAr": "الفصل الدراسي الأول",
                "nameEn": "Term 1",
                "type": "term",
                "start": "2026-08-31",
                "end": "2026-12-11",
                "audience": "students",
                "note": "end استنتاج",
                "source": "AE-1;AE-2"
              },
              {
                "id": "ae-midterm",
                "nameAr": "عطلة منتصف الفصل الأول",
                "nameEn": "Mid-term break",
                "type": "break",
                "start": "2026-10-12",
                "end": "2026-10-16",
                "returnDate": "2026-10-19",
                "audience": "students",
                "source": "AE-1;AE-2"
              },
              {
                "id": "ae-midterm-staff",
                "nameAr": "عطلة منتصف الفصل للكادر",
                "nameEn": "Mid-term break (staff)",
                "type": "teachers",
                "start": "2026-10-15",
                "end": "2026-10-16",
                "audience": "teachers",
                "source": "AE-1"
              },
              {
                "id": "ae-term1-exams",
                "nameAr": "اختبارات نهاية الفصل الأول",
                "nameEn": "Term 1 end-of-term exams",
                "type": "exams",
                "start": "2026-11-25",
                "end": "2026-12-11",
                "audience": "students",
                "note": "25-27/11 و7-11/12",
                "source": "AE-1"
              },
              {
                "id": "ae-national-day",
                "nameAr": "عطلة اليوم الوطني (عيد الاتحاد)",
                "nameEn": "National Day holiday",
                "type": "holiday",
                "start": "2026-12-02",
                "end": "2026-12-04",
                "audience": "all",
                "note": "العطلة العامة 2-3 ديسمبر",
                "source": "AE-1;AE-8"
              },
              {
                "id": "ae-winter",
                "nameAr": "العطلة الشتوية",
                "nameEn": "Winter break",
                "type": "break",
                "start": "2026-12-14",
                "end": "2027-01-01",
                "returnDate": "2027-01-04",
                "audience": "students",
                "source": "AE-1;AE-2"
              },
              {
                "id": "ae-winter-staff",
                "nameAr": "العطلة الشتوية للكادر",
                "nameEn": "Winter break (staff)",
                "type": "teachers",
                "start": "2026-12-21",
                "end": "2027-01-01",
                "audience": "teachers",
                "source": "AE-1"
              },
              {
                "id": "ae-term2",
                "nameAr": "الفصل الدراسي الثاني",
                "nameEn": "Term 2",
                "type": "term",
                "start": "2027-01-04",
                "end": "2027-04-02",
                "audience": "all",
                "note": "end استنتاج",
                "source": "AE-1"
              },
              {
                "id": "ae-eid-fitr",
                "nameAr": "عطلة عيد الفطر",
                "nameEn": "Eid al-Fitr holiday",
                "type": "holiday",
                "start": "2027-03-08",
                "end": "2027-03-12",
                "audience": "all",
                "note": "مرتبطة برؤية الهلال",
                "source": "AE-1;AE-8"
              },
              {
                "id": "ae-spring",
                "nameAr": "العطلة الربيعية",
                "nameEn": "Spring break",
                "type": "break",
                "start": "2027-04-05",
                "end": "2027-04-09",
                "returnDate": "2027-04-12",
                "audience": "all",
                "source": "AE-1;AE-2"
              },
              {
                "id": "ae-term3",
                "nameAr": "الفصل الدراسي الثالث",
                "nameEn": "Term 3",
                "type": "term",
                "start": "2027-04-12",
                "end": "2027-07-02",
                "audience": "students",
                "source": "AE-1"
              },
              {
                "id": "ae-eid-adha",
                "nameAr": "عطلة عيد الأضحى",
                "nameEn": "Eid al-Adha holiday",
                "type": "holiday",
                "start": "2027-05-15",
                "end": "2027-05-18",
                "audience": "all",
                "note": "مرتبطة برؤية الهلال",
                "source": "AE-1;AE-8"
              },
              {
                "id": "ae-hijri-new-year",
                "nameAr": "رأس السنة الهجرية",
                "nameEn": "Hijri New Year",
                "type": "holiday",
                "start": "2027-06-06",
                "end": "2027-06-06",
                "audience": "all",
                "source": "AE-1"
              },
              {
                "id": "ae-term3-exams",
                "nameAr": "اختبارات نهاية الفصل الثالث",
                "nameEn": "Term 3 end-of-term exams",
                "type": "exams",
                "start": "2027-06-16",
                "end": "2027-06-25",
                "audience": "students",
                "source": "AE-1"
              },
              {
                "id": "ae-last-day",
                "nameAr": "آخر يوم دراسي للطلبة",
                "nameEn": "Last day for students",
                "type": "term",
                "start": "2027-07-02",
                "end": "2027-07-02",
                "audience": "students",
                "source": "AE-1;AE-2"
              },
              {
                "id": "ae-resits",
                "nameAr": "اختبارات الإعادة",
                "nameEn": "Make-up and resit exams",
                "type": "exams",
                "start": "2027-07-05",
                "end": "2027-07-08",
                "audience": "students",
                "source": "AE-1"
              },
              {
                "id": "ae-staff-summer",
                "nameAr": "بداية العطلة الصيفية للكادر",
                "nameEn": "Staff summer break starts",
                "type": "teachers",
                "start": "2027-07-12",
                "end": "2027-07-12",
                "audience": "teachers",
                "source": "AE-1"
              }
            ],
            "nameEn": "MOE schools (public and MOE-curriculum private)"
          },
          {
            "id": "dubai-private",
            "nameAr": "مدارس دبي الخاصة",
            "events": [
              {
                "id": "dxb-start",
                "nameAr": "بدء الدراسة",
                "nameEn": "First day",
                "type": "term",
                "start": "2026-08-31",
                "end": "2026-08-31",
                "audience": "students",
                "source": "AE-6"
              },
              {
                "id": "dxb-midterm",
                "nameAr": "عطلة منتصف الفصل الأول (معدّلة)",
                "nameEn": "October half-term (revised)",
                "type": "break",
                "start": "2026-10-12",
                "end": "2026-10-16",
                "returnDate": "2026-10-19",
                "audience": "students",
                "source": "AE-5"
              },
              {
                "id": "ae-national-day",
                "nameAr": "عطلة عيد الاتحاد",
                "nameEn": "Eid Al Etihad break",
                "type": "holiday",
                "start": "2026-12-02",
                "end": "2026-12-04",
                "returnDate": "2026-12-07",
                "audience": "all",
                "note": "أعلنتها حكومة دبي في 19 نوفمبر 2026 للمدارس الخاصة ومؤسسات التعليم العالي بحسب The National وGulf News، ولم نجد نص الإعلان على موقع هيئة المعرفة حتى 20 نوفمبر 2026",
                "source": "AE-12"
              },
              {
                "id": "dxb-winter",
                "nameAr": "العطلة الشتوية",
                "nameEn": "Winter break",
                "type": "break",
                "start": "2026-12-14",
                "end": "2027-01-03",
                "returnDate": "2027-01-04",
                "audience": "students",
                "source": "AE-6;AE-9"
              },
              {
                "id": "dxb-spring",
                "nameAr": "العطلة الربيعية",
                "nameEn": "Spring break",
                "type": "break",
                "start": "2027-04-05",
                "end": "2027-04-09",
                "returnDate": "2027-04-12",
                "audience": "students",
                "source": "AE-6;AE-9"
              },
              {
                "id": "dxb-last-day",
                "nameAr": "آخر يوم دراسي",
                "nameEn": "Last day",
                "type": "term",
                "start": "2027-07-02",
                "end": "2027-07-02",
                "audience": "students",
                "source": "AE-6;AE-9"
              }
            ],
            "nameEn": "Dubai private schools",
            "inherit": "moe",
            "inheritTypes": [
              "holiday"
            ]
          },
          {
            "id": "sharjah-private",
            "nameAr": "مدارس الشارقة الخاصة",
            "events": [
              {
                "id": "shj-start",
                "nameAr": "بدء الدراسة",
                "nameEn": "First day",
                "type": "term",
                "start": "2026-08-31",
                "end": "2026-08-31",
                "audience": "students",
                "source": "AE-7"
              },
              {
                "id": "ae-national-day",
                "nameAr": "عطلة عيد الاتحاد (العطلة الرسمية)",
                "nameEn": "Eid Al Etihad (official holiday)",
                "type": "holiday",
                "start": "2026-12-02",
                "end": "2026-12-03",
                "audience": "all",
                "note": "العطلة الرسمية 2-3 ديسمبر؛ الجمعة 4 ديسمبر في تقويم الوزارة وحده ولا يذكرها تقويم الشارقة المنشور، فيحدّدها تعميم المدرسة",
                "source": "AE-10;AE-7"
              },
              {
                "id": "shj-winter",
                "nameAr": "العطلة الشتوية",
                "nameEn": "Winter break",
                "type": "break",
                "start": "2026-12-14",
                "end": "2027-01-03",
                "returnDate": "2027-01-04",
                "audience": "students",
                "note": "end استنتاج من موعد العودة",
                "source": "AE-7"
              },
              {
                "id": "shj-spring",
                "nameAr": "العطلة الربيعية",
                "nameEn": "Spring break",
                "type": "break",
                "start": "2027-04-05",
                "end": "2027-04-08",
                "returnDate": "2027-04-12",
                "audience": "students",
                "source": "AE-7"
              },
              {
                "id": "shj-last-day",
                "nameAr": "نهاية العام الدراسي",
                "nameEn": "Last day",
                "type": "term",
                "start": "2027-07-01",
                "end": "2027-07-01",
                "audience": "students",
                "source": "AE-7"
              }
            ],
            "weekend": [
              5,
              6,
              0
            ],
            "nameEn": "Sharjah private schools",
            "inherit": "moe",
            "inheritTypes": [
              "holiday"
            ]
          }
        ],
        "weekend": [
          6,
          0
        ],
        "nextYearStart": "2027-08-30"
      },
      "KW": {
        "year": "2026-2027",
        "semesters": 2,
        "events": [
          {
            "id": "kw-staff-start",
            "nameAr": "بدء دوام جميع العاملين",
            "nameEn": "All staff start",
            "type": "teachers",
            "start": "2026-09-06",
            "end": "2026-09-06",
            "audience": "teachers",
            "source": "KW-1;KW-2"
          },
          {
            "id": "kw-grade1-start",
            "nameAr": "بدء دوام الصف الأول الابتدائي",
            "nameEn": "Grade 1 starts",
            "type": "term",
            "start": "2026-09-13",
            "end": "2026-09-13",
            "audience": "students",
            "source": "KW-1"
          },
          {
            "id": "kw-term1",
            "nameAr": "الفصل الدراسي الأول (باقي الصفوف)",
            "nameEn": "Semester 1 (other grades)",
            "type": "term",
            "start": "2026-09-14",
            "end": "2027-01-21",
            "audience": "students",
            "note": "end = آخر يوم دوام للعاملين؛ ينتهي الطلبة بحسب الصف والاختبارات",
            "source": "KW-1"
          },
          {
            "id": "kw-kg-start",
            "nameAr": "بدء دوام رياض الأطفال",
            "nameEn": "Kindergarten starts",
            "type": "term",
            "start": "2026-09-16",
            "end": "2026-09-16",
            "audience": "students",
            "source": "KW-1"
          },
          {
            "id": "kw-term1-exams",
            "nameAr": "اختبارات نهاية الفصل الأول",
            "nameEn": "Semester 1 final exams",
            "type": "exams",
            "start": "2026-12-20",
            "end": "2027-01-21",
            "audience": "students",
            "note": "4-5 والمتوسط 20-28/12؛ 10-11 حتى 31/12؛ 12 من 10/1 إلى 21/1",
            "source": "KW-1"
          },
          {
            "id": "kw-midyear",
            "nameAr": "إجازة منتصف العام الدراسي",
            "nameEn": "Mid-year break",
            "type": "break",
            "start": "2027-01-24",
            "end": "2027-02-04",
            "returnDate": "2027-02-07",
            "audience": "all",
            "source": "KW-1"
          },
          {
            "id": "kw-term2",
            "nameAr": "الفصل الدراسي الثاني",
            "nameEn": "Semester 2",
            "type": "term",
            "start": "2027-02-07",
            "end": "2027-07-01",
            "audience": "all",
            "note": "end = آخر يوم دوام للعاملين",
            "source": "KW-1"
          },
          {
            "id": "kw-ramadan-leave",
            "nameAr": "إجازة خاصة (آخر شهر رمضان)",
            "nameEn": "Special leave (end of Ramadan)",
            "type": "break",
            "start": "2027-03-01",
            "end": "2027-03-08",
            "audience": "all",
            "note": "النص لجميع العاملين؛ عطلة الطلبة استنتاج؛ عطلة عيد الفطر الرسمية تُعلن لاحقاً",
            "source": "KW-1"
          },
          {
            "id": "kw-term2-exams",
            "nameAr": "اختبارات نهاية الفصل الثاني",
            "nameEn": "Semester 2 final exams",
            "type": "exams",
            "start": "2027-05-23",
            "end": "2027-06-21",
            "audience": "students",
            "note": "4-5 والمتوسط 23-31/5؛ 10-11 حتى 3/6؛ 12 من 31/5 إلى 21/6",
            "source": "KW-1"
          },
          {
            "id": "kw-kg-end",
            "nameAr": "نهاية دوام رياض الأطفال",
            "nameEn": "Kindergarten last day",
            "type": "term",
            "start": "2027-05-27",
            "end": "2027-05-27",
            "audience": "students",
            "source": "KW-1"
          },
          {
            "id": "kw-kg-staff-summer",
            "nameAr": "بدء العطلة الصيفية لهيئة رياض الأطفال",
            "nameEn": "KG staff summer break starts",
            "type": "teachers",
            "start": "2027-06-17",
            "end": "2027-06-17",
            "audience": "teachers",
            "source": "KW-1"
          },
          {
            "id": "kw-staff-summer",
            "nameAr": "العطلة الصيفية للهيئتين التعليمية والإدارية",
            "nameEn": "Teaching/admin staff summer break",
            "type": "teachers",
            "start": "2027-07-01",
            "end": "2027-09-04",
            "audience": "teachers",
            "note": "عدا المكلفين بامتحانات الثانوية؛ end استنتاج من بدء دوام 2027/2028 في 2027-09-05؛ الموجهون من 2027-07-05",
            "source": "KW-1"
          }
        ],
        "weekend": [
          5,
          6
        ]
      },
      "QA": {
        "year": "2026-2027",
        "semesters": 2,
        "events": [
          {
            "id": "qa-staff-start",
            "nameAr": "بدء دوام الموظفين",
            "nameEn": "Staff start",
            "type": "teachers",
            "start": "2026-08-23",
            "end": "2026-08-23",
            "audience": "teachers",
            "source": "QA-2;QA-3"
          },
          {
            "id": "qa-term1",
            "nameAr": "الفصل الدراسي الأول",
            "nameEn": "Semester 1",
            "type": "term",
            "start": "2026-08-30",
            "end": "2026-12-17",
            "audience": "students",
            "note": "end استنتاج (الخميس قبل بدء العطلة 20/12)",
            "source": "QA-2;QA-3;QA-4"
          },
          {
            "id": "qa-midterm-exams-1",
            "nameAr": "اختبارات منتصف الفصل الأول",
            "nameEn": "Semester 1 mid-term exams",
            "type": "exams",
            "start": "2026-10-13",
            "end": "2026-10-22",
            "audience": "students",
            "source": "QA-2"
          },
          {
            "id": "qa-midterm-break",
            "nameAr": "عطلة منتصف الفصل الأول",
            "nameEn": "Semester 1 mid-term break",
            "type": "break",
            "start": "2026-10-25",
            "end": "2026-10-29",
            "returnDate": "2026-11-01",
            "audience": "all",
            "source": "QA-2;QA-3"
          },
          {
            "id": "qa-term1-exams",
            "nameAr": "اختبارات نهاية الفصل الأول",
            "nameEn": "Semester 1 final exams",
            "type": "exams",
            "start": "2026-12-06",
            "end": "2026-12-15",
            "audience": "students",
            "source": "QA-2;QA-3"
          },
          {
            "id": "qa-winter",
            "nameAr": "عطلة منتصف العام",
            "nameEn": "Mid-year (winter) break",
            "type": "break",
            "start": "2026-12-20",
            "end": "2027-01-03",
            "returnDate": "2027-01-04",
            "audience": "students",
            "note": "الموظفون يعودون 2027-01-03",
            "source": "QA-1;QA-2;QA-3"
          },
          {
            "id": "qa-term2",
            "nameAr": "الفصل الدراسي الثاني",
            "nameEn": "Semester 2",
            "type": "term",
            "start": "2027-01-04",
            "end": "2027-06-17",
            "audience": "students",
            "note": "end = آخر اختبار منشور؛ آخر يوم دوام للطلبة غير منشور",
            "source": "QA-2;QA-3"
          },
          {
            "id": "qa-midterm-exams-2",
            "nameAr": "اختبارات منتصف الفصل الثاني",
            "nameEn": "Semester 2 mid-term exams",
            "type": "exams",
            "start": "2027-03-21",
            "end": "2027-03-30",
            "audience": "students",
            "source": "QA-2"
          },
          {
            "id": "qa-long-weekend",
            "nameAr": "عطلة نهاية أسبوع مطولة",
            "nameEn": "Extended weekend",
            "type": "holiday",
            "start": "2027-03-31",
            "end": "2027-04-01",
            "returnDate": "2027-04-04",
            "audience": "all",
            "source": "QA-1;QA-2;QA-3"
          },
          {
            "id": "qa-term2-exams",
            "nameAr": "اختبارات نهاية الفصل الثاني",
            "nameEn": "Semester 2 final exams",
            "type": "exams",
            "start": "2027-06-01",
            "end": "2027-06-17",
            "audience": "students",
            "source": "QA-2;QA-3"
          },
          {
            "id": "qa-staff-leave",
            "nameAr": "إجازة نهاية العام للموظفين",
            "nameEn": "Staff end-of-year leave",
            "type": "teachers",
            "start": "2027-06-27",
            "end": "2027-08-19",
            "returnDate": "2027-08-22",
            "audience": "teachers",
            "source": "QA-2"
          }
        ],
        "weekend": [
          5,
          6
        ]
      },
      "OM": {
        "year": "2026-2027",
        "semesters": 2,
        "events": [
          {
            "id": "om-staff-start",
            "nameAr": "بدء دوام الهيئة التعليمية",
            "nameEn": "Teaching staff start",
            "type": "teachers",
            "start": "2026-08-30",
            "end": "2026-08-30",
            "audience": "teachers",
            "source": "OM-1"
          },
          {
            "id": "om-term1",
            "nameAr": "الفصل الدراسي الأول",
            "nameEn": "Semester 1",
            "type": "term",
            "start": "2026-09-06",
            "end": "2026-12-30",
            "audience": "students",
            "note": "ينتهي 2026-12-17 للصفوف 5-12 و2026-12-30 للصفوف 1-4",
            "source": "OM-1;OM-2;OM-3"
          },
          {
            "id": "om-national-day",
            "nameAr": "عطلة العيد الوطني",
            "nameEn": "National Day holiday",
            "type": "holiday",
            "start": "2026-11-25",
            "end": "2026-11-26",
            "audience": "all",
            "note": "عطلة رسمية عامة؛ انطباقها على المدارس استنتاج",
            "source": "OM-4"
          },
          {
            "id": "om-term1-exams",
            "nameAr": "امتحانات نهاية الفصل الأول (5-11)",
            "nameEn": "Semester 1 final exams (grades 5-11)",
            "type": "exams",
            "start": "2026-12-20",
            "end": "2027-01-21",
            "audience": "students",
            "source": "OM-1"
          },
          {
            "id": "om-midyear",
            "nameAr": "عطلة ما بين الفصلين (تقديرية)",
            "nameEn": "Break between terms (estimated)",
            "type": "break",
            "start": "2027-01-22",
            "end": "2027-01-30",
            "returnDate": "2027-01-31",
            "audience": "all",
            "note": "مستنتجة من انتهاء امتحانات الفصل الأول وبدء الفصل الثاني",
            "source": "OM-1"
          },
          {
            "id": "om-term2",
            "nameAr": "الفصل الدراسي الثاني",
            "nameEn": "Semester 2",
            "type": "term",
            "start": "2027-01-31",
            "end": "2027-07-13",
            "audience": "all",
            "source": "OM-1"
          },
          {
            "id": "om-term2-exams",
            "nameAr": "امتحانات الفصل الثاني ودبلوم التعليم العام",
            "nameEn": "Semester 2 and diploma exams",
            "type": "exams",
            "start": "2027-06-01",
            "end": "2027-07-13",
            "audience": "students",
            "source": "OM-1"
          }
        ],
        "weekend": [
          5,
          6
        ]
      },
      "BH": {
        "year": "2026-2027",
        "semesters": 2,
        "events": [
          {
            "id": "bh-staff-start",
            "nameAr": "عودة الهيئات التعليمية والإدارية",
            "nameEn": "Staff return",
            "type": "teachers",
            "start": "2026-09-01",
            "end": "2026-09-01",
            "audience": "teachers",
            "source": "BH-2"
          },
          {
            "id": "bh-term1",
            "nameAr": "الفصل الدراسي الأول",
            "nameEn": "Semester 1",
            "type": "term",
            "start": "2026-09-03",
            "end": "2027-01-14",
            "audience": "students",
            "note": "تهيئة 2-3/9؛ نهاية الامتحانات 12 أو 14 يناير (تعارض)",
            "source": "BH-1;BH-2;BH-3"
          },
          {
            "id": "bh-term1-exams",
            "nameAr": "امتحانات الفصل الأول",
            "nameEn": "Semester 1 exams",
            "type": "exams",
            "start": "2026-12-21",
            "end": "2027-01-12",
            "audience": "students",
            "note": "مقال يونيو: حتى 2027-01-14",
            "source": "BH-1;BH-2"
          },
          {
            "id": "bh-midyear",
            "nameAr": "إجازة منتصف العام الدراسي",
            "nameEn": "Mid-year break",
            "type": "break",
            "start": "2027-01-17",
            "end": "2027-01-28",
            "returnDate": "2027-01-31",
            "audience": "all",
            "source": "BH-1;BH-5"
          },
          {
            "id": "bh-term2",
            "nameAr": "الفصل الدراسي الثاني",
            "nameEn": "Semester 2",
            "type": "term",
            "start": "2027-01-31",
            "end": "2027-06-30",
            "audience": "students",
            "source": "BH-1;BH-2"
          },
          {
            "id": "bh-eid-fitr",
            "nameAr": "عطلة عيد الفطر (متوقعة)",
            "nameEn": "Eid al-Fitr (expected)",
            "type": "holiday",
            "start": "2027-03-09",
            "end": "2027-03-11",
            "audience": "all",
            "note": "مرتبطة برؤية الهلال",
            "source": "BH-2"
          },
          {
            "id": "bh-term2-exams",
            "nameAr": "امتحانات الفصل الثاني",
            "nameEn": "Semester 2 exams",
            "type": "exams",
            "start": "2027-05-03",
            "end": "2027-05-27",
            "audience": "students",
            "source": "BH-1;BH-2"
          },
          {
            "id": "bh-summer",
            "nameAr": "بداية الإجازة الصيفية للطلبة",
            "nameEn": "Student summer break starts",
            "type": "break",
            "start": "2027-07-01",
            "end": "2027-07-01",
            "audience": "students",
            "note": "تاريخ النهاية غير منشور",
            "source": "BH-1"
          }
        ],
        "weekend": [
          5,
          6
        ]
      }
    },
    "fx": {
      "law": "أسعار الصرف إلى الدرهم عبر الدولار: الريال السعودي 3.75 والريال القطري 3.64 والريال العُماني 0.3845 والدينار البحريني 0.376 لكل دولار (أسعار ربط ثابتة)، والدرهم 3.6725، والدينار الكويتي (سلة عملات) بمتوسط أكتوبر 2026 كما نشرته مدونة AllRatesToday: 0.30810 لكل دولار",
      "asOf": "2026-10",
      "usdAed": 3.6725,
      "aedPer": {
        "AED": 1,
        "SAR": 0.979333,
        "QAR": 1.008929,
        "OMR": 9.551365,
        "BHD": 9.767287,
        "KWD": 11.919834
      }
    }
  },
  "qa": {
    "currency": "QAR",
    "eos": {
      "law": "قانون العمل القطري رقم 14 لسنة 2004، المادة 54 (آخر تعديل للقانون 18/2020 لم يمس المادتين 54 و61)",
      "daysPerYear": 21,
      "minServiceYears": 1,
      "daysPerMonth": 30,
      "wageBasis": "الأجر الأساسي الأخير",
      "forfeitArticle": "61",
      "paymentRule": "قبل نهاية اليوم التالي لانتهاء العقد (المادة 67)"
    },
    "annualLeave": {
      "law": "قانون العمل القطري 14/2004 المواد 8 و72 و79 و80 و81",
      "daysPerYear": 21,
      "daysPerYearAfterFive": 28,
      "afterYears": 5,
      "eligibilityMonths": 12,
      "carryOverMaxFraction": 0.5,
      "daysPerMonth": 30,
      "wageBasis": "basic"
    },
    "sickLeave": {
      "law": "قانون العمل القطري 14/2004 المادتان 82 و72",
      "minServiceMonths": 3,
      "maxDays": 84,
      "tiers": [
        {
          "days": 14,
          "frac": 1
        },
        {
          "days": 28,
          "frac": 0.5
        },
        {
          "days": 42,
          "frac": 0
        }
      ],
      "daysPerMonth": 30,
      "wageBasis": "basic"
    },
    "pension": {
      "law": "قانون التأمينات الاجتماعية (القانون 1/2022، نافذ 3/1/2023) المواد 11 و12 و20 و24 و29 و30 و34 و35 و36 و42 و82 و83، وقرار مجلس الوزراء 11/2024",
      "divisor": 30,
      "salaryCap": 100000,
      "housingCap": 6000,
      "housingMinYears": 15,
      "minYears": 25,
      "minActualYears": 20,
      "resignMinAge": 50,
      "retirementAge": 60,
      "refAgeMale": 60,
      "refAgeFemale": 55,
      "reductionResign": 0.025,
      "reductionDisciplinary": 0.03,
      "privateAvgYears": 3,
      "privateAvgCap": 1.3,
      "minPensionGov": 15000,
      "employeeRate": 0.07,
      "employerRate": 0.14,
      "lumpCapOfEmployeeShare": 1.5,
      "legacyFullFrom": 20,
      "legacyFullYears": 30,
      "legacyPartialFrom": 15,
      "legacyPartialAdd": 10,
      "transitional": [
        [
          1983,
          42,
          12,
          17
        ],
        [
          1984,
          44,
          14,
          19
        ],
        [
          1985,
          46,
          16,
          21
        ],
        [
          1986,
          48,
          18,
          23
        ],
        [
          1987,
          50,
          20,
          25
        ]
      ]
    },
    "overtime": {
      "law": "قانون العمل القطري 14/2004 المواد 73–78",
      "basis": "basic",
      "divisor": 240,
      "divisorAlt": 208,
      "day": 1.25,
      "night": 1.5,
      "nightFrom": 21,
      "nightTo": 3,
      "rest": 2.5,
      "restSwap": true,
      "holiday": 1.25,
      "holidayNight": 1.5,
      "hoursPerDay": 8,
      "hoursPerWeek": 48,
      "maxTotalDaily": 10,
      "ramadanDaily": 6,
      "ramadanWeekly": 36,
      "ramadanAll": true
    },
    "notice": {
      "law": "قانون العمل القطري 14/2004 المادة 49 (معدلة بالقانون 18/2020) والمادة 50",
      "monthsUpTo": 1,
      "monthsOver": 2,
      "thresholdYears": 2,
      "basis": "basic",
      "daysPerMonth": 30
    },
    "overstay": {
      "law": "القانون 21/2015 بشأن دخول وخروج الوافدين وإقامتهم (م10 وم40 وم42)، وتصريح إدارة جوازات المطار (16/6/2026)",
      "lastReview": "2026-11-03",
      "types": {
        "cancelled": {
          "grace": 14,
          "graceBefore": 30,
          "perDay": 10,
          "cap": 0
        },
        "visit": {
          "grace": 0,
          "perDay": 200,
          "cap": 0,
          "capReported": 12000
        },
        "notCompleted": {
          "grace": 30,
          "perDay": 10,
          "cap": 6000
        }
      }
    },
    "holidays": {
      "law": "القانون 14/2004 م74 وم78، وإعلانات وزارة العمل",
      "lastReview": "2026-11-03",
      "items": [
        {
          "id": "sportDay",
          "ar": "اليوم الرياضي للدولة",
          "en": "National Sport Day",
          "days": 1,
          "d2026": [],
          "d2027": [
            "2027-02-09"
          ],
          "hijri": 0,
          "official2026": 0,
          "official2027": 0
        },
        {
          "id": "eidAlFitr",
          "ar": "عيد الفطر",
          "en": "Eid al-Fitr",
          "days": 3,
          "d2026": [],
          "d2027": [
            "2027-03-09",
            "2027-03-10",
            "2027-03-11"
          ],
          "alt2027": [
            "2027-03-10",
            "2027-03-11",
            "2027-03-13"
          ],
          "hijri": 1,
          "official2026": 0,
          "official2027": 0
        },
        {
          "id": "eidAlAdha",
          "ar": "عيد الأضحى",
          "en": "Eid al-Adha",
          "days": 3,
          "d2026": [],
          "d2027": [
            "2027-05-16",
            "2027-05-17",
            "2027-05-18"
          ],
          "alt2027": [
            "2027-05-17",
            "2027-05-18",
            "2027-05-19"
          ],
          "hijri": 1,
          "official2026": 0,
          "official2027": 0
        },
        {
          "id": "nationalDay",
          "ar": "اليوم الوطني",
          "en": "National Day",
          "days": 1,
          "d2026": [
            "2026-12-18"
          ],
          "d2027": [
            "2027-12-18"
          ],
          "hijri": 0,
          "official2026": 1,
          "official2027": 1
        }
      ],
      "workPay": {
        "multiplier": 1.25,
        "nightMultiplier": 1.5,
        "nightFromHour": 21,
        "nightToHour": 3,
        "substituteDay": 0,
        "wageBasis": 1,
        "hourlyDivisor": 240,
        "weekendOverlapCompDay": -1
      },
      "employerSetDays": 3
    },
    "maternity": {
      "law": "قانون العمل 14/2004 المواد 96–98",
      "lastReview": "2026-11-03",
      "days": 50,
      "prenatalMax": 15,
      "postnatalMin": 35,
      "serviceMinMonths": 12,
      "extra": {
        "type": "medical",
        "days": 60
      },
      "nursing": [
        {
          "from": "leaveEnd",
          "months": 12,
          "hours": 1
        }
      ],
      "paternityDays": 0,
      "payer": "employer"
    },
    "contrib": {
      "law": "قانون التأمينات الاجتماعية 1/2022 (نافذ 3/1/2023)",
      "lastReview": "2026-11-03",
      "employee": 0.07,
      "employer": 0.14,
      "housingCap": 6000,
      "max": 100000
    },
    "recruitCost": {
      "law": "قرار وزير التجارة والصناعة 1/2022 (سقوف الاستقدام)؛ قرار وزير العمل 61/2026 (الضمان 9 أشهر)",
      "lastReview": "2026-11-03",
      "caps": {
        "ID": 17000,
        "LK": 16000,
        "PH": 15000,
        "BD": 14000,
        "IN": 14000,
        "KE": 9000,
        "ET": 9000
      },
      "capsDate": "2022-01-24",
      "depositPct": 50,
      "preliminaryMonths": 3,
      "additionalMonths": 6,
      "deductionPctPerMonth": 15,
      "refundDecisionEffective": "2026-10-26",
      "minWage": {
        "basic": 1000,
        "housing": 500,
        "food": 300
      }
    },
    "civilScale": {
      "law": "قانون الموارد البشرية المدنية 15/2016 (الجدول 1، ترجمة غير رسمية)، والقانون 25/2025 وقرار مجلس الوزراء 34/2025 (البدلات والعلاوة)",
      "lastReview": "2026-11-03",
      "label": "جدول القانون 15/2016 — ثقة متوسطة",
      "grades": [
        {
          "id": "excellent",
          "nameAr": "الممتازة",
          "nameEn": "Excellent",
          "start": 43000,
          "increment": 1000,
          "max": 50000,
          "steps": [
            43000,
            44000,
            45000,
            46000,
            47000,
            48000,
            49000,
            50000
          ],
          "socialMarried": 6400,
          "socialSingle": 4000,
          "housingMarried": 6000,
          "housingSingle": 3500
        },
        {
          "id": "special",
          "nameAr": "الخاصة",
          "nameEn": "Special",
          "start": 35000,
          "increment": 1000,
          "max": 45000,
          "steps": [
            35000,
            36000,
            37000,
            38000,
            39000,
            40000,
            41000,
            42000,
            43000,
            44000,
            45000
          ],
          "socialMarried": 6400,
          "socialSingle": 4000,
          "housingMarried": 6000,
          "housingSingle": 3500
        },
        {
          "id": "1",
          "nameAr": "الأولى",
          "nameEn": "Grade 1",
          "start": 27200,
          "increment": 1000,
          "max": 37000,
          "steps": [
            27200,
            28200,
            29200,
            30200,
            31200,
            32200,
            33200,
            34200,
            35200,
            36200,
            37000
          ],
          "socialMarried": 6400,
          "socialSingle": 4000,
          "housingMarried": 6000,
          "housingSingle": 3500
        },
        {
          "id": "2",
          "nameAr": "الثانية",
          "nameEn": "Grade 2",
          "start": 21600,
          "increment": 800,
          "max": 30400,
          "steps": [
            21600,
            22400,
            23200,
            24000,
            24800,
            25600,
            26400,
            27200,
            28000,
            28800,
            29600,
            30400
          ],
          "socialMarried": 6400,
          "socialSingle": 4000,
          "housingMarried": 4000,
          "housingSingle": 2500
        },
        {
          "id": "3",
          "nameAr": "الثالثة",
          "nameEn": "Grade 3",
          "start": 19200,
          "increment": 800,
          "max": 27200,
          "steps": [
            19200,
            20000,
            20800,
            21600,
            22400,
            23200,
            24000,
            24800,
            25600,
            26400,
            27200
          ],
          "socialMarried": 6400,
          "socialSingle": 4000,
          "housingMarried": 4000,
          "housingSingle": 2500
        },
        {
          "id": "4",
          "nameAr": "الرابعة",
          "nameEn": "Grade 4",
          "start": 16000,
          "increment": 800,
          "max": 22400,
          "steps": [
            16000,
            16800,
            17600,
            18400,
            19200,
            20000,
            20800,
            21600,
            22400
          ],
          "socialMarried": 6400,
          "socialSingle": 4000,
          "housingMarried": 4000,
          "housingSingle": 2500
        },
        {
          "id": "5",
          "nameAr": "الخامسة",
          "nameEn": "Grade 5",
          "start": 14400,
          "increment": 600,
          "max": 19500,
          "steps": [
            14400,
            15000,
            15600,
            16200,
            16800,
            17400,
            18000,
            18600,
            19200,
            19500
          ],
          "socialMarried": 6400,
          "socialSingle": 4000,
          "housingMarried": 4000,
          "housingSingle": 2500
        },
        {
          "id": "6",
          "nameAr": "السادسة",
          "nameEn": "Grade 6",
          "start": 12800,
          "increment": 600,
          "max": 17600,
          "steps": [
            12800,
            13400,
            14000,
            14600,
            15200,
            15800,
            16400,
            17000,
            17600
          ],
          "socialMarried": 6400,
          "socialSingle": 4000,
          "housingMarried": 4000,
          "housingSingle": 2500
        },
        {
          "id": "7",
          "nameAr": "السابعة",
          "nameEn": "Grade 7",
          "start": 9600,
          "increment": 600,
          "max": 14400,
          "steps": [
            9600,
            10200,
            10800,
            11400,
            12000,
            12600,
            13200,
            13800,
            14400
          ],
          "socialMarried": 6400,
          "socialSingle": 4000,
          "housingMarried": 4000,
          "housingSingle": 2500
        },
        {
          "id": "8",
          "nameAr": "الثامنة",
          "nameEn": "Grade 8",
          "start": 8800,
          "increment": 400,
          "max": 12000,
          "steps": [
            8800,
            9200,
            9600,
            10000,
            10400,
            10800,
            11200,
            11600,
            12000
          ],
          "socialMarried": 4000,
          "socialSingle": 2560,
          "housingMarried": 3000,
          "housingSingle": 1500
        },
        {
          "id": "9",
          "nameAr": "التاسعة",
          "nameEn": "Grade 9",
          "start": 7200,
          "increment": 400,
          "max": 10400,
          "steps": [
            7200,
            7600,
            8000,
            8400,
            8800,
            9200,
            9600,
            10000,
            10400
          ],
          "socialMarried": 4000,
          "socialSingle": 2560,
          "housingMarried": 3000,
          "housingSingle": 1500
        },
        {
          "id": "10",
          "nameAr": "العاشرة",
          "nameEn": "Grade 10",
          "start": 5600,
          "increment": 400,
          "max": 8800,
          "steps": [
            5600,
            6000,
            6400,
            6800,
            7200,
            7600,
            8000,
            8400,
            8800
          ],
          "socialMarried": 4000,
          "socialSingle": 2560,
          "housingMarried": 3000,
          "housingSingle": 1500
        },
        {
          "id": "11",
          "nameAr": "الحادية عشرة",
          "nameEn": "Grade 11",
          "start": 4800,
          "increment": 200,
          "max": 7200,
          "steps": [
            4800,
            5000,
            5200,
            5400,
            5600,
            5800,
            6000,
            6200,
            6400,
            6600,
            6800,
            7000,
            7200
          ],
          "socialMarried": 4000,
          "socialSingle": 2560,
          "housingMarried": 3000,
          "housingSingle": 1500
        },
        {
          "id": "12",
          "nameAr": "الثانية عشرة",
          "nameEn": "Grade 12",
          "start": 4160,
          "increment": 200,
          "max": 5600,
          "steps": [
            4160,
            4360,
            4560,
            4760,
            4960,
            5160,
            5360,
            5560,
            5600
          ],
          "socialMarried": 4000,
          "socialSingle": 2560,
          "housingMarried": 3000,
          "housingSingle": 1500
        }
      ],
      "fixed": {
        "undersecretary": 65000,
        "assistantUndersecretary": 55000
      },
      "incrementPct": {
        "exceptional": 1.5,
        "exceeds": 1.25,
        "meets": 1,
        "below": 0.75,
        "weak": 0
      }
    },
    "fuel": {
      "law": "قطر للطاقة — أسعار الوقود الشهرية للتر، تُعلن في آخر يوم من الشهر السابق وتنشرها وكالة الأنباء القطرية (قنا)",
      "lastReview": "2027-01-01",
      "current": "2027-01",
      "keys": [
        "premium91",
        "super95",
        "diesel"
      ],
      "months": {
        "2026-01": {
          "premium91": 1.95,
          "super95": 2,
          "diesel": 2
        },
        "2026-02": {
          "premium91": 1.8,
          "super95": 1.85,
          "diesel": 1.9
        },
        "2026-03": {
          "premium91": 1.85,
          "super95": 1.9,
          "diesel": 2.05
        },
        "2026-04": {
          "premium91": 1.85,
          "super95": 2.05,
          "diesel": 2.05
        },
        "2026-05": {
          "premium91": 1.9,
          "super95": 2.1,
          "diesel": 2.05
        },
        "2026-06": {
          "premium91": 2,
          "super95": 2.1,
          "diesel": 2.05
        },
        "2026-07": {
          "premium91": 2.05,
          "super95": 2.1,
          "diesel": 2.05
        },
        "2026-08": {
          "premium91": 2,
          "super95": 2.1,
          "diesel": 2.05
        },
        "2026-09": {
          "premium91": 2,
          "super95": 2.1,
          "diesel": 2.05
        },
        "2026-10": {
          "premium91": 1.95,
          "super95": 2.1,
          "diesel": 2.05
        },
        "2026-11": {
          "premium91": 1.95,
          "super95": 2.1,
          "diesel": 2.05
        },
        "2026-12": {
          "premium91": 2.05,
          "super95": 2.1,
          "diesel": 2.05
        },
        "2027-01": {
          "premium91": 2,
          "super95": 2.1,
          "diesel": 2.05
        }
      }
    }
  },
  "kw": {
    "currency": "KWD",
    "eos": {
      "law": "القانون رقم 6 لسنة 2010 في شأن العمل في القطاع الأهلي، المواد 51 و52 و53",
      "firstYears": 5,
      "daysFirst": 15,
      "monthsAfter": 1,
      "capMonths": 18,
      "divisor": 26,
      "divisorAlt": 30,
      "wageBasis": "آخر أجر شامل البدلات والعلاوات الدورية (المادتان 55 و62)",
      "resignation": [
        {
          "minYears": 0,
          "maxYears": 3,
          "fraction": 0
        },
        {
          "minYears": 3,
          "maxYears": 5,
          "fraction": 0.5
        },
        {
          "minYears": 5,
          "maxYears": 10,
          "fraction": 0.6666666667
        },
        {
          "minYears": 10,
          "maxYears": null,
          "fraction": 1
        }
      ],
      "marriageWindowMonths": 12,
      "forfeitArticle": "41/أ"
    },
    "annualLeave": {
      "law": "القانون الكويتي 6/2010 المادة 70 (بالقانون 85/2017) والمواد 55 و62 و67 و71–74",
      "daysPerYear": 30,
      "workingDays": true,
      "eligibilityMonths": 6,
      "carryOverMaxYears": 2,
      "daysPerMonth": 26,
      "daysPerMonthAlt": 30,
      "wageBasis": "total"
    },
    "sickLeave": {
      "law": "القانون الكويتي 6/2010 المادة 69",
      "minServiceMonths": 0,
      "maxDays": 75,
      "tiers": [
        {
          "days": 15,
          "frac": 1
        },
        {
          "days": 10,
          "frac": 0.75
        },
        {
          "days": 10,
          "frac": 0.5
        },
        {
          "days": 10,
          "frac": 0.25
        },
        {
          "days": 30,
          "frac": 0
        }
      ],
      "daysPerMonth": 30,
      "daysPerMonthAlt": 26,
      "wageBasis": "total"
    },
    "pension": {
      "law": "قانون التأمينات الاجتماعية 61/1976 وتعديلاته (قانون التقاعد المبكر 2019، وقانون 2022، وقرار وزير المالية 6/2023 بالحد الأدنى)، والقانون 110/2014 (المكافأة المالية)",
      "basicWageCap": 1500,
      "supplementaryBand": 1250,
      "minServiceYears": 15,
      "normalAgeMen": 55,
      "normalAgeWomen": 50,
      "maxEarlyYears": 5,
      "earlyReductionPermanent": [
        0.25,
        0.2,
        0.15,
        0.1,
        0.05
      ],
      "earlyReductionTemporary": [
        0.1,
        0.08,
        0.06,
        0.04,
        0.02
      ],
      "temporaryMinServiceMen": 30,
      "temporaryMinServiceWomen": 25,
      "temporaryEndsAgeMen": 65,
      "temporaryEndsAgeWomen": 60,
      "noReductionServiceMen": 35,
      "noReductionServiceWomen": 30,
      "accrualBase": 0.65,
      "accrualBaseYears": 15,
      "accrualPerYear": 0.02,
      "maxPct": 0.95,
      "maxServiceYears": 30,
      "minPensionSingleOrWoman": 1010,
      "minPensionMarriedNoChildren": 1126,
      "minPensionByChildren": [
        1196,
        1265,
        1335,
        1405,
        1475,
        1545,
        1615
      ],
      "annualIncrease": 20,
      "annualIncreaseMonth": 8,
      "gratuityTierYears": [
        5,
        5,
        5
      ],
      "gratuityTierRates": [
        0.1,
        0.12,
        0.15,
        0.2
      ],
      "remunerationCapYears": [
        18,
        19,
        20,
        21
      ],
      "remunerationMinContribMonths": 24
    },
    "overtime": {
      "law": "قانون العمل الكويتي 6/2010 المواد 64–68 و55",
      "basis": "total",
      "divisor": 208,
      "divisorAlt": 240,
      "day": 1.25,
      "night": null,
      "rest": 1.5,
      "restSubstitute": true,
      "holiday": 2,
      "holidaySubstitute": true,
      "hoursPerDay": 8,
      "hoursPerWeek": 48,
      "maxOtDaily": 2,
      "maxOtDaysWeek": 3,
      "maxOtDaysYear": 90,
      "maxOtHoursYear": 180,
      "ramadanWeekly": 36,
      "ramadanAll": true
    },
    "notice": {
      "law": "قانون العمل الكويتي 6/2010 المادة 44",
      "monthlyMonths": 3,
      "otherMonths": 1,
      "basis": "total",
      "daysPerMonth": 30,
      "jobSearchDaysWeek": 1
    },
    "overstay": {
      "law": "المرسوم بقانون 114/2024 في شأن إقامة الأجانب (نافذ 5/1/2025) ولائحته التنفيذية (نافذة 23/12/2025)",
      "lastReview": "2026-11-03",
      "types": {
        "residence": {
          "grace": 0,
          "tiers": [
            {
              "upTo": 30,
              "perDay": 2
            },
            {
              "upTo": 0,
              "perDay": 4
            }
          ],
          "cap": 1200
        },
        "domestic": {
          "grace": 0,
          "tiers": [
            {
              "upTo": 0,
              "perDay": 2
            }
          ],
          "cap": 600
        },
        "visit": {
          "grace": 0,
          "tiers": [
            {
              "upTo": 0,
              "perDay": 10
            }
          ],
          "cap": 2000
        },
        "temporary": {
          "grace": 0,
          "tiers": [
            {
              "upTo": 30,
              "perDay": 2
            },
            {
              "upTo": 0,
              "perDay": 4
            }
          ],
          "cap": 1200
        },
        "newborn": {
          "graceMonths": 4,
          "tiers": [
            {
              "upTo": 30,
              "perDay": 2
            },
            {
              "upTo": 0,
              "perDay": 4
            }
          ],
          "cap": 2000
        }
      },
      "departureNoticePerMonth": 10,
      "measuresFrom": "2026-02-28"
    },
    "holidays": {
      "law": "القانون 6/2010 م68",
      "lastReview": "2026-11-03",
      "items": [
        {
          "id": "newYear",
          "ar": "رأس السنة الميلادية",
          "en": "New Year's Day",
          "days": 1,
          "d2026": [],
          "d2027": [
            "2027-01-01"
          ],
          "hijri": 0,
          "official2026": 0,
          "official2027": 1
        },
        {
          "id": "israMiraj",
          "ar": "الإسراء والمعراج",
          "en": "Isra and Mi'raj",
          "days": 1,
          "d2026": [],
          "d2027": [
            "2027-01-05",
            "2027-12-25"
          ],
          "alt2027": [
            "2027-01-06",
            "2027-12-26"
          ],
          "hijri": 1,
          "official2026": 0,
          "official2027": 0
        },
        {
          "id": "nationalDay",
          "ar": "اليوم الوطني",
          "en": "National Day",
          "days": 1,
          "d2026": [],
          "d2027": [
            "2027-02-25"
          ],
          "hijri": 0,
          "official2026": 0,
          "official2027": 1
        },
        {
          "id": "liberationDay",
          "ar": "يوم التحرير",
          "en": "Liberation Day",
          "days": 1,
          "d2026": [],
          "d2027": [
            "2027-02-26"
          ],
          "hijri": 0,
          "official2026": 0,
          "official2027": 1
        },
        {
          "id": "eidAlFitr",
          "ar": "عيد الفطر",
          "en": "Eid al-Fitr",
          "days": 3,
          "d2026": [],
          "d2027": [
            "2027-03-09",
            "2027-03-10",
            "2027-03-11"
          ],
          "alt2027": [
            "2027-03-10",
            "2027-03-11",
            "2027-03-12"
          ],
          "hijri": 1,
          "official2026": 0,
          "official2027": 0
        },
        {
          "id": "arafat",
          "ar": "وقفة عرفة",
          "en": "Arafat Day",
          "days": 1,
          "d2026": [],
          "d2027": [
            "2027-05-15"
          ],
          "alt2027": [
            "2027-05-16"
          ],
          "hijri": 1,
          "official2026": 0,
          "official2027": 0
        },
        {
          "id": "eidAlAdha",
          "ar": "عيد الأضحى",
          "en": "Eid al-Adha",
          "days": 3,
          "d2026": [],
          "d2027": [
            "2027-05-16",
            "2027-05-17",
            "2027-05-18"
          ],
          "alt2027": [
            "2027-05-17",
            "2027-05-18",
            "2027-05-19"
          ],
          "hijri": 1,
          "official2026": 0,
          "official2027": 0
        },
        {
          "id": "hijriNewYear",
          "ar": "رأس السنة الهجرية",
          "en": "Islamic New Year",
          "days": 1,
          "d2026": [],
          "d2027": [
            "2027-06-06"
          ],
          "hijri": 1,
          "official2026": 0,
          "official2027": 0
        },
        {
          "id": "mawlid",
          "ar": "المولد النبوي",
          "en": "Prophet's Birthday",
          "days": 1,
          "d2026": [],
          "d2027": [
            "2027-08-14"
          ],
          "alt2027": [
            "2027-08-15"
          ],
          "hijri": 1,
          "official2026": 0,
          "official2027": 0
        }
      ],
      "workPay": {
        "multiplier": 2,
        "multiplierAlt": 1,
        "substituteDay": 1,
        "substituteMode": 3,
        "wageBasis": 2,
        "dailyDivisor": 26,
        "dailyDivisorAlt": 30,
        "weekendOverlapCompDay": -1
      }
    },
    "labourSupport": {
      "law": "القانون 19/2000 المعدل بالقانون 32/2003 وقرار مجلس الوزراء 391/2001 وتعديلاته",
      "lastReview": "2026-11-03",
      "fixed": 220,
      "diffPct": 0.25,
      "diffMin": 50,
      "categories": [
        {
          "id": "uniMed",
          "social": [
            190,
            278
          ],
          "qual": 330,
          "total": [
            790,
            898
          ]
        },
        {
          "id": "uniPro",
          "social": [
            190,
            278
          ],
          "qual": 280,
          "total": [
            740,
            848
          ]
        },
        {
          "id": "uniOther",
          "social": [
            190,
            278
          ],
          "qual": 230,
          "total": [
            690,
            798
          ]
        },
        {
          "id": "diploma",
          "social": [
            169,
            250
          ],
          "qual": 190,
          "total": [
            629,
            723
          ]
        },
        {
          "id": "secondaryCourse",
          "social": [
            161,
            242
          ],
          "qual": 140,
          "total": [
            571,
            663
          ]
        },
        {
          "id": "secondary",
          "social": [
            147,
            222
          ],
          "qual": 140,
          "total": [
            557,
            638
          ]
        },
        {
          "id": "intermediateCourse",
          "social": [
            147,
            222
          ],
          "qual": 100,
          "total": [
            517,
            598
          ],
          "disputed": [
            531,
            623
          ]
        },
        {
          "id": "intermediate",
          "social": [
            141,
            216
          ],
          "qual": 100,
          "total": [
            511,
            590
          ]
        },
        {
          "id": "belowIntermediate",
          "social": [
            136,
            211
          ],
          "qual": 50,
          "total": [
            456,
            534
          ],
          "disputed": [
            481,
            573
          ]
        }
      ],
      "perChild": 50,
      "maxChildren": 7,
      "masters": 75,
      "phd": 150,
      "disabilityMild": 50,
      "disabilitySevere": 100,
      "bonusThreshold": 1250,
      "bonusDeduction": 50,
      "payDay": 25
    },
    "maternity": {
      "law": "قانون العمل في القطاع الأهلي 6/2010 المادتان 24 و25",
      "lastReview": "2026-11-03",
      "days": 70,
      "prenatalMax": 69,
      "postnatalMin": 1,
      "serviceMinMonths": 0,
      "extra": {
        "type": "approval",
        "months": 4
      },
      "nursing": [
        {
          "from": "leaveEnd",
          "months": null,
          "hours": 2
        }
      ],
      "paternityDays": 0,
      "payer": "employer"
    },
    "contrib": {
      "law": "قانون التأمينات الاجتماعية 61/1976 والقوانين 128/1992 و101/2013 و110/2014",
      "lastReview": "2026-11-03",
      "basicCap": 1500,
      "totalCap": 2750,
      "privateMin": 230,
      "branches": [
        {
          "id": "basic",
          "employee": 0.05,
          "employer": 0.1,
          "band": "basic"
        },
        {
          "id": "supplementary",
          "employee": 0.05,
          "employer": 0.1,
          "band": "supp"
        },
        {
          "id": "increase",
          "employee": 0.025,
          "employer": 0.01,
          "band": "total"
        },
        {
          "id": "reward",
          "employee": 0.025,
          "employer": 0,
          "band": "basic"
        },
        {
          "id": "unemployment",
          "employee": 0.005,
          "employer": 0.005,
          "band": "total",
          "privateOnly": true
        }
      ]
    },
    "recruitCost": {
      "law": "قرار وزير التجارة 2/2024 (سقف الاستقدام شاملاً التذكرة)؛ القرار الوزاري 2194/2016 (ضمان 6 أشهر)؛ القانون 68/2015 (الحد الأدنى للأجر)",
      "lastReview": "2026-11-03",
      "caps": {
        "asia": 750,
        "africa": 575,
        "privatePassport": 350
      },
      "capsEffective": "2024-01-09",
      "guaranteeMonths": 6,
      "minWage": 75,
      "residenceFrom": "2025-12-23",
      "residence": {
        "kuwaiti": {
          "free": 3,
          "base": 10,
          "extra": [
            50,
            100
          ]
        },
        "expat": {
          "free": 2,
          "base": 50,
          "extra": [
            400,
            500
          ]
        }
      }
    },
    "civilScale": {
      "law": "جدول المرتبات العام لموظفي الدولة الكويتيين (متداول؛ أول المربوط مؤكد جزئياً بجدول المكافأة الخاصة 2012)، وقانون 1992 للعلاوة الاجتماعية وعلاوة الأولاد، وغلاء المعيشة 2008",
      "lastReview": "2026-11-03",
      "label": "جدول متداول — ثقة متوسطة",
      "grades": [
        {
          "id": "mumtaz",
          "group": "leadership",
          "nameAr": "ممتاز",
          "nameEn": "Excellent (top leadership)",
          "start": 790,
          "increment": 0,
          "steps": 1,
          "socialSingle": 448,
          "socialMarried": 448,
          "specialBonus": 198
        },
        {
          "id": "wakil",
          "group": "leadership",
          "nameAr": "وكيل وزارة",
          "nameEn": "Undersecretary",
          "start": 700,
          "increment": 16,
          "steps": 6,
          "socialSingle": 425,
          "socialMarried": 425,
          "specialBonus": 175
        },
        {
          "id": "wakilMusaid",
          "group": "leadership",
          "nameAr": "وكيل وزارة مساعد",
          "nameEn": "Assistant Undersecretary",
          "start": 600,
          "increment": 16,
          "steps": 6,
          "socialSingle": 400,
          "socialMarried": 400,
          "specialBonus": 150
        },
        {
          "id": "A",
          "group": "general",
          "nameAr": "أ",
          "nameEn": "Grade A",
          "start": 520,
          "increment": 12,
          "steps": 6,
          "socialSingle": 268,
          "socialMarried": 368,
          "specialBonus": 130
        },
        {
          "id": "B",
          "group": "general",
          "nameAr": "ب",
          "nameEn": "Grade B",
          "start": 460,
          "increment": 12,
          "steps": 6,
          "socialSingle": 253,
          "socialMarried": 353,
          "specialBonus": 115
        },
        {
          "id": "1",
          "group": "general",
          "nameAr": "الأولى",
          "nameEn": "Grade 1",
          "start": 410,
          "increment": 10,
          "steps": 6,
          "socialSingle": 235,
          "socialMarried": 328,
          "specialBonus": 103
        },
        {
          "id": "2",
          "group": "general",
          "nameAr": "الثانية",
          "nameEn": "Grade 2",
          "start": 360,
          "increment": 10,
          "steps": 6,
          "socialSingle": 222,
          "socialMarried": 315,
          "specialBonus": 90
        },
        {
          "id": "3",
          "group": "general",
          "nameAr": "الثالثة",
          "nameEn": "Grade 3",
          "start": 310,
          "increment": 10,
          "steps": 6,
          "socialSingle": 203,
          "socialMarried": 291,
          "specialBonus": 78
        },
        {
          "id": "4",
          "group": "general",
          "nameAr": "الرابعة",
          "nameEn": "Grade 4",
          "start": 260,
          "increment": 10,
          "steps": 6,
          "socialSingle": 190,
          "socialMarried": 278,
          "specialBonus": 65
        },
        {
          "id": "5",
          "group": "general",
          "nameAr": "الخامسة",
          "nameEn": "Grade 5",
          "start": 200,
          "increment": 8,
          "steps": 6,
          "socialSingle": 169,
          "socialMarried": 250,
          "specialBonus": 50
        },
        {
          "id": "6",
          "group": "general",
          "nameAr": "السادسة",
          "nameEn": "Grade 6",
          "start": 165,
          "increment": 7,
          "steps": 6,
          "socialSingle": 161,
          "socialMarried": 242,
          "specialBonus": 50
        },
        {
          "id": "7",
          "group": "general",
          "nameAr": "السابعة",
          "nameEn": "Grade 7",
          "start": 135,
          "increment": 6,
          "steps": 6,
          "socialSingle": 147,
          "socialMarried": 222,
          "specialBonus": 50
        },
        {
          "id": "8",
          "group": "general",
          "nameAr": "الثامنة",
          "nameEn": "Grade 8",
          "start": 110,
          "increment": 5,
          "steps": 6,
          "socialSingle": 141,
          "socialMarried": 216,
          "specialBonus": 50
        },
        {
          "id": "T1",
          "group": "technicalAux",
          "nameAr": "الفنية المساعدة — الأولى",
          "nameEn": "Technical-aux 1",
          "start": 225,
          "increment": 7,
          "steps": 11,
          "socialSingle": 189,
          "socialMarried": 282,
          "specialBonus": 57
        },
        {
          "id": "T2",
          "group": "technicalAux",
          "nameAr": "الفنية المساعدة — الثانية",
          "nameEn": "Technical-aux 2",
          "start": 165,
          "increment": 6,
          "steps": 11,
          "socialSingle": 167,
          "socialMarried": 255,
          "specialBonus": 50
        },
        {
          "id": "T3",
          "group": "technicalAux",
          "nameAr": "الفنية المساعدة — الثالثة",
          "nameEn": "Technical-aux 3",
          "start": 140,
          "increment": 5,
          "steps": 6,
          "socialSingle": 154,
          "socialMarried": 235,
          "specialBonus": 50
        },
        {
          "id": "T4",
          "group": "technicalAux",
          "nameAr": "الفنية المساعدة — الرابعة",
          "nameEn": "Technical-aux 4",
          "start": 120,
          "increment": 4,
          "steps": 6,
          "socialSingle": 149,
          "socialMarried": 230,
          "specialBonus": 50
        },
        {
          "id": "T5",
          "group": "technicalAux",
          "nameAr": "الفنية المساعدة — الخامسة",
          "nameEn": "Technical-aux 5",
          "start": 105,
          "increment": 3,
          "steps": 6,
          "socialSingle": 140,
          "socialMarried": 215,
          "specialBonus": 50
        },
        {
          "id": "T6",
          "group": "technicalAux",
          "nameAr": "الفنية المساعدة — السادسة",
          "nameEn": "Technical-aux 6",
          "start": 90,
          "increment": 3,
          "steps": 6,
          "socialSingle": 136,
          "socialMarried": 211,
          "specialBonus": 50
        },
        {
          "id": "X1",
          "group": "aux",
          "nameAr": "المعاونة — الأولى",
          "nameEn": "Auxiliary 1",
          "start": 160,
          "increment": 5,
          "steps": 11,
          "socialSingle": 165,
          "socialMarried": 253,
          "specialBonus": 50
        },
        {
          "id": "X2",
          "group": "aux",
          "nameAr": "المعاونة — الثانية",
          "nameEn": "Auxiliary 2",
          "start": 120,
          "increment": 4,
          "steps": 11,
          "socialSingle": 149,
          "socialMarried": 230,
          "specialBonus": 50
        },
        {
          "id": "X3",
          "group": "aux",
          "nameAr": "المعاونة — الثالثة",
          "nameEn": "Auxiliary 3",
          "start": 90,
          "increment": 3,
          "steps": 11,
          "socialSingle": 136,
          "socialMarried": 211,
          "specialBonus": 50
        }
      ],
      "childPerMonth": 50,
      "childMax": 7,
      "disabledChild": 100,
      "costOfLiving": 120
    },
    "utility": {
      "law": "القانون 20/2016 بشأن تعرفة وحدتي الكهرباء والماء والقرار الوزاري 2/2017 (السكن الخاص على تعرفته القديمة 2 فلس و800 فلس)، والتعرفة الجديدة نافذة للتجاري من 22/5/2017 وللاستثماري من 22/8/2017",
      "lastReview": "2026-11-03",
      "gallonsPerM3": 219.969,
      "electricity": {
        "private": 0.002,
        "investment": 0.005,
        "commercial": 0.005,
        "government": 0.025,
        "industrial": 0.003,
        "other": 0.012
      },
      "water": {
        "private": 0.8,
        "investment": 2,
        "commercial": 2,
        "government": 4,
        "industrial": 1.25,
        "other": 2
      },
      "costPerKwh": 0.048,
      "costNote": "تدفع 2 فلس وتتحمل الوزارة 46 فلساً عن كل كيلوواط ساعة (Arab Times عن الوزارة، 24/7/2025)"
    },
    "fuel": {
      "law": "لجنة إعادة دراسة مختلف أنواع الدعوم — أسعار ربع سنوية؛ ممتاز 91 بـ85 فلساً وخصوصي 95 بـ105 والديزل والكيروسين بـ115 في القرارات الثلاثة التي قرأناها (الربع الرابع 2024 بحسب Arab Times ‏28/9/2024، والربع الأول 2026 بحسب Gulf News ‏28/12/2025، والربع الثالث 2026 بحسب الراي 30/6/2026)، وألترا 98 وحده تغيّر بينها (205 في الربع الرابع 2024، و200 في الربع الأول 2026، و275 في الربع الثالث 2026، وكان 225 في الربع الثاني بحسب الراي)",
      "lastReview": "2026-12-09",
      "period": "2026-Q3",
      "periodLabel": {
        "ar": "الربع الثالث 2026 (آخر قرار وجدناه منشوراً)",
        "en": "Q3 2026 (latest decision we found published)"
      },
      "decimals": 3,
      "keys": [
        "g91",
        "g95",
        "ultra98",
        "diesel"
      ],
      "prices": {
        "g91": 0.085,
        "g95": 0.105,
        "ultra98": 0.275,
        "diesel": 0.115
      }
    },
    "loan": {
      "law": "تعليمات بنك الكويت المركزي للتمويل الاستهلاكي والإسكاني (نوفمبر 2018) وبيان سعر الخصم",
      "consumerMultiple": 25,
      "consumerMaxAmount": 25000,
      "consumerMaxMonths": 60,
      "housingMaxAmount": 70000,
      "housingMaxMonths": 180,
      "maxDeductionEmployee": 0.4,
      "maxDeductionRetiree": 0.3,
      "discountRatePct": 3.5,
      "rateSpreadPct": 3,
      "discountRateAsOf": "2026-09"
    }
  },
  "om": {
    "currency": "OMR",
    "eos": {
      "law": "قانون العمل العُماني (المرسوم السلطاني 53/2023) المادة 61، والقانون السابق (35/2003) المادة 39 للمدة قبل 31 يوليو 2023",
      "cutoff": "2023-07-31",
      "legacyFirstYears": 3,
      "legacyMonthsFirst": 0.5,
      "legacyMonthsAfter": 1,
      "currentMonthsPerYear": 1,
      "wageBasis": "الأجر الأساسي الأخير",
      "savingsPct": 0.09,
      "savingsNoLaterThan": "2027-07-19",
      "forfeitArticle": "40"
    },
    "annualLeave": {
      "law": "قانون العمل العماني م.س 53/2023 المواد 1 و78 و79 و81",
      "daysPerYear": 30,
      "eligibilityMonths": 6,
      "carryOverMaxDays": 30,
      "daysPerMonth": 30,
      "wageBasisEnd": "total",
      "wageBasisInService": "basic"
    },
    "sickLeave": {
      "law": "قانون العمل العماني م.س 53/2023 المادة 82، وقانون الحماية الاجتماعية م.س 52/2023",
      "minServiceMonths": 0,
      "maxDays": 182,
      "tiers": [
        {
          "days": 21,
          "frac": 1
        },
        {
          "days": 14,
          "frac": 0.75
        },
        {
          "days": 35,
          "frac": 0.5
        },
        {
          "days": 112,
          "frac": 0.35
        }
      ],
      "daysPerMonth": 30,
      "wageBasis": "total",
      "spfStart": "2026-07-19",
      "spfEmployerDays": 7
    },
    "pension": {
      "law": "قانون الحماية الاجتماعية (المرسوم السلطاني 52/2023، نافذ 1/1/2024) المواد 1 و6 و52 و70 و72–78 و84، وقرار الصندوق ر/1/2025 ور/12/2026",
      "effective": "2024-01-01",
      "accrual": 0.02,
      "wageCap": 3000,
      "growth": {
        "2024": 0.03,
        "2025": 0.03
      },
      "growthDefault": 0.03,
      "oldAge": 60,
      "ageStepEveryYears": 7,
      "ageMax": 65,
      "womanGap": 5,
      "earlyMaxYears": 5,
      "earlyMinServiceYears": 20,
      "anyAgeServiceYears": 30,
      "reductionFirst": 0.05,
      "reductionFirstYears": 5,
      "reductionAfter": 0.01,
      "employeeRate": 0.075,
      "employerRate": 0.11,
      "transitionalPriorYears": 20,
      "seniorBenefit": 115
    },
    "incomeTax": {
      "law": "المرسوم السلطاني 56/2025 بإصدار قانون الضريبة على دخل الأفراد (الجريدة الرسمية 1602، 30/6/2025)",
      "effective": "2028-01-01",
      "firstReturnDue": "2029-06-30",
      "rate": 0.05,
      "threshold": 42000,
      "residencyDays": 183,
      "deemedCostPct": 0.15,
      "donationsCapPct": 0.05,
      "spfEmployeeRate": 0.075,
      "spfWageCapMonthly": 3000,
      "entityWhtThreshold": 20000,
      "entityWhtShareResident": 0.2,
      "lateMonthlyPct": 0.01
    },
    "overtime": {
      "law": "قانون العمل العُماني 53/2023 المواد 70–73 و77 و1",
      "basis": "basic",
      "divisor": 240,
      "divisorAlt": 173.33,
      "day": 1.25,
      "night": 1.5,
      "nightFrom": 21,
      "nightTo": 5,
      "rest": 2,
      "holiday": 2,
      "noConsentDay": 1.5,
      "noConsentNight": 1.75,
      "noConsentRest": 3,
      "noConsentHoliday": 3,
      "noConsentInventoryDays": 15,
      "hoursPerDay": 8,
      "hoursPerWeek": 40,
      "maxTotalDaily": 12,
      "weeklyRestDays": 2,
      "ramadanDaily": 6,
      "ramadanWeekly": 30,
      "ramadanAll": false
    },
    "notice": {
      "law": "قانون العمل العُماني 53/2023 المواد 36–39",
      "monthlyDays": 30,
      "otherDays": 15,
      "basis": "total",
      "jobSearchHoursWeek": 10,
      "daysPerMonth": 30
    },
    "holidays": {
      "law": "قانون العمل (م.س 53/2023) م71 وم72 وم79، والمرسوم السلطاني 88/2022 المعدل بالمرسوم 15/2025",
      "lastReview": "2026-11-03",
      "items": [
        {
          "id": "accessionDay",
          "ar": "يوم تولي السلطان مقاليد الحكم",
          "en": "Accession Day",
          "days": 1,
          "d2026": [],
          "d2027": [
            "2027-01-11"
          ],
          "hijri": 0,
          "official2026": 0,
          "official2027": 0
        },
        {
          "id": "israMiraj",
          "ar": "الإسراء والمعراج",
          "en": "Isra and Mi'raj",
          "days": 1,
          "d2026": [],
          "d2027": [
            "2027-01-05",
            "2027-12-25"
          ],
          "alt2027": [
            "2027-01-06",
            "2027-12-26"
          ],
          "hijri": 1,
          "official2026": 0,
          "official2027": 0
        },
        {
          "id": "eidAlFitr",
          "ar": "عيد الفطر",
          "en": "Eid al-Fitr (29 Ramadan to 3 Shawwal)",
          "days": 4,
          "daysMax": 5,
          "d2026": [],
          "d2027": [
            "2027-03-08",
            "2027-03-09",
            "2027-03-10",
            "2027-03-11"
          ],
          "alt2027": [
            "2027-03-08",
            "2027-03-09",
            "2027-03-10",
            "2027-03-11",
            "2027-03-12"
          ],
          "hijri": 1,
          "official2026": 0,
          "official2027": 0
        },
        {
          "id": "eidAlAdha",
          "ar": "عيد الأضحى",
          "en": "Eid al-Adha (9 to 12 Dhu al-Hijjah)",
          "days": 4,
          "d2026": [],
          "d2027": [
            "2027-05-15",
            "2027-05-16",
            "2027-05-17",
            "2027-05-18"
          ],
          "alt2027": [
            "2027-05-16",
            "2027-05-17",
            "2027-05-18",
            "2027-05-19"
          ],
          "hijri": 1,
          "official2026": 0,
          "official2027": 0
        },
        {
          "id": "hijriNewYear",
          "ar": "رأس السنة الهجرية",
          "en": "Islamic New Year",
          "days": 1,
          "d2026": [],
          "d2027": [
            "2027-06-06"
          ],
          "hijri": 1,
          "official2026": 0,
          "official2027": 0
        },
        {
          "id": "mawlid",
          "ar": "المولد النبوي",
          "en": "Prophet's Birthday",
          "days": 1,
          "d2026": [],
          "d2027": [
            "2027-08-14"
          ],
          "alt2027": [
            "2027-08-15"
          ],
          "hijri": 1,
          "official2026": 0,
          "official2027": 0
        },
        {
          "id": "nationalDay",
          "ar": "العيد الوطني",
          "en": "National Day",
          "days": 2,
          "d2026": [
            "2026-11-25",
            "2026-11-26"
          ],
          "d2027": [
            "2027-11-20",
            "2027-11-21"
          ],
          "hijri": 0,
          "official2026": 1,
          "official2027": 0
        }
      ],
      "workPay": {
        "multiplier": 2,
        "multiplierAlt": 1,
        "multiplierNoConsent": 3,
        "substituteDay": 1,
        "substituteMode": 1,
        "compDaysPerDayNoConsent": 2,
        "wageBasis": 1,
        "weekendOverlapCompDay": 1
      }
    },
    "jobSecurity": {
      "law": "قانون الحماية الاجتماعية (م.س 52/2023) م115–م120، والأوامر السامية المعلنة في 11/1/2026 (سنة بدلاً من 6 أشهر من فبراير 2026)",
      "lastReview": "2026-11-03",
      "schedule": [
        {
          "months": 6,
          "rate": 0.6
        },
        {
          "months": 3,
          "rate": 0.5
        },
        {
          "months": 3,
          "rate": 0.4
        }
      ],
      "minimum": 115,
      "contribEmployee": 0.005,
      "contribEmployer": 0.005,
      "from": "2026-02-01"
    },
    "maternity": {
      "law": "قانون العمل 53/2023 (المواد 76 و83 و84) وقانون الحماية الاجتماعية 52/2023 (المواد 129–134)",
      "lastReview": "2026-11-03",
      "days": 98,
      "prenatalMax": 14,
      "postnatalMin": 84,
      "serviceMinMonths": 0,
      "extra": {
        "type": "childcare",
        "days": 98,
        "withinMonths": 12
      },
      "nursing": [
        {
          "from": "leaveEnd",
          "months": 12,
          "hours": 1
        }
      ],
      "paternityDays": 7,
      "paternityWindowDays": 98,
      "payer": "fund",
      "employerContribution": 0.01,
      "fundFrom": "2024-07-19"
    },
    "contrib": {
      "law": "قانون الحماية الاجتماعية 52/2023 (م52 وم70 وم90 وم116 وم121–128 وم139)",
      "lastReview": "2026-11-03",
      "cap": 3000,
      "employee": {
        "pension": 0.075,
        "jobSecurity": 0.005
      },
      "employer": {
        "pension": 0.11,
        "injury": 0.01,
        "maternity": 0.01,
        "sick": 0.01,
        "jobSecurity": 0.005
      },
      "sickFrom": "2026-07-19",
      "expat": {
        "maternity": 0.01,
        "sick": 0.01,
        "injury": 0.01,
        "injuryBy": "2028-07-19",
        "savings": 0.09,
        "savingsBy": "2027-07-19"
      }
    },
    "civilScale": {
      "law": "المرسوم السلطاني 78/2013 بإصدار جدول الدرجات والرواتب الموحد (نافذ 1/1/2014)، وقانون الخدمة المدنية 120/2004 (م35 وم36 وم44)، وقانون الحماية الاجتماعية 52/2023",
      "lastReview": "2026-11-03",
      "grades": {
        "1": {
          "basicStart": 2600,
          "increment": 80,
          "housing": 600,
          "electricity": 60,
          "water": 40,
          "phone": 40,
          "transport": 390,
          "costOfLiving": 50
        },
        "2": {
          "basicStart": 1950,
          "increment": 60,
          "housing": 550,
          "electricity": 60,
          "water": 40,
          "phone": 40,
          "transport": 290,
          "costOfLiving": 50
        },
        "3": {
          "basicStart": 1500,
          "increment": 40,
          "housing": 500,
          "electricity": 55,
          "water": 35,
          "phone": 35,
          "transport": 225,
          "costOfLiving": 50
        },
        "4": {
          "basicStart": 1260,
          "increment": 40,
          "housing": 450,
          "electricity": 50,
          "water": 35,
          "phone": 35,
          "transport": 190,
          "costOfLiving": 50
        },
        "5": {
          "basicStart": 1080,
          "increment": 25,
          "housing": 425,
          "electricity": 50,
          "water": 30,
          "phone": 30,
          "transport": 160,
          "costOfLiving": 50
        },
        "6": {
          "basicStart": 950,
          "increment": 20,
          "housing": 400,
          "electricity": 45,
          "water": 30,
          "phone": 30,
          "transport": 145,
          "costOfLiving": 60
        },
        "7": {
          "basicStart": 830,
          "increment": 20,
          "housing": 375,
          "electricity": 40,
          "water": 30,
          "phone": 30,
          "transport": 125,
          "costOfLiving": 60
        },
        "8": {
          "basicStart": 730,
          "increment": 15,
          "housing": 350,
          "electricity": 40,
          "water": 25,
          "phone": 25,
          "transport": 110,
          "costOfLiving": 60
        },
        "9": {
          "basicStart": 550,
          "increment": 15,
          "housing": 275,
          "electricity": 30,
          "water": 20,
          "phone": 20,
          "transport": 80,
          "costOfLiving": 60
        },
        "10": {
          "basicStart": 460,
          "increment": 15,
          "housing": 250,
          "electricity": 30,
          "water": 20,
          "phone": 20,
          "transport": 70,
          "costOfLiving": 60
        },
        "11": {
          "basicStart": 400,
          "increment": 15,
          "housing": 180,
          "electricity": 25,
          "water": 20,
          "phone": 20,
          "transport": 60,
          "costOfLiving": 80
        },
        "12": {
          "basicStart": 360,
          "increment": 8,
          "housing": 120,
          "electricity": 25,
          "water": 15,
          "phone": 15,
          "transport": 55,
          "costOfLiving": 80
        },
        "13": {
          "basicStart": 310,
          "increment": 8,
          "housing": 100,
          "electricity": 20,
          "water": 15,
          "phone": 15,
          "transport": 50,
          "costOfLiving": 80
        },
        "14": {
          "basicStart": 270,
          "increment": 8,
          "housing": 100,
          "electricity": 20,
          "water": 10,
          "phone": 10,
          "transport": 40,
          "costOfLiving": 90
        },
        "15": {
          "basicStart": 250,
          "increment": 7,
          "housing": 80,
          "electricity": 20,
          "water": 10,
          "phone": 10,
          "transport": 40,
          "costOfLiving": 90
        },
        "16": {
          "basicStart": 230,
          "increment": 6,
          "housing": 80,
          "electricity": 10,
          "water": 6,
          "phone": 5,
          "transport": 30,
          "costOfLiving": 100
        },
        "17": {
          "basicStart": 200,
          "increment": 6,
          "housing": 60,
          "electricity": 10,
          "water": 6,
          "phone": 5,
          "transport": 30,
          "costOfLiving": 100
        },
        "18": {
          "basicStart": 170,
          "increment": 5,
          "housing": 60,
          "electricity": 10,
          "water": 6,
          "phone": 5,
          "transport": 30,
          "costOfLiving": 100
        }
      },
      "incrementMinServiceMonths": 6,
      "promotionMinYears": 3,
      "newHireGrade": {
        "phd": 9,
        "master": 10,
        "bachelor": 11
      },
      "pension": {
        "employee": 0.075,
        "cap": 3000,
        "jobSecurity": 0.005,
        "employer": 0.11
      }
    },
    "socialProtection": {
      "law": "قانون الحماية الاجتماعية (م.س 52/2023، نافذ 1/1/2024) ولائحته (ر/7/2023) وتعديلها ر/12/2024، والأوامر السامية في 11/1/2026",
      "lastReview": "2026-11-03",
      "elderly": {
        "amount": 115,
        "age": 60,
        "incomeTestFrom": "2026-04",
        "fullMax": 1020,
        "zeroFrom": 1250,
        "taperRate": 0.5,
        "ageRaiseEarliest": "2031-01-01"
      },
      "child": {
        "amount": 10,
        "maxAge": 18,
        "student": 20,
        "studentFrom": "2026-02"
      },
      "disability": 130,
      "orphanWidow": {
        "widow": 80,
        "orphanBoth": 80,
        "orphanOne": 40,
        "min": 5
      },
      "fis": {
        "base": 115,
        "minOne": 15,
        "minTwoPlus": 25,
        "imputedMale": 115,
        "imputedFemaleNoChildren": 35
      }
    },
    "fuel": {
      "law": "سقف سعرَي بنزين M91 وM95 في سلطنة عُمان عند مستويات أكتوبر 2021 بالتوجيهات السامية (9 نوفمبر 2021)، وسعرا السقف شاملان ضريبة القيمة المضافة 5%؛ والديزل منذ 1 ديسمبر 2026 بسعر شهري يعلنه نظام الدعم الوطني (444 بيسة للتر لديسمبر 2026، و330 بيسة ليناير 2027)، ويبقى 258 بيسة للمستفيدين المؤهلين ببطاقة الدعم الوطني (Oman Observer ‏30/11/2026 وTimes of Oman ‏1/12/2026 و31/12/2026، وأسعار ديسمبر في موقع شركة النفط العمانية للتسويق، قُرئت 2/12/2026)؛ وبنزين Ultimax 98 بسعر 399 بيسة للتر لشهر ديسمبر 2026 كما تعرضه شركة النفط العمانية للتسويق (OOMCO) في موقعها، قُرئ 9/12/2026",
      "lastReview": "2027-01-02",
      "since": "2021-10",
      "decimals": 3,
      "keys": [
        "m91",
        "m95",
        "diesel"
      ],
      "prices": {
        "m91": 0.229,
        "m95": 0.239,
        "diesel": 0.33,
        "ultimax98": 0.399
      },
      "dieselMonthly": {
        "prev": 0.444,
        "month": "2027-01",
        "from": "2026-12-01",
        "subsidised": 0.258
      },
      "g98": {
        "key": "ultimax98",
        "brand": "Ultimax 98",
        "seller": "OOMCO",
        "month": "2026-12",
        "readOn": "2026-12-09"
      },
      "preCap": {
        "note": "ارتفع M95 من 216 إلى 227 بيسة عند تطبيق الضريبة في أبريل 2021"
      }
    }
  },
  "bh": {
    "currency": "BHD",
    "eos": {
      "law": "قانون العمل في القطاع الأهلي رقم 36 لسنة 2012 المادة 116، وقرار رئيس مجلس الوزراء رقم 109 لسنة 2023",
      "firstYears": 3,
      "monthsFirst": 0.5,
      "monthsAfter": 1,
      "wageBasis": "الأجر الأخير: الأساسي مع العلاوة الاجتماعية (المادة 47)",
      "sioStart": "2024-03-01",
      "sioRateFirst": 0.042,
      "sioRateAfter": 0.084
    },
    "annualLeave": {
      "law": "قانون العمل البحريني 36/2012 المواد 47 و58 و59",
      "daysPerYear": 30,
      "accrualPerMonth": 2.5,
      "eligibilityMonths": 0,
      "settlementMaxYears": 2,
      "daysPerMonth": 30,
      "wageBasis": "basicPlusSocial"
    },
    "sickLeave": {
      "law": "قانون العمل البحريني 36/2012 المادتان 65 و66",
      "minServiceMonths": 3,
      "maxDays": 55,
      "tiers": [
        {
          "days": 15,
          "frac": 1
        },
        {
          "days": 20,
          "frac": 0.5
        },
        {
          "days": 20,
          "frac": 0
        }
      ],
      "accumulationMaxDays": 240,
      "daysPerMonth": 30,
      "wageBasis": "total"
    },
    "pension": {
      "law": "قانون التأمين الاجتماعي (المرسوم بقانون 24/1976) المواد 33 و34 و39 و43 كما عدّلها القانون 14/2022 (نافذ 19/4/2022)",
      "age": 60,
      "minMonths": 180,
      "earlyMinMonths": 240,
      "divisor": 50,
      "avgYears": 5,
      "maxPct": 0.8,
      "maxPctNote": "سقف 80% من مصادر متخصصة لا من النص الرسمي",
      "wageCap": 4000,
      "minPension": 200,
      "earlyReduction": [
        [
          45,
          0.2
        ],
        [
          50,
          0.15
        ],
        [
          60,
          0.1
        ]
      ],
      "earlyReductionNote": "الجدول رقم 1 كما نشرته مكاتب المحاماة؛ النص الرسمي للجدول غير منشور على الإنترنت",
      "lumpPct": 0.15,
      "refundBelowMonths": 12,
      "employeeRate": 0.07,
      "employerRates": [
        [
          2026,
          0.15
        ],
        [
          2027,
          0.16
        ],
        [
          2028,
          0.17
        ]
      ]
    },
    "overtime": {
      "law": "قانون العمل البحريني 36/2012 المواد 51–57 و64 و1",
      "basis": "total",
      "divisor": 240,
      "divisorAlt": 208,
      "day": 1.25,
      "night": 1.5,
      "nightFrom": 19,
      "nightTo": 7,
      "rest": 2.5,
      "holiday": 2.5,
      "substituteByWorker": true,
      "hoursPerDay": 8,
      "hoursPerWeek": 48,
      "maxTotalDaily": 10,
      "ramadanDaily": 6,
      "ramadanWeekly": 36,
      "ramadanAll": false
    },
    "notice": {
      "law": "قانون العمل البحريني 36/2012 المادتان 99 و47",
      "days": 30,
      "basis": "basicSocial",
      "jobSearchDaysWeek": 1,
      "daysPerMonth": 30
    },
    "holidays": {
      "law": "القانون 36/2012 م64، وقرار مجلس الوزراء 1/2013 بشأن الإجازات الرسمية للقطاع الأهلي",
      "lastReview": "2026-11-03",
      "items": [
        {
          "id": "newYear",
          "ar": "رأس السنة الميلادية",
          "en": "New Year's Day",
          "days": 1,
          "d2026": [],
          "d2027": [
            "2027-01-01"
          ],
          "hijri": 0,
          "official2026": 0,
          "official2027": 1
        },
        {
          "id": "eidAlFitr",
          "ar": "عيد الفطر",
          "en": "Eid al-Fitr",
          "days": 3,
          "d2026": [],
          "d2027": [
            "2027-03-09",
            "2027-03-10",
            "2027-03-11"
          ],
          "alt2027": [
            "2027-03-10",
            "2027-03-11",
            "2027-03-12"
          ],
          "hijri": 1,
          "official2026": 0,
          "official2027": 0
        },
        {
          "id": "labourDay",
          "ar": "عيد العمال",
          "en": "Labour Day",
          "days": 1,
          "d2026": [],
          "d2027": [
            "2027-05-01"
          ],
          "hijri": 0,
          "official2026": 0,
          "official2027": 1
        },
        {
          "id": "eidAlAdha",
          "ar": "عيد الأضحى",
          "en": "Eid al-Adha",
          "days": 3,
          "d2026": [],
          "d2027": [
            "2027-05-16",
            "2027-05-17",
            "2027-05-18"
          ],
          "alt2027": [
            "2027-05-17",
            "2027-05-18",
            "2027-05-19"
          ],
          "hijri": 1,
          "official2026": 0,
          "official2027": 0
        },
        {
          "id": "hijriNewYear",
          "ar": "رأس السنة الهجرية",
          "en": "Islamic New Year",
          "days": 1,
          "d2026": [],
          "d2027": [
            "2027-06-06"
          ],
          "hijri": 1,
          "official2026": 0,
          "official2027": 0
        },
        {
          "id": "ashura",
          "ar": "تاسوعاء وعاشوراء",
          "en": "Ashura (9-10 Muharram)",
          "days": 2,
          "d2026": [],
          "d2027": [
            "2027-06-14",
            "2027-06-15"
          ],
          "hijri": 1,
          "official2026": 0,
          "official2027": 0
        },
        {
          "id": "mawlid",
          "ar": "المولد النبوي",
          "en": "Prophet's Birthday",
          "days": 1,
          "d2026": [],
          "d2027": [
            "2027-08-14"
          ],
          "alt2027": [
            "2027-08-15"
          ],
          "hijri": 1,
          "official2026": 0,
          "official2027": 0
        },
        {
          "id": "nationalDay",
          "ar": "العيد الوطني وعيد الجلوس",
          "en": "National Day and Accession Day",
          "days": 2,
          "d2026": [
            "2026-12-16",
            "2026-12-17"
          ],
          "d2027": [
            "2027-12-16",
            "2027-12-17"
          ],
          "hijri": 0,
          "official2026": 1,
          "official2027": 1
        }
      ],
      "workPay": {
        "multiplier": 2.5,
        "multiplierAlt": 1.5,
        "substituteDay": 1,
        "substituteMode": 2,
        "wageBasis": 2,
        "weekendOverlapCompDay": 1
      }
    },
    "unemployment": {
      "law": "المرسوم بقانون 78/2006 بشأن التأمين ضد التعطل المعدل بالقانون 4/2019 (م10–م21)",
      "lastReview": "2026-11-03",
      "compRate": 0.6,
      "compMin": 200,
      "compMax": 1000,
      "compMonths": 9,
      "firstTimeMonths": 12,
      "allowanceGraduate": 200,
      "allowanceOther": 150,
      "allowanceMonths": 9,
      "contribEmployee": 0.01,
      "contribGovernment": 0.01,
      "contribEmployerPaidByLabourFund": 0.01
    },
    "maternity": {
      "law": "قانون العمل في القطاع الأهلي 36/2012 المواد 32–35 و63",
      "lastReview": "2026-11-03",
      "days": 60,
      "prenatalMax": 59,
      "postnatalBanDays": 40,
      "serviceMinMonths": 0,
      "extra": {
        "type": "right",
        "days": 15
      },
      "nursing": [
        {
          "from": "birth",
          "toChildMonths": 6,
          "hours": 2
        },
        {
          "from": "birth",
          "toChildMonths": 12,
          "hours": 1
        }
      ],
      "paternityDays": 1,
      "childcare": {
        "months": 6,
        "times": 3,
        "childMaxAgeYears": 6
      },
      "payer": "employer",
      "prenatalAdvised": 20
    },
    "contrib": {
      "law": "قانون التأمين الاجتماعي 24/1976 المعدل بالقانون 14/2022، والمرسوم بقانون 78/2006، وقرار رئيس الوزراء 109/2023",
      "lastReview": "2026-11-03",
      "employee": 0.07,
      "employerByYear": {
        "2026": 0.15,
        "2027": 0.16,
        "2028": 0.17
      },
      "injury": 0.03,
      "unempEmployee": 0.01,
      "unempGov": 0.01,
      "max": 4000,
      "allowancesCapOfBasic": 1,
      "government": {
        "employee": 0.07,
        "employer": 0.2
      },
      "expat": {
        "injury": 0.03,
        "eosFirst3": 0.042,
        "eosAfter3": 0.084,
        "unempEmployee": 0.01
      }
    },
    "civilScale": {
      "law": "لائحة تحديد الرواتب والمزايا الوظيفية (قرار رئيس مجلس الوزراء 77/2013) وتعديلاتها حتى القرار 45/2023، وجداول جهاز الخدمة المدنية",
      "lastReview": "2026-11-03",
      "scales": {
        "generalRegular": {
          "tableNo": 1,
          "nameAr": "الوظائف العمومية (الاعتيادية)",
          "grades": {
            "2": {
              "values": [
                322,
                327,
                332,
                337,
                342,
                347,
                352,
                357
              ],
              "increment": 5,
              "ranked": false
            },
            "3": {
              "values": [
                327,
                333,
                339,
                345,
                351,
                357,
                363,
                369,
                375,
                381,
                387,
                393,
                399
              ],
              "increment": 6,
              "ranked": false
            },
            "4": {
              "values": [
                348,
                354,
                360,
                366,
                372,
                378,
                384,
                390,
                396,
                402,
                408,
                414,
                420,
                426,
                432,
                438
              ],
              "increment": 6,
              "ranked": true
            },
            "5": {
              "values": [
                377,
                386,
                395,
                404,
                413,
                422,
                431,
                440,
                449,
                458,
                467,
                476,
                485,
                494,
                503,
                512
              ],
              "increment": 9,
              "ranked": true
            },
            "6": {
              "values": [
                420,
                430,
                440,
                450,
                460,
                470,
                480,
                490,
                500,
                510,
                520,
                530,
                540,
                550,
                560,
                570
              ],
              "increment": 10,
              "ranked": true
            },
            "7": {
              "values": [
                467,
                479,
                491,
                503,
                515,
                527,
                539,
                551,
                563,
                575,
                587,
                599,
                611,
                623,
                635,
                647
              ],
              "increment": 12,
              "ranked": true
            },
            "8": {
              "values": [
                526,
                540,
                554,
                568,
                582,
                596,
                610,
                624,
                638,
                652,
                666,
                680,
                694,
                708,
                722,
                736
              ],
              "increment": 14,
              "ranked": true
            },
            "9": {
              "values": [
                616,
                633,
                650,
                667,
                684,
                701,
                718,
                735,
                752,
                769,
                786,
                803,
                820,
                837,
                854,
                871
              ],
              "increment": 17,
              "ranked": true
            },
            "10": {
              "values": [
                768,
                789,
                810,
                831,
                852,
                873,
                894,
                915,
                936,
                957,
                978,
                999,
                1020,
                1041,
                1062,
                1083
              ],
              "increment": 21,
              "ranked": true
            }
          }
        },
        "generalShift": {
          "tableNo": 2,
          "nameAr": "الوظائف العمومية — نظام النوبات",
          "grades": {
            "2": {
              "values": [
                346,
                351,
                356,
                361,
                366,
                371,
                376,
                381
              ],
              "increment": 5,
              "ranked": false
            },
            "3": {
              "values": [
                358,
                364,
                370,
                376,
                382,
                388,
                394,
                400,
                406,
                412,
                418,
                424,
                430
              ],
              "increment": 6,
              "ranked": false
            },
            "4": {
              "values": [
                377,
                384,
                391,
                398,
                405,
                412,
                419,
                426,
                433,
                440,
                447,
                454,
                461,
                468,
                475,
                482
              ],
              "increment": 7,
              "ranked": true
            },
            "5": {
              "values": [
                409,
                419,
                429,
                439,
                449,
                459,
                469,
                479,
                489,
                499,
                509,
                519,
                529,
                539,
                549,
                559
              ],
              "increment": 10,
              "ranked": true
            },
            "6": {
              "values": [
                460,
                471,
                482,
                493,
                504,
                515,
                526,
                537,
                548,
                559,
                570,
                581,
                592,
                603,
                614,
                625
              ],
              "increment": 11,
              "ranked": true
            },
            "7": {
              "values": [
                518,
                531,
                544,
                557,
                570,
                583,
                596,
                609,
                622,
                635,
                648,
                661,
                674,
                687,
                700,
                713
              ],
              "increment": 13,
              "ranked": true
            },
            "8": {
              "values": [
                584,
                599,
                614,
                629,
                644,
                659,
                674,
                689,
                704,
                719,
                734,
                749,
                764,
                779,
                794,
                809
              ],
              "increment": 15,
              "ranked": true
            },
            "9": {
              "values": [
                680,
                699,
                718,
                737,
                756,
                775,
                794,
                813,
                832,
                851,
                870,
                889,
                908,
                927,
                946,
                965
              ],
              "increment": 19,
              "ranked": true
            },
            "10": {
              "values": [
                853,
                876,
                899,
                922,
                945,
                968,
                991,
                1014,
                1037,
                1060,
                1083,
                1106,
                1129,
                1152,
                1175,
                1198
              ],
              "increment": 23,
              "ranked": true
            }
          }
        },
        "executive": {
          "tableNo": 6,
          "nameAr": "الوظائف التنفيذية",
          "grades": {
            "1": {
              "values": [
                847,
                875,
                903,
                931,
                959,
                987,
                1015,
                1043,
                1071,
                1099,
                1127,
                1155,
                1183,
                1211,
                1239,
                1267
              ],
              "increment": 28,
              "ranked": true
            },
            "2": {
              "values": [
                1039,
                1073,
                1107,
                1141,
                1175,
                1209,
                1243,
                1277,
                1311,
                1345,
                1379,
                1413,
                1447,
                1481,
                1515,
                1549
              ],
              "increment": 34,
              "ranked": true
            },
            "3": {
              "values": [
                1300,
                1343,
                1386,
                1429,
                1472,
                1515,
                1558,
                1601,
                1644,
                1687,
                1730,
                1773,
                1816,
                1859,
                1902,
                1945
              ],
              "increment": 43,
              "ranked": true
            },
            "4": {
              "values": [
                1569,
                1620,
                1671,
                1722,
                1773,
                1824,
                1875,
                1926,
                1977,
                2028,
                2079,
                2130,
                2181,
                2232,
                2283,
                2334
              ],
              "increment": 51,
              "ranked": true
            },
            "5": {
              "values": [
                1830,
                1890,
                1950,
                2010,
                2070,
                2130,
                2190,
                2250,
                2310,
                2370,
                2430,
                2490,
                2550,
                2610,
                2670,
                2730
              ],
              "increment": 60,
              "ranked": true
            },
            "6": {
              "values": [
                2139,
                2210,
                2281,
                2352,
                2423,
                2494,
                2565,
                2636,
                2707,
                2778,
                2849,
                2920,
                2991,
                3062,
                3133,
                3204
              ],
              "increment": 71,
              "ranked": true
            },
            "7": {
              "values": [
                2611,
                2697,
                2783,
                2869,
                2955,
                3041,
                3127,
                3213,
                3299,
                3385,
                3471,
                3557,
                3643,
                3729,
                3815,
                3901
              ],
              "increment": 86,
              "ranked": true
            }
          }
        },
        "educational": {
          "tableNo": 7,
          "nameAr": "الوظائف التعليمية",
          "grades": {
            "1": {
              "values": [
                328,
                337,
                346,
                355,
                364,
                373,
                382,
                391,
                400,
                409,
                418,
                427,
                436,
                445,
                454,
                463
              ],
              "increment": 9,
              "ranked": true
            },
            "2": {
              "values": [
                404,
                415,
                426,
                437,
                448,
                459,
                470,
                481,
                492,
                503,
                514,
                525,
                536,
                547,
                558,
                569
              ],
              "increment": 11,
              "ranked": true
            },
            "3": {
              "values": [
                488,
                502,
                516,
                530,
                544,
                558,
                572,
                586,
                600,
                614,
                628,
                642,
                656,
                670,
                684,
                698
              ],
              "increment": 14,
              "ranked": true
            },
            "4": {
              "values": [
                581,
                598,
                615,
                632,
                649,
                666,
                683,
                700,
                717,
                734,
                751,
                768,
                785,
                802,
                819,
                836
              ],
              "increment": 17,
              "ranked": true
            },
            "5": {
              "values": [
                688,
                708,
                728,
                748,
                768,
                788,
                808,
                828,
                848,
                868,
                888,
                908,
                928,
                948,
                968,
                988
              ],
              "increment": 20,
              "ranked": true
            },
            "6": {
              "values": [
                803,
                826,
                849,
                872,
                895,
                918,
                941,
                964,
                987,
                1010,
                1033,
                1056,
                1079,
                1102,
                1125,
                1148
              ],
              "increment": 23,
              "ranked": true
            },
            "7": {
              "values": [
                926,
                953,
                980,
                1007,
                1034,
                1061,
                1088,
                1115,
                1142,
                1169,
                1196,
                1223,
                1250,
                1277,
                1304,
                1331
              ],
              "increment": 27,
              "ranked": true
            },
            "8": {
              "values": [
                1055,
                1085,
                1115,
                1145,
                1175,
                1205,
                1235,
                1265,
                1295,
                1325,
                1355,
                1385,
                1415,
                1445,
                1475,
                1505
              ],
              "increment": 30,
              "ranked": true
            },
            "9": {
              "values": [
                1185,
                1219,
                1253,
                1287,
                1321,
                1355,
                1389,
                1423,
                1457,
                1491,
                1525,
                1559,
                1593,
                1627,
                1661,
                1695
              ],
              "increment": 34,
              "ranked": true
            },
            "10": {
              "values": [
                1361,
                1399,
                1437,
                1475,
                1513,
                1551,
                1589,
                1627,
                1665,
                1703,
                1741,
                1779,
                1817,
                1855,
                1893,
                1931
              ],
              "increment": 38,
              "ranked": true
            }
          }
        }
      },
      "living": [
        85,
        100
      ],
      "transport": 20
    },
    "costOfLiving": {
      "nameAr": "الدعم المالي للأسر محدودة الدخل (علاوة الغلاء)",
      "law": "أمر ولي العهد رئيس مجلس الوزراء (31/12/2025) بزيادة الدعم من يناير 2026؛ شروط الخدمة في البوابة الوطنية",
      "lastReview": "2026-11-03",
      "effectiveFrom": "2026-01",
      "ceiling": 1000,
      "payDay": 15,
      "brackets": [
        {
          "max": 300,
          "amount": 130,
          "prev": 110,
          "old": 100
        },
        {
          "max": 700,
          "amount": 97,
          "prev": 77,
          "old": 70
        },
        {
          "max": 1000,
          "amount": 75,
          "prev": 55,
          "old": 50
        }
      ],
      "beneficiariesMar2026": [
        44780,
        59258,
        34871
      ],
      "commercialRegister": {
        "maxRegisters": 1,
        "maxBranches": 1,
        "maxEmployees": 10,
        "maxTotalWages": 1000
      },
      "categories": {
        "couple": true,
        "widower": true,
        "divorced": true,
        "elderly": true,
        "socialSecurity": true,
        "single": false
      },
      "socialSecurityMin": {
        "one": 77,
        "two": 132,
        "extra": 28
      },
      "disability": {
        "standard": 100,
        "severe": 200
      },
      "retirees2023": [
        {
          "below": 700,
          "amount": 190
        },
        {
          "below": 1500,
          "amount": 165
        }
      ]
    },
    "ewa": {
      "law": "قرار وزير شؤون الكهرباء والماء رقم (2) لسنة 2025 بشأن تعرفة استهلاك الكهرباء والماء (نافذ من 1 يناير 2026)، وقرار مجلس الوزراء في 2 فبراير 2026 بخفض شريحة 5,001–7,000 للمواطن في سكنه الأول إلى 16 فلساً",
      "lastReview": "2026-11-03",
      "since": "2026-01-01",
      "vatIncluded": true,
      "electricity": {
        "citizen": [
          [
            3000,
            0.003
          ],
          [
            5000,
            0.009
          ],
          [
            7000,
            0.016
          ],
          [
            null,
            0.032
          ]
        ],
        "other": [
          [
            null,
            0.032
          ]
        ],
        "nonres": [
          [
            5000,
            0.022
          ],
          [
            null,
            0.032
          ]
        ]
      },
      "water": {
        "citizen": [
          [
            60,
            0.025
          ],
          [
            100,
            0.08
          ],
          [
            null,
            0.775
          ]
        ],
        "other": [
          [
            null,
            0.775
          ]
        ],
        "nonres": [
          [
            null,
            0.775
          ]
        ]
      },
      "fixed": {
        "electricity": 1,
        "water": 1
      },
      "sewagePct": {
        "citizen": 0,
        "other": 0.2,
        "nonres": 0.2
      },
      "prev2025": {
        "electricity": 0.029,
        "water": 0.75
      }
    },
    "fuel": {
      "law": "لجنة تحديد ومراقبة أسعار الوقود — تسعير شهري منذ 30 ديسمبر 2025 يسري عادة من الثاني من الشهر؛ الوقود خاضع للنسبة الصفرية من ضريبة القيمة المضافة",
      "lastReview": "2027-01-02",
      "current": "2027-01",
      "decimals": 3,
      "keys": [
        "jayyid91",
        "mumtaz95",
        "super98",
        "diesel"
      ],
      "months": {
        "2026-08": {
          "jayyid91": 0.222,
          "mumtaz95": 0.247,
          "super98": 0.362,
          "diesel": 0.229
        },
        "2026-09": {
          "jayyid91": 0.225,
          "mumtaz95": 0.247,
          "super98": 0.38,
          "diesel": 0.229
        },
        "2026-11": {
          "jayyid91": 0.235,
          "mumtaz95": 0.277,
          "super98": 0.41,
          "diesel": 0.26
        },
        "2026-12": {
          "jayyid91": 0.218,
          "mumtaz95": 0.238,
          "super98": 0.378,
          "diesel": 0.245
        },
        "2027-01": {
          "jayyid91": 0.212,
          "mumtaz95": 0.234,
          "super98": 0.348,
          "diesel": 0.27
        }
      }
    }
  },
  "zakat": {
    "law": "ربع العشر (2.5%) فيما بلغ النصاب وحال عليه الحول القمري؛ نصاب الذهب 85 جراماً خالصاً (عيار 24) ونصاب الفضة 595 جراماً",
    "rate": 0.025,
    "nisabGoldGrams": 85,
    "nisabSilverGrams": 595,
    "darIftaKarat": 21,
    "source": "هيئة الزكاة والضريبة والجمارك — الدليل المبسط لزكاة الأفراد؛ دار الإفتاء المصرية؛ الإسلام سؤال وجواب"
  }
};
