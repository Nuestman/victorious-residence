import Link from "next/link";
import { notFound } from "next/navigation";

import { BookingManagePanel } from "@/components/booking/booking-manage-panel";
import {
  DetailGrid,
  SectionCard,
  StatusPill,
} from "@/components/portal";
import { PortalShell } from "@/components/portal-shell";
import { PaymentProofForm } from "@/components/resident/payment-proof-form";
import {
  MIN_RESERVATION_DEPOSIT_GHS,
  parseMoneyAmount,
} from "@/lib/booking";
import { expireBookingById } from "@/server/actions/bookings";
import { requireRole } from "@/server/auth/guards";
import {
  getBookingForResident,
  getUpgradeBedOptions,
} from "@/server/queries/bookings";

export const instant = false;

type BookingDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function BookingDetailPage({
  params,
}: BookingDetailPageProps) {
  const { id } = await params;
  const session = await requireRole("RESIDENT", `/resident/bookings/${id}`);

  let booking = await getBookingForResident(id, session.user.id);
  if (!booking) {
    notFound();
  }

  if (
    booking.paymentStatus === "PENDING" &&
    !booking.receiptUrl &&
    booking.expiresAt.getTime() < Date.now()
  ) {
    await expireBookingById(booking.id, "booking.expire_on_view");
    booking = await getBookingForResident(id, session.user.id);
    if (!booking) {
      notFound();
    }
  }

  const canSubmitProof =
    booking.paymentStatus === "PENDING" &&
    !booking.receiptUrl &&
    booking.expiresAt.getTime() >= Date.now();

  const reserved =
    booking.paymentStatus === "PENDING" && Boolean(booking.receiptUrl);
  const paid = booking.amountPaid ? parseMoneyAmount(booking.amountPaid) : null;
  const full = parseMoneyAmount(booking.amount) ?? 0;
  const remaining =
    paid !== null ? Math.max(0, Math.round((full - paid) * 100) / 100) : null;

  const canManage =
    booking.paymentStatus === "PENDING" ||
    booking.paymentStatus === "SUCCESS";
  const upgradeOptions = canManage
    ? await getUpgradeBedOptions(booking.residenceId, booking.bedSpaceId)
    : [];

  const statusLabel =
    booking.paymentStatus === "PENDING" && reserved
      ? "Deposit submitted — awaiting review"
      : booking.paymentStatus;

  const statusTone =
    booking.paymentStatus === "SUCCESS"
      ? "ok"
      : booking.paymentStatus === "FAILED"
        ? "danger"
        : "warn";

  return (
    <PortalShell
      title={`${booking.roomLabel}-${booking.bedLabel}`}
      description={`${booking.roomTypeName} · full price GHS ${booking.amount}`}
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      <Link
        href="/resident/bookings"
        className="text-sm font-medium text-forest underline-offset-2 hover:underline"
      >
        Back to my bookings
      </Link>

      <SectionCard title="Booking details">
        <DetailGrid
          fields={[
            {
              label: "Status",
              value: <StatusPill tone={statusTone}>{statusLabel}</StatusPill>,
            },
            {
              label: "Bed status",
              value: <StatusPill tone="muted">{booking.bedStatus}</StatusPill>,
            },
            {
              label: "Reservation",
              value:
                reserved || booking.paymentStatus === "SUCCESS"
                  ? "Reserved (deposit on file)"
                  : `Not reserved until GHS ${MIN_RESERVATION_DEPOSIT_GHS.toLocaleString("en-GH")}+ deposit`,
            },
            {
              label: reserved ? "Application started" : "Apply by",
              value: reserved
                ? booking.createdAt.toLocaleString()
                : booking.expiresAt.toLocaleString(),
            },
            ...(booking.amountPaid
              ? [
                  {
                    label: "Amount paid (claimed)",
                    value: `GHS ${booking.amountPaid}${
                      remaining !== null && remaining > 0
                        ? ` · balance GHS ${remaining.toFixed(2)}`
                        : remaining === 0
                          ? " · paid in full"
                          : ""
                    }`,
                  },
                ]
              : []),
            ...(booking.paymentReference
              ? [
                  {
                    label: "Payment reference",
                    value: booking.paymentReference,
                  },
                ]
              : []),
            ...(booking.reviewNote
              ? [
                  {
                    label: "Review note",
                    value: booking.reviewNote,
                    wide: true,
                  },
                ]
              : []),
          ]}
        />
      </SectionCard>

      {booking.receiptUrl ? (
        <SectionCard title="Receipt on file">
          {booking.receiptUrl.startsWith("data:image/") ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={booking.receiptUrl}
              alt="Uploaded payment receipt"
              className="max-h-80 max-w-full rounded-xl border border-ink/10 object-contain"
            />
          ) : (
            <p className="text-sm text-ink/65">
              Receipt uploaded
              {booking.receiptUrl.startsWith("data:application/pdf")
                ? " (PDF)"
                : ""}
              .
            </p>
          )}
        </SectionCard>
      ) : null}

      {canSubmitProof ? (
        <SectionCard
          title="Pay deposit to reserve"
          description={`Pay at least GHS ${MIN_RESERVATION_DEPOSIT_GHS.toLocaleString("en-GH")} by MoMo or bank transfer (non-refundable). The bed is only reserved after you submit this proof. Full price is GHS ${booking.amount}.`}
        >
          <div className="max-w-lg rounded-xl border border-forest/20 bg-cream/60 p-5">
            <PaymentProofForm
              bookingId={booking.id}
              fullAmount={booking.amount}
            />
          </div>
        </SectionCard>
      ) : null}

      {canManage ? (
        <SectionCard title="Manage booking">
          <BookingManagePanel
            bookingId={booking.id}
            mode="resident"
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
