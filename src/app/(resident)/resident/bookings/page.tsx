import Link from "next/link";

import { BookingFilters } from "@/components/booking/booking-filters";
import {
  PortalIconLink,
  PortalTable,
  SectionCard,
  StatusPill,
} from "@/components/portal";
import { PortalShell } from "@/components/portal-shell";
import { getBookingStatusDisplay } from "@/lib/booking";
import {
  filterBookings,
  parseBookingStatusFilter,
} from "@/lib/booking-filters";
import { formatDateTime } from "@/lib/dates";
import { requireRole } from "@/server/auth/guards";
import { getResidentBookings } from "@/server/queries/bookings";
import { getAppSettings } from "@/server/settings";

export const instant = false;

type BookingsPageProps = {
  searchParams: Promise<{ q?: string; status?: string }>;
};

export default async function ResidentBookingsPage({
  searchParams,
}: BookingsPageProps) {
  const session = await requireRole("RESIDENT", "/resident/bookings");
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const status = parseBookingStatusFilter(params.status);
  const [allRows, settings] = await Promise.all([
    getResidentBookings(session.user.id),
    getAppSettings(),
  ]);
  const rows = filterBookings(allRows, { q, status });

  return (
    <PortalShell
      title="My bookings"
      description="Track deposit payments, reservations, and allocation status."
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      <BookingFilters
        basePath="/resident/bookings"
        q={q}
        status={status}
        searchPlaceholder="Room type, room, or reference…"
      />

      <SectionCard
        title="Booking history"
        description={
          rows.length === allRows.length
            ? undefined
            : `${rows.length} of ${allRows.length} bookings`
        }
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
          empty={
            allRows.length === 0
              ? "No bookings yet. Browse room types to get started."
              : "No bookings match these filters."
          }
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
                const display = getBookingStatusDisplay({
                  paymentStatus: row.paymentStatus,
                  closedReason: row.closedReason,
                  reviewNote: row.reviewNote,
                  hasDepositProof: Boolean(row.receiptUrl),
                });
                return (
                  <StatusPill tone={display.tone}>{display.label}</StatusPill>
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
                      Due by {formatDateTime(row.expiresAt, settings)}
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
