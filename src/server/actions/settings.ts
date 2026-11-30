"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import {
  BILLING_PERIODS,
  DATE_FORMATS,
  DEPOSIT_WINDOW_LIMITS,
  TIME_FORMATS,
} from "@/lib/settings";
import { requireAdmin } from "@/server/auth/guards";
import { db } from "@/server/db";
import { appSettings, auditLogs } from "@/server/db/schema";
import { APP_SETTINGS_ID, loadAppSettings } from "@/server/settings";

/** `audit_logs.entity_id` is a required uuid; the settings row has a text key. */
const SETTINGS_AUDIT_ENTITY_ID = "00000000-0000-0000-0000-000000000000";

export type SettingsActionState = {
  error?: string;
  success?: string;
  /** Echoed back on error so React's post-action form reset keeps the admin's input. */
  values?: Record<string, string>;
};

function submittedValues(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string" && !key.startsWith("$")) {
      values[key] = value;
    }
  }
  return values;
}

const ghanaPhone = z
  .string()
  .trim()
  .regex(/^0\d{9}$/, "Enter a 10-digit Ghana number starting with 0");

const settingsSchema = z.object({
  dateFormat: z.enum(DATE_FORMATS),
  timeFormat: z.enum(TIME_FORMATS),
  minDepositGhs: z.coerce
    .number({ message: "Enter the minimum deposit in GHS" })
    .positive("Minimum deposit must be more than 0")
    .max(1_000_000),
  depositWindowDays: z.coerce
    .number({ message: "Enter how many days residents have to pay" })
    .int("Use whole days")
    .min(DEPOSIT_WINDOW_LIMITS.min)
    .max(DEPOSIT_WINDOW_LIMITS.max),
  billingPeriod: z.enum(BILLING_PERIODS),
  academicYearLabel: z.string().trim().max(40),
  bankAccountName: z.string().trim().min(2, "Enter the account name").max(120),
  bankAccountNumber: z
    .string()
    .trim()
    .regex(/^[0-9 -]{6,30}$/, "Enter a valid account number"),
  bankBranch: z.string().trim().min(2, "Enter the bank and branch").max(120),
  momoMtnNumber: ghanaPhone,
  momoTelecelNumber: ghanaPhone,
});

export async function updateAppSettingsAction(
  _prev: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  const session = await requireAdmin("/admin/settings");

  const parsed = settingsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return {
      error: issue?.message ?? "Check the settings and try again.",
      values: submittedValues(formData),
    };
  }

  const input = parsed.data;
  const changes = {
    dateFormat: input.dateFormat,
    timeFormat: input.timeFormat,
    minDepositGhs: input.minDepositGhs.toFixed(2),
    depositWindowDays: input.depositWindowDays,
    billingPeriod: input.billingPeriod,
    academicYearLabel: input.academicYearLabel || null,
    bankAccountName: input.bankAccountName,
    bankAccountNumber: input.bankAccountNumber,
    bankBranch: input.bankBranch,
    momoMtnNumber: input.momoMtnNumber,
    momoTelecelNumber: input.momoTelecelNumber,
  };
  const values = {
    ...changes,
    updatedAt: new Date(),
    updatedById: session.user.id,
  };

  try {
    const before = await loadAppSettings();
    await db
      .insert(appSettings)
      .values({ id: APP_SETTINGS_ID, ...values })
      .onConflictDoUpdate({ target: appSettings.id, set: values });

    await db.insert(auditLogs).values({
      actorId: session.user.id,
      action: "settings.update",
      entityType: "app_settings",
      entityId: SETTINGS_AUDIT_ENTITY_ID,
      metadata: { before, after: changes },
    });
  } catch (error) {
    console.error(error);
    return {
      error: "Could not save settings. Please try again.",
      values: submittedValues(formData),
    };
  }

  revalidatePath("/", "layout");
  return { success: "Settings saved." };
}
