import { eq } from "drizzle-orm";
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
  getBookingStatusDisplay,
  isUnpaidApplicationExpired,
  formatPublicPrice,
  isUnpaidApplicationOpen,
  parseMoneyAmount,
} from "@/lib/booking";
import { formatDateTime } from "@/lib/dates";
import { hasAcceptedCurrentAgreement } from "@/lib/tenancy-agreement";
import { expireBookingById } from "@/server/actions/bookings";
import { requireRole } from "@/server/auth/guards";
import { db } from "@/server/db";
import { users } from "@/server/db/schema";
import {
  getBookingForResident,
  getUpgradeBedOptions,
} from "@/server/queries/bookings";
import { getAppSettings } from "@/server/settings";

export const instant = false;

type BookingDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function BookingDetailPage({
  params,
}: BookingDetailPageProps) {
  const { id } = await params;
  const session = await requireRole("RESIDENT", `/resident/bookings/${id}`);
  const settings = await getAppSettings();
  const minDeposit = formatPublicPrice(settings.minDepositGhs);

  let booking = await getBookingForResident(id, session.user.id);
  if (!booking) {
    notFound();
  }

  if (isUnpaidApplicationExpired(booking)) {
    await expireBookingById(booking.id, "booking.expire_on_view");
    booking = await getBookingForResident(id, session.user.id);
    if (!booking) {
      notFound();
    }
  }

  const canSubmitProof = isUnpaidApplicationOpen(booking);

  const [resident] = await db
    .select({
      houseRulesAcceptedAt: users.houseRulesAcceptedAt,
      houseRulesVersion: users.houseRulesVersion,
    })
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);

  const agreementAccepted =
    hasAcceptedCurrentAgreement({
      agreementAcceptedAt: booking.agreementAcceptedAt,
      agreementVersion: booking.agreementVersion,
    }) ||
    hasAcceptedCurrentAgreement({
      agreementAcceptedAt: resident?.houseRulesAcceptedAt ?? null,
      agreementVersion: resident?.houseRulesVersion ?? null,
    });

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

  const status = getBookingStatusDisplay({
    paymentStatus: booking.paymentStatus,
    closedReason: booking.closedReason,
    reviewNote: booking.reviewNote,
    hasDepositProof: reserved,
  });

  return (
    <PortalShell
      title={`${booking.roomLabel}-${booking.bedLabel}`}
      description={`${booking.roomTypeName} · full price GHS ${booking.amount}`}
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      <SectionCard title="Booking details">
        <DetailGrid
          fields={[
            {
              label: "Status",
              value: <StatusPill tone={status.tone}>{status.label}</StatusPill>,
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
                  : `Not reserved until ${minDeposit}+ deposit`,
            },
            {
              label: "Tenancy agreement",
              value: agreementAccepted
                ? `Accepted${
                    (
                      booking.agreementAcceptedAt ??
                      resident?.houseRulesAcceptedAt
                    )
                      ? ` ${formatDateTime(
                          booking.agreementAcceptedAt ??
                            resident!.houseRulesAcceptedAt!,
                          settings,
                        )}`
                      : ""
                  }${
                    (
                      booking.agreementVersion ??
                      resident?.houseRulesVersion
                    )
                      ? ` · v${
                          booking.agreementVersion ??
                          resident?.houseRulesVersion
                        }`
                      : ""
                  }`
                : "Required before payment",
            },
            {
              label: reserved ? "Application started" : "Apply by",
              value: reserved
                ? formatDateTime(booking.createdAt, settings)
                : formatDateTime(booking.expiresAt, settings),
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

      {canSubmitProof && !agreementAccepted ? (
        <SectionCard
          title="Accept tenancy agreement"
          description="Read and accept the tenancy agreement before you can submit a deposit or full payment."
        >
          <Link
            href={`/resident/bookings/${booking.id}/agreement`}
            className="inline-flex items-center justify-center rounded-md bg-forest px-4 py-2.5 text-sm font-medium text-cream"
          >
            Read & accept agreement
          </Link>
        </SectionCard>
      ) : null}

      {canSubmitProof && agreementAccepted ? (
        <SectionCard
          title="Pay deposit to reserve"
          description={`Pay at least ${minDeposit} by MoMo or bank transfer (non-refundable), or pay the full bed price. The bed is only reserved after you submit this proof. Full price is GHS ${booking.amount}.`}
        >
          <div className="max-w-lg rounded-xl border border-forest/20 bg-cream/60 p-5">
            <PaymentProofForm
              bookingId={booking.id}
              fullAmount={booking.amount}
              minDepositGhs={settings.minDepositGhs}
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
