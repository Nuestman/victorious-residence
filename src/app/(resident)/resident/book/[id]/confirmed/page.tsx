import Link from "next/link";
import { redirect } from "next/navigation";

import { PrintButton } from "@/components/booking-flow/print-button";
import { SummaryRow } from "@/components/booking-flow/summary-row";
import { PortalIcon } from "@/components/portal-icons";
import { PortalShell } from "@/components/portal-shell";
import {
  floorLabel,
  formatPublicPrice,
  getBookingStatusDisplay,
  getPaymentBalance,
} from "@/lib/booking";
import {
  CONTACT_PHONE,
  splitContactPhones,
  telHref,
} from "@/lib/contact";
import { isPaymentMethod, paymentMethodLabel } from "@/lib/payment-details";
import { requireRole } from "@/server/auth/guards";
import {
  isOpenApplication,
  loadFlowBooking,
} from "@/server/booking-flow-guard";
import { getUserProfile } from "@/server/queries/profile";

export const instant = false;

const MOVE_IN_STEPS = [
  {
    title: "Save your confirmation",
    body: "Keep a copy of this page and your payment receipt.",
  },
  {
    title: "Wait for approval",
    body: "Management checks your payment and confirms your bed. You'll see the status update here and under My bookings.",
  },
  {
    title: "Check in at reception",
    body: "Bring your student ID and confirmation. Settle any balance before or on arrival.",
  },
];

type ConfirmedPageProps = { params: Promise<{ id: string }> };

