"use client";

import {
  useActionState,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";

import { ActionStatus } from "@/components/admin/action-status";
import { CopyButton } from "@/components/booking-flow/copy-button";
import { PortalIcon } from "@/components/portal-icons";
import { formatPublicPrice } from "@/lib/booking";
import {
  CONTACT_PHONE,
  CONTACT_WHATSAPP_PHONE,
  whatsappHref,
} from "@/lib/contact";
import { ussdHref, type MomoProvider } from "@/lib/payment-details";
import { RECEIPT_MAX_BYTES, RECEIPT_MAX_LABEL } from "@/lib/receipts";
import type { BankDetails } from "@/lib/settings";
import { submitBookingPaymentAction } from "@/server/actions/booking-flow";
import type { BookingActionState } from "@/server/actions/bookings";

const initialState: BookingActionState = {};

type Mode = "BANK" | "MOMO" | null;

const inputClass =
  "w-full rounded-md border border-ink/15 bg-white px-3 py-2.5 text-ink";

function MethodTile({
  selected,
  disabled = false,
  title,
  hint,
  badge,
  onSelect,
}: {
  selected: boolean;
  disabled?: boolean;
  title: string;
  hint: string;
  badge?: string;
  onSelect?: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={disabled}
      onClick={onSelect}
      className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition ${
        selected
          ? "border-forest bg-forest/5 ring-1 ring-forest"
          : disabled
            ? "cursor-not-allowed border-ink/10 bg-ink/[0.03] text-ink/45"
            : "border-ink/10 bg-white hover:border-forest/40"
      }`}
    >
      <span
        className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
          selected ? "border-forest" : "border-ink/30"
        }`}
      >
        {selected ? <span className="h-2 w-2 rounded-full bg-forest" /> : null}
      </span>
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-2 text-sm font-semibold">
          {title}
          {badge ? (
            <span className="rounded-full bg-ink/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-ink/60 uppercase">
              {badge}
            </span>
          ) : null}
        </span>
        <span className="mt-0.5 block text-xs text-ink/55">{hint}</span>
      </span>
    </button>
  );
}

function DetailLine({
  label,
  value,
  copy = true,
}: {
  label: string;
  value: string;
  copy?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <div className="min-w-0">
        <p className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
          {label}
        </p>
        <p className="font-medium break-words text-ink">{value}</p>
      </div>
      {copy ? <CopyButton value={value} label={label.toLowerCase()} /> : null}
    </div>
  );
}

