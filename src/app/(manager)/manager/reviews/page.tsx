import Link from "next/link";

import {
  PortalTable,
  SectionCard,
  SegmentedTabs,
  StatusPill,
} from "@/components/portal";
import { PortalShell } from "@/components/portal-shell";
import { expireBookingById } from "@/server/actions/bookings";
import { requireRole } from "@/server/auth/guards";
import { getManagerReviewQueue } from "@/server/queries/bookings";

export const instant = false;

type ReviewsPageProps = {
  searchParams: Promise<{ proof?: string }>;
};

export default async function ManagerReviewsPage({
  searchParams,
}: ReviewsPageProps) {
  const session = await requireRole("MANAGER", "/manager/reviews");
  const params = await searchParams;
  const onlyWithProof = params.proof !== "all";
  const residenceId = session.user.residenceId;

  const pendingAll = await getManagerReviewQueue({
    onlyWithProof: false,
    residenceId,
  });

  for (const row of pendingAll) {
    if (!row.receiptUrl && row.expiresAt.getTime() < Date.now()) {
      await expireBookingById(row.id, "booking.expire_on_manager_queue");
    }
  }

  const queue = await getManagerReviewQueue({ onlyWithProof, residenceId });

  return (
    <PortalShell
      title="Review queue"
      description="Confirm non-refundable deposits (GHS 1,000+) to occupy beds, or reject to release inventory."
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      <SegmentedTabs
        tabs={[
          {
            href: "/manager/reviews",
            label: "With deposit proof",
            active: onlyWithProof,
          },
          {
            href: "/manager/reviews?proof=all",
            label: "All pending",
            active: !onlyWithProof,
          },
        ]}
      />

      <SectionCard title="Pending bookings">
        <PortalTable
          rows={queue}
          rowKey={(row) => row.id}
          empty="No bookings in this queue right now."
          columns={[
            {
              key: "resident",
              header: "Resident",
              cell: (row) => (
                <div>
                  <p className="font-medium text-ink">{row.residentName}</p>
                  <p className="text-xs text-ink/55">
                    {row.roomTypeName} · {row.roomLabel}-{row.bedLabel}
                  </p>
                </div>
              ),
            },
            {
              key: "payment",
              header: "Payment",
              cell: (row) => {
                const hasProof = Boolean(
                  row.receiptUrl && row.paymentReference && row.amountPaid,
                );
                return (
                  <div>
                    <p className="tabular-nums text-ink/80">
                      Full GHS {row.amount}
                    </p>
                    {hasProof ? (
                      <p className="text-xs text-ink/55">
                        Paid GHS {row.amountPaid} · {row.paymentReference}
                      </p>
                    ) : (
                      <p className="text-xs text-amber-800">
                        Deposit due by {row.expiresAt.toLocaleString()}
                      </p>
                    )}
                  </div>
                );
              },
            },
            {
              key: "status",
              header: "Proof",
              cell: (row) => {
                const hasProof = Boolean(
                  row.receiptUrl && row.paymentReference && row.amountPaid,
                );
                return (
                  <StatusPill tone={hasProof ? "ok" : "warn"}>
                    {hasProof ? "Ready" : "Awaiting"}
                  </StatusPill>
                );
              },
            },
            {
              key: "actions",
              header: "",
              className: "text-right",
              cell: (row) => {
                const hasProof = Boolean(
                  row.receiptUrl && row.paymentReference && row.amountPaid,
                );
                return (
                  <Link
                    href={`/manager/reviews/${row.id}`}
                    className={
                      hasProof
                        ? "rounded-md bg-forest px-3 py-1.5 text-sm font-medium text-cream"
                        : "text-sm font-medium text-forest underline-offset-2 hover:underline"
                    }
                  >
                    {hasProof ? "Review" : "Open"}
                  </Link>
                );
              },
            },
          ]}
        />
      </SectionCard>
    </PortalShell>
  );
}