export default async function BookingConfirmedPage({
  params,
}: ConfirmedPageProps) {
  const { id } = await params;
  const session = await requireRole(
    "RESIDENT",
    `/resident/book/${id}/confirmed`,
  );

  const [booking, profile] = await Promise.all([
    loadFlowBooking(id, session.user.id),
    getUserProfile(session.user.id),
  ]);

  if (isOpenApplication(booking)) {
    redirect(`/resident/book/${booking.id}/review`);
  }

  const approved = booking.paymentStatus === "SUCCESS";
  const closed = booking.paymentStatus === "FAILED";
  const status = getBookingStatusDisplay({
    paymentStatus: booking.paymentStatus,
    closedReason: booking.closedReason,
    reviewNote: booking.reviewNote,
    hasDepositProof: Boolean(booking.receiptUrl),
  });
  const balance = getPaymentBalance(booking.amount, booking.amountPaid);
  const firstName = (profile?.fullName ?? session.user.name).split(" ")[0];
  const method = isPaymentMethod(booking.paymentMethod)
    ? paymentMethodLabel(booking.paymentMethod)
    : null;

  const title = approved
    ? `You're booked, ${firstName}.`
    : closed
      ? "This booking is closed."
      : `Payment received, ${firstName}.`;
  const description = approved
    ? `Your bed at ${booking.residenceName} is confirmed. We're glad you're staying.`
    : closed
      ? "You can start a new booking whenever you're ready."
      : "We've got your payment proof. Management will confirm your bed shortly.";

  return (
    <PortalShell
      title={title}
      description={description}
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      <section
        className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl px-5 py-5 sm:px-6 ${
          closed ? "border border-ink/10 bg-white" : "bg-forest text-cream"
        }`}
      >
        <div className="flex items-center gap-4">
          <span
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
              closed ? "bg-ink/5 text-ink/60" : "bg-cream text-forest"
            }`}
          >
            <PortalIcon
              name={closed ? "reject" : "check"}
              className="h-6 w-6"
            />
          </span>
          <div>
            <p className="font-display text-2xl">
              {approved
                ? "Your space is officially yours."
                : closed
                  ? status.label
                  : "Your bed is reserved pending confirmation."}
            </p>
            <p
              className={`text-sm ${closed ? "text-ink/60" : "text-cream/75"}`}
            >
              Booking #{booking.id.slice(0, 8).toUpperCase()}
              {booking.paymentReference
                ? ` · Ref ${booking.paymentReference}`
                : ""}
            </p>
          </div>
        </div>
        <span
          className={`text-xs font-semibold tracking-[0.14em] uppercase ${
            closed ? "text-ink/55" : "text-cream/85"
          }`}
        >
          {approved ? balance.label : status.label}
        </span>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <section className="rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
          <h2 className="font-display text-2xl text-ink">Your booking details</h2>
          <div className="mt-4 rounded-xl bg-forest/5 px-5 py-4">
            <p className="font-display text-3xl text-forest">
              Room {booking.roomLabel} · Bed {booking.bedLabel}
            </p>
            <p className="mt-1 text-sm text-ink/65">
              {booking.residenceName} · {floorLabel(booking.floor)} ·{" "}
              {booking.roomTypeName}
            </p>
          </div>
          <dl className="mt-4 divide-y divide-ink/5">
            <SummaryRow
              label="Resident"
              value={`${profile?.fullName ?? session.user.name}${
                profile?.studentId ? ` · ${profile.studentId}` : ""
              }`}
            />
            <SummaryRow
              label="Bed price"
              value={formatPublicPrice(booking.amount)}
            />
            {method ? <SummaryRow label="Paid via" value={method} /> : null}
            {booking.amountPaid ? (
              <SummaryRow
                label="Amount paid"
                value={formatPublicPrice(booking.amountPaid)}
                emphasis
              />
            ) : null}
            {booking.amountPaid ? (
              <SummaryRow
                label="Balance"
                value={
                  balance.remaining > 0
                    ? formatPublicPrice(balance.remaining)
                    : "Paid in full"
                }
              />
            ) : null}
            {booking.paymentReference ? (
              <SummaryRow
                label="Payment reference"
                value={booking.paymentReference}
              />
            ) : null}
            {booking.reviewNote ? (
              <SummaryRow label="Note from management" value={booking.reviewNote} />
            ) : null}
          </dl>
        </section>

        <aside className="rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
          <h2 className="font-display text-2xl text-ink">
            {closed ? "What next" : "Before you move in"}
          </h2>
          {closed ? (
            <p className="mt-3 text-sm text-ink/70">
              Pick another bed to start again. If you already paid, contact
              reception so we can help.
            </p>
          ) : (
            <ol className="mt-4 space-y-4">
              {MOVE_IN_STEPS.map((step, index) => (
                <li key={step.title} className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-forest/10 text-xs font-semibold text-forest">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-ink">{step.title}</p>
                    <p className="text-xs text-ink/60">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}
          <div className="mt-6 border-t border-ink/10 pt-4 text-sm">
            <p className="font-semibold text-ink">Need a hand?</p>
            <p className="text-ink/65">
              Call reception:{" "}
              {splitContactPhones(CONTACT_PHONE).map((phone, index) => (
                <span key={phone}>
                  {index > 0 ? " · " : null}
                  <a
                    href={telHref(phone)}
                    className="font-medium text-forest underline-offset-2 hover:underline"
                  >
                    {phone}
                  </a>
                </span>
              ))}
            </p>
          </div>
        </aside>
      </div>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink/10 bg-white px-5 py-5 sm:px-6 print:hidden">
        <div>
          <p className="font-semibold text-ink">Everything you need, in one place.</p>
          <p className="text-sm text-ink/60">
            Cancel or change rooms from your booking page.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {closed ? (
            <Link
              href="/resident/book"
              className="inline-flex items-center justify-center rounded-md bg-forest px-4 py-2.5 text-sm font-medium text-cream"
            >
              Book a room
            </Link>
          ) : (
            <PrintButton />
          )}
          <Link
            href={`/resident/bookings/${booking.id}`}
            className="inline-flex items-center justify-center rounded-md border border-ink/15 bg-white px-4 py-2.5 text-sm font-medium text-ink hover:bg-cream"
          >
            View booking
          </Link>
          <Link
            href="/resident"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-forest px-4 py-2.5 text-sm font-medium text-cream"
          >
            Back to dashboard
            <PortalIcon name="chevronRight" className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </PortalShell>
  );
}
