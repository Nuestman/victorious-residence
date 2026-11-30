import {
  PortalIconLink,
  PortalTable,
  SectionCard,
  SegmentedTabs,
  StatusPill,
} from "@/components/portal";
import { PortalShell } from "@/components/portal-shell";
import { getAdminCampusContext } from "@/server/admin-residence";
import { expireBookingById } from "@/server/actions/bookings";
import { requireAdmin } from "@/server/auth/guards";
import { getManagerReviewQueue } from "@/server/queries/bookings";

export const instant = false;

type ReviewsPageProps = {
  searchParams: Promise<{ proof?: string }>;
};

export default async function AdminReviewsPage({
  searchParams,
}: ReviewsPageProps) {
  const session = await requireAdmin("/admin/reviews");
  const params = await searchParams;
  const onlyWithProof = params.proof !== "all";
  const { residenceId } = await getAdminCampusContext();

  const pendingAll = residenceId
    ? await getManagerReviewQueue({
        onlyWithProof: false,
        residenceId,
      })
    : [];

  for (const row of pendingAll) {
    if (!row.receiptUrl && row.expiresAt.getTime() < Date.now()) {
      await expireBookingById(row.id, "booking.expire_on_admin_queue");
    }
  }

  const queue = residenceId
    ? await getManagerReviewQueue({ onlyWithProof, residenceId })
    : [];

  return (
    <PortalShell
      title="Review queue"
      description="Confirm non-refundable deposits (GHS 1,000+) to occupy beds, or reject to release inventory for the working hostel."
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      {!residenceId ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          Create or activate a residence, then select it as the working hostel.
        </p>
      ) : (
        <>
          <SegmentedTabs
            tabs={[
              {
                href: "/admin/reviews",
                label: "With deposit proof",
                active: onlyWithProof,
              },
              {
                href: "/admin/reviews?proof=all",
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
                      <PortalIconLink
                        href={`/admin/reviews/${row.id}`}
                        label={
                          hasProof
                            ? `Review ${row.residentName}`
                            : `Open ${row.residentName}`
                        }
                        icon="view"
                        tone={hasProof ? "primary" : "neutral"}
                      />
                    );
                  },
                },
              ]}
            />
          </SectionCard>
        </>
      )}
    </PortalShell>
  );
}
