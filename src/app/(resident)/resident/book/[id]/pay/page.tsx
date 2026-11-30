import { redirect } from "next/navigation";

import { BookingStepper } from "@/components/booking-flow/booking-stepper";
import { PaymentStep } from "@/components/booking-flow/payment-step";
import { SummaryRow } from "@/components/booking-flow/summary-row";
import { PortalShell } from "@/components/portal-shell";
import { floorLabel, formatPublicPrice } from "@/lib/booking";
import { momoProviders } from "@/lib/payment-details";
import { billingPeriodLabel } from "@/lib/settings";
import { hasAcceptedCurrentAgreement } from "@/lib/tenancy-agreement";
import { requireRole } from "@/server/auth/guards";
import {
  isOpenApplication,
  loadFlowBooking,
} from "@/server/booking-flow-guard";
import { getUserProfile } from "@/server/queries/profile";
import { getAppSettings } from "@/server/settings";

export const instant = false;

type PayPageProps = { params: Promise<{ id: string }> };

export default async function BookingPayPage({ params }: PayPageProps) {
  const { id } = await params;
  const session = await requireRole("RESIDENT", `/resident/book/${id}/pay`);

  const [booking, profile, settings] = await Promise.all([
    loadFlowBooking(id, session.user.id),
    getUserProfile(session.user.id),
    getAppSettings(),
  ]);

  if (!isOpenApplication(booking)) {
    redirect(`/resident/book/${booking.id}/confirmed`);
  }

  const accepted =
    hasAcceptedCurrentAgreement({
      agreementAcceptedAt: booking.agreementAcceptedAt,
      agreementVersion: booking.agreementVersion,
    }) ||
    hasAcceptedCurrentAgreement({
      agreementAcceptedAt: profile?.houseRulesAcceptedAt ?? null,
      agreementVersion: profile?.houseRulesVersion ?? null,
    });
  if (!accepted) {
    redirect(`/resident/book/${booking.id}/review`);
  }

  return (
    <PortalShell
      title="One last step to your next home."
      description="Pay by bank transfer or mobile money, then confirm your payment here."
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      <BookingStepper current={3} />
      <PaymentStep
        bookingId={booking.id}
        fullAmount={booking.amount}
        minDepositGhs={settings.minDepositGhs}
        bank={settings.bank}
        momoProviders={momoProviders(settings)}
        summary={
          <>
            <h2 className="font-display text-2xl text-ink">Your next home</h2>
            <div className="rounded-xl bg-forest/5 px-4 py-3">
              <p className="font-display text-xl text-forest">
                Room {booking.roomLabel} · Bed {booking.bedLabel}
              </p>
              <p className="text-xs text-ink/60">
                {booking.residenceName} · {floorLabel(booking.floor)} ·{" "}
                {booking.roomTypeName}
              </p>
            </div>
            <dl className="divide-y divide-ink/5">
              <SummaryRow label="Resident" value={profile?.fullName ?? "—"} />
              <SummaryRow label="Student ID" value={profile?.studentId ?? "—"} />
              <SummaryRow
                label="Bed price"
                value={`${formatPublicPrice(booking.amount)} ${billingPeriodLabel(settings.billingPeriod)}`}
              />
              <SummaryRow
                label="Minimum deposit"
                value={formatPublicPrice(settings.minDepositGhs)}
              />
            </dl>
          </>
        }
      />
    </PortalShell>
  );
}
