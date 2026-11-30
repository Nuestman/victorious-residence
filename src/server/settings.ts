import { eq } from "drizzle-orm";
import { cache } from "react";

import {
  DEFAULT_APP_SETTINGS,
  isBillingPeriod,
  isDateFormat,
  isTimeFormat,
  type AppSettings,
} from "@/lib/settings";
import { db } from "@/server/db";
import { duringRequest } from "@/server/db/request";
import { appSettings, users, type AppSettingsRow } from "@/server/db/schema";

export const APP_SETTINGS_ID = "global";

function toAppSettings(row: AppSettingsRow): AppSettings {
  const minDeposit = Number(row.minDepositGhs);
  return {
    dateFormat: isDateFormat(row.dateFormat)
      ? row.dateFormat
      : DEFAULT_APP_SETTINGS.dateFormat,
    timeFormat: isTimeFormat(row.timeFormat)
      ? row.timeFormat
      : DEFAULT_APP_SETTINGS.timeFormat,
    minDepositGhs: Number.isFinite(minDeposit)
      ? minDeposit
      : DEFAULT_APP_SETTINGS.minDepositGhs,
    depositWindowDays: row.depositWindowDays,
    billingPeriod: isBillingPeriod(row.billingPeriod)
      ? row.billingPeriod
      : DEFAULT_APP_SETTINGS.billingPeriod,
    academicYearLabel: row.academicYearLabel,
    bank: {
      accountName: row.bankAccountName,
      accountNumber: row.bankAccountNumber,
      bankBranch: row.bankBranch,
    },
    momoMtnNumber: row.momoMtnNumber,
    momoTelecelNumber: row.momoTelecelNumber,
  };
}

/** Reads settings without opting into request time; use from server actions. */
export async function loadAppSettings(): Promise<AppSettings> {
  try {
    const [row] = await db
      .select()
      .from(appSettings)
      .where(eq(appSettings.id, APP_SETTINGS_ID))
      .limit(1);
    return row ? toAppSettings(row) : DEFAULT_APP_SETTINGS;
  } catch (error) {
    console.error("Failed to load app settings; using defaults.", error);
    return DEFAULT_APP_SETTINGS;
  }
}

/** Per-request settings for server components. */
export const getAppSettings = cache(async (): Promise<AppSettings> => {
  await duringRequest();
  return loadAppSettings();
});

export const getAppSettingsUpdateInfo = cache(
  async (): Promise<{ updatedAt: Date; updatedByName: string | null } | null> => {
    await duringRequest();
    const [row] = await db
      .select({ updatedAt: appSettings.updatedAt, updatedByName: users.fullName })
      .from(appSettings)
      .leftJoin(users, eq(users.id, appSettings.updatedById))
      .where(eq(appSettings.id, APP_SETTINGS_ID))
      .limit(1);
    return row ?? null;
  },
);
