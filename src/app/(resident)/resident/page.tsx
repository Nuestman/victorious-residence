import Link from "next/link";
import { Suspense } from "react";

import {
  DashboardStats,
  PortalIconLink,
  PortalTable,
  SectionCard,
  StatusPill,
} from "@/components/portal";
import { PortalShell } from "@/components/portal-shell";
import { formatPublicPrice, getBookingStatusDisplay } from "@/lib/booking";
import { billingPeriodSuffix } from "@/lib/settings";
import { requireRole } from "@/server/auth/guards";
import { getAvailableBedsByRoomType } from "@/server/queries/availability";
import { getResidentBookings } from "@/server/queries/bookings";
import { getAppSettings } from "@/server/settings";

export const instant = false;

async function ResidentContent() {
  const session = await requireRole("RESIDENT", "/resident");
  const settings = await getAppSettings();
  const minDeposit = formatPublicPrice(settings.minDepositGhs);

  const availability = await getAvailableBedsByRoomType(
    session.user.residenceId ?? undefined,
  );
  const myBookings = await getResidentBookings(session.user.id);
  const pendingBooking = myBookings.find((b) => b.paymentStatus === "PENDING");
  const approvedCount = myBookings.filter(
    (b) => b.paymentStatus === "SUCCESS",
  ).length;
  const availableTotal = availability.reduce(
    (sum, row) => sum + row.availableBeds,
    0,
  );

  return (
    <PortalShell
      title="Resident overview"
      description={`Reserve a bed with a non-refundable deposit of at least ${minDeposit}.`}
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      {pendingBooking ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          You have a pending booking for {pendingBooking.roomLabel}-
          {pendingBooking.bedLabel}.{" "}
          <Link
            href={`/resident/bookings/${pendingBooking.id}`}
            className="font-medium underline underline-offset-2"
          >
            {pendingBooking.receiptUrl
              ? "View deposit status"
              : `Pay the ${minDeposit}+ deposit to reserve`}
          </Link>
          .
        </div>
      ) : null}

      <DashboardStats
        stats={[
          {
            label: "Beds available",
            value: availableTotal,
            href: "/resident/browse",
            hint: `${availability.length} room type${availability.length === 1 ? "" : "s"}`,
          },
          {
            label: "My bookings",
            value: myBookings.length,
            href: "/resident/bookings",
          },
          {
            label: "Approved",
            value: approvedCount,
          },
          {
            label: "Action needed",
            value: pendingBooking ? 1 : 0,
            href: pendingBooking
              ? `/resident/bookings/${pendingBooking.id}`
              : "/resident/browse",
            hint: pendingBooking ? "Finish your deposit" : "Browse rooms",
          },
        ]}
      />

      <SectionCard
        title="Recent bookings"
        description="Track deposits and allocation status."
        actions={
          <Link
            href="/resident/bookings"
            className="text-sm font-medium text-forest underline-offset-2 hover:underline"
          >
            View all
          </Link>
        }
      >
        <PortalTable
          rows={myBookings.slice(0, 5)}
          rowKey={(row) => row.id}
          empty="No bookings yet. Browse rooms to choose a bed."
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
                <span className="tabular-nums text-ink/80">
                  GHS {row.amount}
                </span>
              ),
            },
            {
              key: "actions",
              header: "",
              className: "text-right",
              cell: (row) => (
                <PortalIconLink
                  href={`/resident/bookings/${row.id}`}
                  label={`Open booking ${row.roomLabel}-${row.bedLabel}`}
                  icon="view"
                />
              ),
            },
          ]}
        />
      </SectionCard>

      <SectionCard
        title="Browse availability"
        description={
          pendingBooking
            ? "Finish your current booking before choosing another bed."
            : "Pick a room type with open beds."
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
          rows={availability}
          rowKey={(row) => row.id}
          empty="No room types are open right now."
          columns={[
            {
              key: "name",
              header: "Room type",
              cell: (row) => (
                <div>
                  <p className="font-medium text-ink">{row.name}</p>
                  <p className="text-xs text-ink/55">
                    {row.capacity}-in-1 · GHS {row.pricePerBed}{" "}
                    {billingPeriodSuffix(settings.billingPeriod)}
                  </p>
                </div>
              ),
            },
            {
              key: "beds",
              header: "Available",
              cell: (row) => (
                <StatusPill tone={row.availableBeds > 0 ? "ok" : "muted"}>
                  {row.availableBeds} free
                </StatusPill>
              ),
            },
            {
              key: "actions",
              header: "",
              className: "text-right",
              cell: (row) =>
                row.availableBeds > 0 && !pendingBooking ? (
                  <Link
                    href={`/resident/room-types/${row.id}`}
                    className="text-sm font-medium text-forest underline-offset-2 hover:underline"
                  >
                    Choose bed
                  </Link>
                ) : (
                  <Link
                    href={`/rooms/${row.id}`}
                    className="text-sm font-medium text-ink/60 underline-offset-2 hover:underline"
                  >
                    View photos
                  </Link>
                ),
            },
          ]}
        />
      </SectionCard>
    </PortalShell>
  );
}

export default function ResidentHomePage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-5xl px-6 py-12 text-ink/50">
          Loading resident portal…
        </main>
      }
    >
      <ResidentContent />
    </Suspense>
  );
}
