import type { DatePrefs } from "@/lib/settings";

/**
 * Display formats follow the admin date/time settings. The timezone is pinned
 * so server and client renders agree regardless of host or browser locale.
 */
const TIME_ZONE = "Africa/Accra";

type DateInput = Date | string | number;

const numericParts = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: TIME_ZONE,
});

const time12 = new Intl.DateTimeFormat("en-GB", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: TIME_ZONE,
});

const time24 = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: TIME_ZONE,
});

const dayMonthGb = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  timeZone: TIME_ZONE,
});

const dayMonthUs = new Intl.DateTimeFormat("en-US", {
  day: "2-digit",
  month: "short",
  timeZone: TIME_ZONE,
});

function toDate(value: DateInput): Date {
  return value instanceof Date ? value : new Date(value);
}

/** 30/11/2026 · 11/30/2026 · 2026-11-30 */
export function formatDate(value: DateInput, prefs: DatePrefs): string {
  const parts: Record<string, string> = {};
  for (const part of numericParts.formatToParts(toDate(value))) {
    parts[part.type] = part.value;
  }
  const { day, month, year } = parts;
  switch (prefs.dateFormat) {
    case "DD/MM/YYYY":
      return `${day}/${month}/${year}`;
    case "MM/DD/YYYY":
      return `${month}/${day}/${year}`;
    case "YYYY-MM-DD":
      return `${year}-${month}-${day}`;
    default: {
      const _exhaustive: never = prefs.dateFormat;
      return _exhaustive;
    }
  }
}

/** 5:33 am · 05:33 */
export function formatTime(value: DateInput, prefs: DatePrefs): string {
  const date = toDate(value);
  switch (prefs.timeFormat) {
    case "12h":
      return time12.format(date);
    case "24h":
      return time24.format(date);
    default: {
      const _exhaustive: never = prefs.timeFormat;
      return _exhaustive;
    }
  }
}

/** 30/11/2026, 5:33 am */
export function formatDateTime(value: DateInput, prefs: DatePrefs): string {
  const date = toDate(value);
  return `${formatDate(date, prefs)}, ${formatTime(date, prefs)}`;
}

/** 30 Nov (or Nov 30 for month-first) — compact labels where the year is implied. */
export function formatDayMonth(value: DateInput, prefs: DatePrefs): string {
  const date = toDate(value);
  return prefs.dateFormat === "MM/DD/YYYY"
    ? dayMonthUs.format(date)
    : dayMonthGb.format(date);
}
