import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { SectionCard } from "@/components/portal";
import { PortalShell } from "@/components/portal-shell";
import { TenancyAgreementDocument } from "@/components/resident/tenancy-agreement-document";
import { TenancyAgreementForm } from "@/components/resident/tenancy-agreement-form";
import {
  isUnpaidApplicationExpired,
  isUnpaidApplicationOpen,
} from "@/lib/booking";
import { formatDateTime } from "@/lib/dates";
import {
  hasAcceptedCurrentAgreement,
  TENANCY_AGREEMENT_VERSION,
} from "@/lib/tenancy-agreement";
import { expireBookingById } from "@/server/actions/bookings";
import { requireRole } from "@/server/auth/guards";
import { db } from "@/server/db";
import { bookings, users } from "@/server/db/schema";
import { getBookingForResident } from "@/server/queries/bookings";
import { getAppSettings } from "@/server/settings";

export const instant = false;

type AgreementPageProps = {
  params: Promise<{ id: string }>;
};

export default async function TenancyAgreementPage({
  params,
}: AgreementPageProps) {
  const { id } = await params;
  const session = await requireRole(
    "RESIDENT",
    `/resident/bookings/${id}/agreement`,
  );
  const settings = await getAppSettings();

  let booking = await getBookingForResident(id, session.user.id);
  if (!booking) {
    notFound();
  }

  if (isUnpaidApplicationExpired(booking)) {
    await expireBookingById(booking.id, "booking.expire_on_agreement_view");
    booking = await getBookingForResident(id, session.user.id);
    if (!booking) {
      notFound();
    }
  }

  const accepted = hasAcceptedCurrentAgreement({
    agreementAcceptedAt: booking.agreementAcceptedAt,
    agreementVersion: booking.agreementVersion,
  });
  const applicationOpen = isUnpaidApplicationOpen(booking);

  if (!accepted && applicationOpen) {
    const [resident] = await db
      .select({
        houseRulesAcceptedAt: users.houseRulesAcceptedAt,
        houseRulesVersion: users.houseRulesVersion,
      })
      .from(users)
      .where(eq(users.id, session.user.id))
      .limit(1);

    if (
      hasAcceptedCurrentAgreement({
        agreementAcceptedAt: resident?.houseRulesAcceptedAt ?? null,
        agreementVersion: resident?.houseRulesVersion ?? null,
      })
    ) {
      await db
        .update(bookings)
        .set({
          agreementAcceptedAt: resident!.houseRulesAcceptedAt!,
          agreementVersion: TENANCY_AGREEMENT_VERSION,
        })
        .where(eq(bookings.id, booking.id));
      redirect(`/resident/bookings/${booking.id}`);
    }
  }

  const canAccept = applicationOpen && !accepted;

  if (accepted && booking.paymentStatus === "PENDING" && !booking.receiptUrl) {
    redirect(`/resident/bookings/${booking.id}`);
  }

  return (
    <PortalShell
      title={`${booking.roomLabel}-${booking.bedLabel}`}
      description={`${booking.roomTypeName} · tenancy agreement`}
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      <SectionCard
        title="Read before you pay"
        description="Accept this agreement to unlock deposit or full payment submission for this booking."
      >
        <div className="max-h-[min(60vh,36rem)] overflow-y-auto rounded-xl border border-ink/10 bg-cream/40 p-5 sm:p-6">
          <TenancyAgreementDocument />
        </div>
      </SectionCard>

      {canAccept ? (
        <SectionCard title="Accept to continue">
          <TenancyAgreementForm bookingId={booking.id} />
        </SectionCard>
      ) : (
        <SectionCard title="Agreement status">
          <div className="space-y-3 text-sm text-ink/70">
            {accepted ? (
              <p>
                Accepted
                {booking.agreementAcceptedAt
                  ? ` on ${formatDateTime(booking.agreementAcceptedAt, settings)}`
                  : ""}
                {booking.agreementVersion
                  ? ` (version ${booking.agreementVersion})`
                  : ""}
                .
              </p>
            ) : (
              <p>
                This booking can no longer accept the agreement
                {booking.paymentStatus !== "PENDING"
                  ? ` (status ${booking.paymentStatus})`
                  : booking.receiptUrl
                    ? " because deposit proof is already on file"
                    : " because the application has expired"}
                .
              </p>
            )}
            <Link
              href={`/resident/bookings/${booking.id}`}
              className="inline-flex text-sm font-medium text-forest underline-offset-2 hover:underline"
            >
              Back to booking
            </Link>
          </div>
        </SectionCard>
      )}
    </PortalShell>
  );
}
