export const DATE_FORMATS = ["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"] as const;
export type DateFormat = (typeof DATE_FORMATS)[number];

export const TIME_FORMATS = ["12h", "24h"] as const;
export type TimeFormat = (typeof TIME_FORMATS)[number];

export const BILLING_PERIODS = ["ACADEMIC_YEAR", "SEMESTER"] as const;
export type BillingPeriod = (typeof BILLING_PERIODS)[number];

export type DatePrefs = {
  dateFormat: DateFormat;
  timeFormat: TimeFormat;
};

export type BankDetails = {
  accountName: string;
  accountNumber: string;
  bankBranch: string;
};

export type AppSettings = DatePrefs & {
  minDepositGhs: number;
  depositWindowDays: number;
  billingPeriod: BillingPeriod;
  academicYearLabel: string | null;
  bank: BankDetails;
  momoMtnNumber: string;
  momoTelecelNumber: string;
};

export const DEPOSIT_WINDOW_LIMITS = { min: 1, max: 90 } as const;

export const DEFAULT_APP_SETTINGS: AppSettings = {
  dateFormat: "DD/MM/YYYY",
  timeFormat: "12h",
  minDepositGhs: 1000,
  depositWindowDays: 14,
  billingPeriod: "ACADEMIC_YEAR",
  academicYearLabel: null,
  bank: {
    accountName: "Nkunim Enterprise",
    accountNumber: "6042000165319701",
    bankBranch: "ADB, Obuasi",
  },
  momoMtnNumber: "0248623408",
  momoTelecelNumber: "0500389203",
};

/** Narrow to what client components need, so other settings aren't serialized. */
export function datePrefsOf(settings: DatePrefs): DatePrefs {
  return { dateFormat: settings.dateFormat, timeFormat: settings.timeFormat };
}

export function isDateFormat(value: unknown): value is DateFormat {
  return (
    typeof value === "string" &&
    (DATE_FORMATS as readonly string[]).includes(value)
  );
}

export function isTimeFormat(value: unknown): value is TimeFormat {
  return (
    typeof value === "string" &&
    (TIME_FORMATS as readonly string[]).includes(value)
  );
}

export function isBillingPeriod(value: unknown): value is BillingPeriod {
  return (
    typeof value === "string" &&
    (BILLING_PERIODS as readonly string[]).includes(value)
  );
}

/** "per academic year" / "per semester" */
export function billingPeriodLabel(period: BillingPeriod): string {
  switch (period) {
    case "ACADEMIC_YEAR":
      return "per academic year";
    case "SEMESTER":
      return "per semester";
    default: {
      const _exhaustive: never = period;
      return _exhaustive;
    }
  }
}

/** Compact suffix for price tags: "/ bed / year" */
export function billingPeriodSuffix(period: BillingPeriod): string {
  switch (period) {
    case "ACADEMIC_YEAR":
      return "/ bed / year";
    case "SEMESTER":
      return "/ bed / semester";
    default: {
      const _exhaustive: never = period;
      return _exhaustive;
    }
  }
}

export function dateFormatExample(format: DateFormat): string {
  switch (format) {
    case "DD/MM/YYYY":
      return "30/11/2026";
    case "MM/DD/YYYY":
      return "11/30/2026";
    case "YYYY-MM-DD":
      return "2026-11-30";
    default: {
      const _exhaustive: never = format;
      return _exhaustive;
    }
  }
}
