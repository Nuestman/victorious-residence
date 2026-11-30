import Link from "next/link";
import { redirect } from "next/navigation";

import { BookingStepper } from "@/components/booking-flow/booking-stepper";
import { ReviewConfirmForm } from "@/components/booking-flow/review-confirm-form";
import { SummaryRow } from "@/components/booking-flow/summary-row";
import { PortalIcon } from "@/components/portal-icons";
import { PortalShell } from "@/components/portal-shell";
import { floorLabel, formatPublicPrice } from "@/lib/booking";
import { formatDate } from "@/lib/dates";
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

function agreementPoints(minDepositGhs: number) {
  return [
    `Your bed is reserved only after a deposit of at least ${formatPublicPrice(minDepositGhs)} is submitted and recorded.`,
    "Accepted deposits are non-refundable, including if you cancel later.",
    "Final allocation is confirmed by management after reviewing your payment.",
    "House rules on conduct, guests, and shared spaces apply throughout your stay.",
  ];
}

type ReviewPageProps = { params: Promise<{ id: string }> };

export default async function BookingReviewPage({ params }: ReviewPageProps) {
  const { id } = await params;
  const session = await requireRole("RESIDENT", `/resident/book/${id}/review`);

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

  const school = profile?.universityName
    ? profile.universityShortName
      ? `${profile.universityShortName} — ${profile.universityName}`
      : profile.universityName
    : null;
  const campus = profile?.universityCampusName
    ? profile.universityCampusTown
      ? `${profile.universityCampusName} (${profile.universityCampusTown})`
      : profile.universityCampusName
    : null;
  const missingDetails = !profile?.studentId || !school;

  return (
    <PortalShell
      title="Almost there — check your booking."
      description="Make sure everything looks right before you pay."
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      <BookingStepper current={2} />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <h2 className="font-display text-2xl text-ink">Your new space</h2>
              <Link
                href="/resident/book"
                className="text-sm font-medium text-forest underline-offset-2 hover:underline"
              >
                Change bed
              </Link>
            </div>
            <div className="mt-4 rounded-xl bg-forest/5 px-5 py-4">
              <p className="font-display text-3xl text-forest">
                Room {booking.roomLabel} · Bed {booking.bedLabel}
              </p>
              <p className="mt-1 text-sm text-ink/65">
                {booking.residenceName} · {floorLabel(booking.floor)} ·{" "}
                {booking.roomTypeName}
              </p>
            </div>
            {(booking.amenities ?? []).length > 0 ? (
              <ul className="mt-5 grid gap-2 text-sm text-ink/70 sm:grid-cols-2">
                {(booking.amenities ?? []).map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <PortalIcon name="check" className="h-4 w-4 text-forest" />
                    {item}
                  </li>
                ))}
              </ul>
            ) : null}
          </section>

          <section className="rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <h2 className="font-display text-2xl text-ink">Resident details</h2>
              <Link
                href="/profile"
                className="text-sm font-medium text-forest underline-offset-2 hover:underline"
              >
                Edit profile
              </Link>
            </div>
            <dl className="mt-3 divide-y divide-ink/5">
              <SummaryRow label="Full name" value={profile?.fullName ?? "—"} />
              <SummaryRow label="Student ID" value={profile?.studentId ?? "—"} />
              <SummaryRow label="School / university" value={school ?? "—"} />
              <SummaryRow label="University campus" value={campus ?? "—"} />
              <SummaryRow label="Phone" value={profile?.phone ?? "—"} />
            </dl>
            {missingDetails ? (
              <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
                Add your student ID and school on your profile so management
                can verify your booking faster.
              </p>
            ) : null}
          </section>

          <section className="rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
            <h2 className="font-display text-2xl text-ink">
              Tenancy agreement — key points
            </h2>
            <ol className="mt-4 space-y-3">
              {agreementPoints(settings.minDepositGhs).map((point, index) => (
                <li key={point} className="flex gap-3 text-sm text-ink/75">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-forest/10 text-xs font-semibold text-forest">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="pt-1">{point}</span>
                </li>
              ))}
            </ol>
            <Link
              href="/resident/agreement"
              target="_blank"
              className="mt-4 inline-flex text-sm font-medium text-forest underline-offset-2 hover:underline"
            >
              Read the full agreement
            </Link>
          </section>
        </div>

        <aside className="space-y-4 rounded-2xl border border-ink/10 bg-white p-5 lg:sticky lg:top-24">
          <h2 className="font-display text-2xl text-ink">Price summary</h2>
          <dl className="divide-y divide-ink/5">
            <SummaryRow
              label="Bed price"
              value={`${formatPublicPrice(booking.amount)} ${billingPeriodLabel(settings.billingPeriod)}`}
            />
            {settings.academicYearLabel ? (
              <SummaryRow
                label="Academic year"
                value={settings.academicYearLabel}
              />
            ) : null}
            <SummaryRow
              label="Minimum deposit to reserve"
              value={formatPublicPrice(settings.minDepositGhs)}
            />
            <SummaryRow
              label="Pay deposit by"
              value={formatDate(booking.expiresAt, settings)}
            />
          </dl>
          <div className="flex items-baseline justify-between border-t border-ink/10 pt-4">
            <span className="font-semibold text-ink">Total</span>
            <span className="font-display text-3xl text-ink">
              {formatPublicPrice(booking.amount)}
            </span>
          </div>
          <ReviewConfirmForm
            bookingId={booking.id}
            alreadyAccepted={accepted}
          />
          <p className="text-xs text-ink/55">
            Pay the deposit now and the balance later, or pay in full.
          </p>
        </aside>
      </div>
    </PortalShell>
  );
}
