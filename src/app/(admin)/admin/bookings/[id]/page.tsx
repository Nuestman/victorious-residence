import { notFound } from "next/navigation";

import { BookingManagePanel } from "@/components/booking/booking-manage-panel";
import { ReviewActionsForm } from "@/components/manager/review-actions-form";
import { SectionCard, StatusPill } from "@/components/portal";
import { PortalShell } from "@/components/portal-shell";
import { UserAvatar } from "@/components/site/user-avatar";
import { PaymentBalanceSummary } from "@/components/staff/payment-balance-summary";
import { PaymentReminderButton } from "@/components/staff/payment-reminder-button";
import {
  getBookingStatusDisplay,
  getPaymentBalance,
  isUnpaidApplicationExpired,
} from "@/lib/booking";
import { formatDateTime } from "@/lib/dates";
import { getAdminCampusContext } from "@/server/admin-residence";
import { expireBookingById } from "@/server/actions/bookings";
import { requireAdmin } from "@/server/auth/guards";
import { getAppSettings } from "@/server/settings";
import {
  getManagerBooking,
  getUpgradeBedOptions,
} from "@/server/queries/bookings";

export const instant = false;

type AdminBookingDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminBookingDetailPage({
  params,
}: AdminBookingDetailPageProps) {
  const { id } = await params;
  const session = await requireAdmin(`/admin/bookings/${id}`);
  const { residenceId } = await getAdminCampusContext();
  const settings = await getAppSettings();

  let booking = await getManagerBooking(id);
  if (!booking || (residenceId && booking.residenceId !== residenceId)) {
    notFound();
  }

  if (isUnpaidApplicationExpired(booking)) {
    await expireBookingById(booking.id, "booking.expire_on_admin_view");
    booking = await getManagerBooking(id);
    if (!booking || (residenceId && booking.residenceId !== residenceId)) {
      notFound();
    }
  }

  const hasProof = Boolean(
    booking.receiptUrl && booking.paymentReference && booking.amountPaid,
  );
  const canReview = booking.paymentStatus === "PENDING";
  const canManage =
    booking.paymentStatus === "PENDING" ||
    booking.paymentStatus === "SUCCESS";
  const balance = getPaymentBalance(booking.amount, booking.amountPaid);
  const upgradeOptions = canManage
    ? await getUpgradeBedOptions(booking.residenceId, booking.bedSpaceId)
    : [];

  const status = getBookingStatusDisplay({
    paymentStatus: booking.paymentStatus,
    closedReason: booking.closedReason,
    reviewNote: booking.reviewNote,
    hasDepositProof: Boolean(booking.receiptUrl),
  });

  return (
    <PortalShell
      title={`${booking.roomLabel}-${booking.bedLabel}`}
      description={`${booking.roomTypeName} · ${balance.label}`}
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      <SectionCard title="Booking">
        <div className="grid items-stretch gap-4 md:grid-cols-3">
          <div className="flex flex-col justify-center rounded-2xl border border-ink/10 bg-white px-5 py-5 sm:px-6 md:col-span-2">
            <div className="space-y-2 border-b border-ink/10 pb-5">
              <p className="font-display text-4xl leading-tight text-ink sm:text-5xl">
                {booking.residentName}
              </p>
              <p className="text-lg text-ink/60 sm:text-xl">
                {booking.residentEmail}
                {booking.residentPhone ? ` · ${booking.residentPhone}` : ""}
              </p>
            </div>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div className="space-y-1">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  Payment status
                </dt>
                <dd>
                  <StatusPill tone={status.tone}>{status.label}</StatusPill>
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  Bed status
                </dt>
                <dd>
                  <StatusPill tone="muted">{booking.bedStatus}</StatusPill>
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  Payment reference
                </dt>
                <dd className="font-medium text-ink">
                  {booking.paymentReference ?? "—"}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  Tenancy agreement
                </dt>
                <dd className="font-medium text-ink">
                  {booking.agreementAcceptedAt
                    ? `Accepted ${formatDateTime(booking.agreementAcceptedAt, settings)}${
                        booking.agreementVersion
                          ? ` · v${booking.agreementVersion}`
                          : ""
                      }`
                    : "Not accepted"}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  {booking.receiptUrl ? "Reservation" : "Application due"}
                </dt>
                <dd className="font-medium text-ink">
                  {booking.receiptUrl
                    ? "Held until approve / reject (deposit non-refundable)"
                    : formatDateTime(booking.expiresAt, settings)}
                </dd>
              </div>
              {booking.reviewNote ? (
                <div className="space-y-1 sm:col-span-2">
                  <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                    Review note
                  </dt>
                  <dd className="font-medium text-ink">{booking.reviewNote}</dd>
                </div>
              ) : null}
            </dl>
          </div>
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-cream md:col-span-1">
            <UserAvatar
              name={booking.residentName}
              imageUrl={booking.residentAvatarUrl}
              fill="cover"
            />
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Payment tracking">
        <div className="space-y-4">
          <PaymentBalanceSummary
            amount={booking.amount}
            amountPaid={booking.amountPaid}
          />
          <PaymentReminderButton
            bookingId={booking.id}
            remaining={balance.remaining}
          />
        </div>
      </SectionCard>

      {booking.receiptUrl ? (
        <SectionCard title="Deposit receipt">
          {booking.receiptUrl.startsWith("data:image/") ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={booking.receiptUrl}
              alt="Resident payment receipt"
              className="max-h-96 max-w-full rounded-xl border border-ink/10 object-contain"
            />
          ) : booking.receiptUrl.startsWith("data:application/pdf") ? (
            <p className="text-sm text-ink/65">
              PDF receipt on file (embedded). Ask resident to resend as image if
              you need a visual check.
            </p>
          ) : (
            <p className="text-sm text-ink/65">Receipt on file.</p>
          )}
        </SectionCard>
      ) : (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          No deposit receipt yet — the bed is not reserved. You can close the
          application if needed.
        </p>
      )}

      {canReview ? (
        <SectionCard title="Decision">
          <ReviewActionsForm bookingId={booking.id} hasProof={hasProof} />
        </SectionCard>
      ) : (
        <p className="text-sm text-ink/65">
          This booking is already {booking.paymentStatus.toLowerCase()}.
        </p>
      )}

      {canManage ? (
        <SectionCard title="Manage booking">
          <BookingManagePanel
            bookingId={booking.id}
            mode="staff"
            paymentStatus={booking.paymentStatus}
            hasDeposit={Boolean(booking.receiptUrl || booking.amountPaid)}
            isOccupied={
              booking.paymentStatus === "SUCCESS" ||
              booking.bedStatus === "OCCUPIED"
            }
            currentAmount={booking.amount}
            amountPaid={booking.amountPaid}
            upgradeOptions={upgradeOptions}
            hideHeading
          />
        </SectionCard>
      ) : null}
    </PortalShell>
  );
}
