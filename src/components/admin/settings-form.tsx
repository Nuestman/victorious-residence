"use client";

import { useActionState, type ReactNode } from "react";

import { ActionStatus } from "@/components/admin/action-status";
import { PortalIcon } from "@/components/portal-icons";
import {
  BILLING_PERIODS,
  DATE_FORMATS,
  DEPOSIT_WINDOW_LIMITS,
  TIME_FORMATS,
  billingPeriodLabel,
  dateFormatExample,
  type AppSettings,
  type TimeFormat,
} from "@/lib/settings";
import {
  updateAppSettingsAction,
  type SettingsActionState,
} from "@/server/actions/settings";

const initialState: SettingsActionState = {};

const inputClass =
  "w-full rounded-md border border-stone-300 px-3 py-2 text-stone-900";

function timeFormatLabel(format: TimeFormat): string {
  switch (format) {
    case "12h":
      return "12-hour (5:30 pm)";
    case "24h":
      return "24-hour (17:30)";
    default: {
      const _exhaustive: never = format;
      return _exhaustive;
    }
  }
}

function settingsToValues(settings: AppSettings): Record<string, string> {
  return {
    dateFormat: settings.dateFormat,
    timeFormat: settings.timeFormat,
    minDepositGhs: String(settings.minDepositGhs),
    depositWindowDays: String(settings.depositWindowDays),
    billingPeriod: settings.billingPeriod,
    academicYearLabel: settings.academicYearLabel ?? "",
    bankAccountName: settings.bank.accountName,
    bankAccountNumber: settings.bank.accountNumber,
    bankBranch: settings.bank.bankBranch,
    momoMtnNumber: settings.momoMtnNumber,
    momoTelecelNumber: settings.momoTelecelNumber,
  };
}

function Group({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="space-y-4 rounded-2xl border border-ink/10 bg-white px-5 py-5 sm:px-6">
      <legend className="sr-only">{title}</legend>
      <div className="space-y-1">
        <h2 className="font-display text-xl text-ink">{title}</h2>
        <p className="text-sm text-ink/65">{description}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-stone-700">{label}</span>
      {children}
      {hint ? <p className="text-xs text-stone-500">{hint}</p> : null}
    </label>
  );
}

export function SettingsForm({ settings }: { settings: AppSettings }) {
  const [state, formAction, pending] = useActionState(
    updateAppSettingsAction,
    initialState,
  );
  const values = state.values ?? settingsToValues(settings);

  return (
    <form action={formAction} className="space-y-6">
      <Group
        title="Date & time"
        description="How dates and times appear across every portal and booking page."
      >
        <Field label="Date format">
          <select
            name="dateFormat"
            defaultValue={values.dateFormat}
            className={inputClass}
          >
            {DATE_FORMATS.map((format) => (
              <option key={format} value={format}>
                {format} (e.g. {dateFormatExample(format)})
              </option>
            ))}
          </select>
        </Field>
        <Field label="Time format">
          <select
            name="timeFormat"
            defaultValue={values.timeFormat}
            className={inputClass}
          >
            {TIME_FORMATS.map((format) => (
              <option key={format} value={format}>
                {timeFormatLabel(format)}
              </option>
            ))}
          </select>
        </Field>
      </Group>

      <Group
        title="Booking & billing"
        description="Applies to new bookings. Existing bookings keep the deadline and deposit they started with."
      >
        <Field
          label="Minimum deposit (GHS)"
          hint="Residents must pay at least this much to reserve a bed."
        >
          <input
            name="minDepositGhs"
            type="number"
            inputMode="decimal"
            min="0.01"
            step="0.01"
            required
            defaultValue={values.minDepositGhs}
            className={inputClass}
          />
        </Field>
        <Field
          label="Pay deposit within (days)"
          hint={`Unpaid applications are released after this many days (${DEPOSIT_WINDOW_LIMITS.min}–${DEPOSIT_WINDOW_LIMITS.max}).`}
        >
          <input
            name="depositWindowDays"
            type="number"
            inputMode="numeric"
            min={DEPOSIT_WINDOW_LIMITS.min}
            max={DEPOSIT_WINDOW_LIMITS.max}
            step="1"
            required
            defaultValue={values.depositWindowDays}
            className={inputClass}
          />
        </Field>
        <Field
          label="Hostel fee billing"
          hint="Room prices are shown and charged on this basis."
        >
          <select
            name="billingPeriod"
            defaultValue={values.billingPeriod}
            className={inputClass}
          >
            {BILLING_PERIODS.map((period) => (
              <option key={period} value={period}>
                {billingPeriodLabel(period).replace(/^per /, "Per ")}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label="Current academic year"
          hint="Optional. Shown on booking reviews, e.g. 2026/2027."
        >
          <input
            name="academicYearLabel"
            maxLength={40}
            defaultValue={values.academicYearLabel}
            placeholder="2026/2027"
            className={inputClass}
          />
        </Field>
      </Group>

      <Group
        title="Payment details"
        description="Shown to residents on the payment step. Double-check before saving — residents pay into these accounts."
      >
        <Field label="Bank account name">
          <input
            name="bankAccountName"
            required
            defaultValue={values.bankAccountName}
            className={inputClass}
          />
        </Field>
        <Field label="Bank account number">
          <input
            name="bankAccountNumber"
            inputMode="numeric"
            required
            defaultValue={values.bankAccountNumber}
            className={inputClass}
          />
        </Field>
        <Field label="Bank & branch" hint="e.g. ADB, Obuasi">
          <input
            name="bankBranch"
            required
            defaultValue={values.bankBranch}
            className={inputClass}
          />
        </Field>
        <div className="hidden sm:block" aria-hidden />
        <Field label="MTN MoMo number">
          <input
            name="momoMtnNumber"
            type="tel"
            inputMode="tel"
            required
            pattern="0[0-9]{9}"
            title="10-digit number starting with 0"
            defaultValue={values.momoMtnNumber}
            className={inputClass}
          />
        </Field>
        <Field label="Telecel Cash number">
          <input
            name="momoTelecelNumber"
            type="tel"
            inputMode="tel"
            required
            pattern="0[0-9]{9}"
            title="10-digit number starting with 0"
            defaultValue={values.momoTelecelNumber}
            className={inputClass}
          />
        </Field>
      </Group>

      <ActionStatus error={state.error} success={state.success} />

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-md bg-stone-900 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60"
      >
        <PortalIcon name="save" className="h-4 w-4" />
        {pending ? "Saving…" : "Save settings"}
      </button>
    </form>
  );
}