function MomoCard({
  provider,
  selected,
  onSelect,
}: {
  provider: MomoProvider;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <div
      className={`rounded-xl border p-4 transition ${
        selected ? "border-forest bg-white ring-1 ring-forest" : "border-ink/10 bg-white"
      }`}
    >
      <button
        type="button"
        role="radio"
        aria-checked={selected}
        onClick={onSelect}
        className="flex w-full items-center gap-3 text-left"
      >
        <span
          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
            selected ? "border-forest" : "border-ink/30"
          }`}
        >
          {selected ? <span className="h-2 w-2 rounded-full bg-forest" /> : null}
        </span>
        <span className="text-sm font-semibold text-ink">{provider.name}</span>
      </button>
      <div className="mt-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs text-ink/55">Send to</p>
          <p className="font-display text-xl text-ink">{provider.number}</p>
        </div>
        <CopyButton value={provider.number} label={`${provider.name} number`} />
      </div>
      <a
        href={ussdHref(provider.ussd)}
        onClick={onSelect}
        className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-md bg-forest px-3 py-2.5 text-sm font-medium text-cream"
      >
        Dial {provider.ussd}
      </a>
      <p className="mt-2 text-center text-[11px] text-ink/50">
        Tap on your phone to open the {provider.name} menu.
      </p>
    </div>
  );
}

function Card({ children }: { children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
      {children}
    </section>
  );
}

export function PaymentStep({
  bookingId,
  fullAmount,
  minDepositGhs,
  bank,
  momoProviders,
  summary,
}: {
  bookingId: string;
  fullAmount: string;
  minDepositGhs: number;
  bank: BankDetails;
  momoProviders: MomoProvider[];
  summary: ReactNode;
}) {
  const [mode, setMode] = useState<Mode>(null);
  const [momoId, setMomoId] = useState<MomoProvider["id"]>("MOMO_MTN");
  const [amount, setAmount] = useState(String(minDepositGhs));
  const [reference, setReference] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [state, formAction, pending] = useActionState(
    async (prev: BookingActionState, formData: FormData) => {
      const result = await submitBookingPaymentAction(prev, formData);
      if (result.error) {
        // The browser clears the file input when the form resets after the action.
        setFile(null);
      }
      return result;
    },
    initialState,
  );
  const [fileError, setFileError] = useState<string | null>(null);
  const inputId = useId();
  const fileRef = useRef<HTMLInputElement>(null);

  const full = Number(fullAmount);
  const paymentMethod =
    mode === "BANK" ? "BANK_TRANSFER" : mode === "MOMO" ? momoId : "";

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const next = event.target.files?.[0] ?? null;
    if (next && next.size > RECEIPT_MAX_BYTES) {
      setFile(null);
      setFileError(`Receipt must be under ${RECEIPT_MAX_LABEL}.`);
      event.target.value = "";
      return;
    }
    setFileError(null);
    setFile(next);
  }

  function clearFile() {
    setFile(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  const amountNumber = Number(amount);
  const amountValid =
    Number.isFinite(amountNumber) &&
    amountNumber >= minDepositGhs &&
    amountNumber <= full;
  const canSubmit =
    Boolean(paymentMethod) &&
    Boolean(file) &&
    amountValid &&
    reference.trim().length >= 4;

  return (
    <form
      action={formAction}
      className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]"
    >
      <input type="hidden" name="bookingId" value={bookingId} />
      <input type="hidden" name="paymentMethod" value={paymentMethod} />

      <div className="space-y-6">
        <Card>
          <h2 className="font-display text-2xl text-ink">Payment details</h2>
          <p className="text-sm text-ink/60">Choose how you&apos;d like to pay.</p>

          <div
            role="radiogroup"
            aria-label="Payment method"
            className="mt-4 grid gap-3 sm:grid-cols-3"
          >
            <MethodTile
              selected={mode === "BANK"}
              title="Bank transfer"
              hint={`Pay into our ${bank.bankBranch} account`}
              onSelect={() => setMode("BANK")}
            />
            <MethodTile
              selected={mode === "MOMO"}
              title="Mobile money"
              hint="MTN MoMo · Telecel Cash"
              onSelect={() => setMode("MOMO")}
            />
            <MethodTile
              selected={false}
              disabled
              title="Debit or credit card"
              hint="Visa · Mastercard"
              badge="Coming soon"
            />
          </div>

          {mode === null ? (
            <p className="mt-4 rounded-xl border border-dashed border-ink/15 px-4 py-3 text-sm text-ink/55">
              Select bank transfer or mobile money to see where to pay.
            </p>
          ) : null}

          {mode === "BANK" ? (
            <div className="mt-4 rounded-xl bg-forest/5 px-4 py-2">
              <div className="divide-y divide-ink/10">
                <DetailLine label="Account name" value={bank.accountName} />
                <DetailLine
                  label="Account number"
                  value={bank.accountNumber}
                />
                <DetailLine
                  label="Bank & branch"
                  value={bank.bankBranch}
                  copy={false}
                />
              </div>
              <p className="py-2 text-xs text-ink/60">
                Use your full name as the transfer narration so we can match
                your payment.
              </p>
            </div>
          ) : null}

          {mode === "MOMO" ? (
            <div className="mt-4 space-y-3 rounded-xl bg-forest/5 p-4">
              <div
                role="radiogroup"
                aria-label="Mobile money network"
                className="grid gap-3 sm:grid-cols-2"
              >
                {momoProviders.map((provider) => (
                  <MomoCard
                    key={provider.id}
                    provider={provider}
                    selected={momoId === provider.id}
                    onSelect={() => setMomoId(provider.id)}
                  />
                ))}
              </div>
              <p className="text-xs text-ink/60">
                Send to the number for your network, then note the transaction
                ID from the confirmation SMS.
              </p>
            </div>
          ) : null}
        </Card>

        <Card>
          <h2 className="font-display text-2xl text-ink">Confirm your payment</h2>
          <p className="text-sm text-ink/60">
            After paying, tell us how much you sent and upload the receipt or
            screenshot.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold tracking-[0.12em] text-ink/55 uppercase">
                Amount paid (GHS)
              </span>
              <input
                name="amountPaid"
                type="number"
                inputMode="decimal"
                min={minDepositGhs}
                max={full || undefined}
                step="0.01"
                required
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                className={inputClass}
              />
              <span className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setAmount(String(minDepositGhs))}
                  className="rounded-full border border-ink/15 px-3 py-1 text-xs text-ink hover:bg-cream"
                >
                  Deposit {formatPublicPrice(minDepositGhs)}
                </button>
                <button
                  type="button"
                  onClick={() => setAmount(fullAmount)}
                  className="rounded-full border border-ink/15 px-3 py-1 text-xs text-ink hover:bg-cream"
                >
                  Full {formatPublicPrice(fullAmount)}
                </button>
              </span>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold tracking-[0.12em] text-ink/55 uppercase">
                Transaction / reference ID
              </span>
              <input
                name="paymentReference"
                required
                minLength={4}
                maxLength={80}
                placeholder="e.g. 7745012345"
                value={reference}
                onChange={(event) => setReference(event.target.value)}
                className={inputClass}
              />
            </label>
          </div>

          <input
            ref={fileRef}
            id={inputId}
            name="receipt"
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            onChange={onFileChange}
            className="sr-only"
          />
          {file ? (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-forest/25 bg-forest/5 px-4 py-3">
              <p className="min-w-0 truncate text-sm font-medium text-ink">
                {file.name}
              </p>
              <div className="flex gap-2">
                <label
                  htmlFor={inputId}
                  className="cursor-pointer rounded-md border border-ink/15 bg-white px-3 py-1.5 text-xs font-medium text-ink"
                >
                  Replace
                </label>
                <button
                  type="button"
                  onClick={clearFile}
                  className="rounded-md border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-800"
                >
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <label
              htmlFor={inputId}
              className="mt-4 flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-forest/30 bg-forest/5 px-4 py-6 text-center hover:border-forest"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-forest text-cream">
                <PortalIcon name="plus" className="h-5 w-5" />
              </span>
              <span className="text-sm font-medium text-forest">
                Upload receipt or screenshot
              </span>
              <span className="text-xs text-ink/55">
                JPEG, PNG, WebP or PDF · max {RECEIPT_MAX_LABEL}
              </span>
            </label>
          )}
          {fileError ? (
            <p className="mt-2 text-sm text-red-700">{fileError}</p>
          ) : null}
        </Card>

        <div className="rounded-2xl bg-forest/5 p-5 sm:p-6">
          <h2 className="font-semibold text-ink">Need help with your payment?</h2>
          <p className="mt-1 text-sm text-ink/65">
            Call reception on {CONTACT_PHONE}, or{" "}
            <a
              href={whatsappHref(CONTACT_WHATSAPP_PHONE)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-forest underline underline-offset-2"
            >
              message us on WhatsApp
            </a>
            . Your bed is held for you once your deposit proof is submitted.
          </p>
        </div>
      </div>

      <aside className="space-y-4 rounded-2xl border border-ink/10 bg-white p-5 lg:sticky lg:top-24">
        {summary}
        <div className="flex items-baseline justify-between border-t border-ink/10 pt-4">
          <span className="font-semibold text-ink">Paying now</span>
          <span className="font-display text-3xl text-ink">
            {amountValid ? formatPublicPrice(amountNumber) : "—"}
          </span>
        </div>
        <ActionStatus error={state.error} />
        <button
          type="submit"
          disabled={!canSubmit || pending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-forest px-4 py-3 text-sm font-medium text-cream disabled:opacity-50"
        >
          {pending ? "Submitting…" : "Submit payment & reserve bed"}
          <PortalIcon name="chevronRight" className="h-4 w-4" />
        </button>
        <p className="text-xs text-ink/55">
          {!paymentMethod
            ? "Choose a payment method to continue."
            : !file
              ? "Upload your receipt to continue."
              : "Management confirms your bed after checking the payment. Deposits are non-refundable once accepted."}
        </p>
      </aside>
    </form>
  );
}
