import Link from "next/link";

import {
  PortalIconLink,
  PortalTable,
  SectionCard,
  StatusPill,
} from "@/components/portal";
import { PortalShell } from "@/components/portal-shell";
import { getBookingStatusDisplay } from "@/lib/booking";
import { requireRole } from "@/server/auth/guards";
import { getResidentBookings } from "@/server/queries/bookings";

export const instant = false;

export default async function ResidentBookingsPage() {
  const session = await requireRole("RESIDENT", "/resident/bookings");
  const rows = await getResidentBookings(session.user.id);

  return (
    <PortalShell
      title="My bookings"
      description="Track deposit payments, reservations, and allocation status."
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      <SectionCard
        title="Booking history"
        actions={
          <Link
            href="/resident/browse"
            className="rounded-md bg-forest px-4 py-2.5 text-sm font-medium text-cream"
          >
            Browse rooms
          </Link>
        }
      >
        <PortalTable
          rows={rows}
          rowKey={(row) => row.id}
          empty="No bookings yet. Browse room types to get started."
          columns={[
            {
              key: "room",
              header: "Room",
              cell: (row) => (
                <div>
                  <p className="font-medium text-ink">{row.roomTypeName}</p>
                  <p className="text-xs text-ink/55">
                    {row.roomLabel}-{row.bedLabel}
                  </p>
                </div>
              ),
            },
            {
              key: "status",
              header: "Status",
              cell: (row) => {
                const status = getBookingStatusDisplay({
                  paymentStatus: row.paymentStatus,
                  closedReason: row.closedReason,
                  reviewNote: row.reviewNote,
                  hasDepositProof: Boolean(row.receiptUrl),
                });
                return (
                  <StatusPill tone={status.tone}>{status.label}</StatusPill>
                );
              },
            },
            {
              key: "amount",
              header: "Amount",
              cell: (row) => (
                <div className="tabular-nums">
                  <p className="text-ink/80">GHS {row.amount}</p>
                  {row.paymentStatus === "PENDING" && row.receiptUrl ? (
                    <p className="text-xs text-ink/55">
                      Deposit GHS {row.amountPaid ?? "—"}
                    </p>
                  ) : null}
                  {row.paymentStatus === "PENDING" && !row.receiptUrl ? (
                    <p className="text-xs text-amber-800">
                      Due by {row.expiresAt.toLocaleString()}
                    </p>
                  ) : null}
                </div>
              ),
            },
            {
              key: "actions",
              header: "",
              className: "text-right",
              cell: (row) => (
                <PortalIconLink
                  href={`/resident/bookings/${row.id}`}
                  label={`View booking ${row.roomLabel}-${row.bedLabel}`}
                  icon="view"
                />
              ),
            },
          ]}
        />
      </SectionCard>
    </PortalShell>
  );
}
