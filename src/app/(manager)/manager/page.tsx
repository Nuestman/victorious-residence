import Link from "next/link";
import { and, count, eq, isNotNull, type SQL } from "drizzle-orm";
import { Suspense } from "react";

import {
  DashboardStats,
  PortalIconLink,
  PortalTable,
  SectionCard,
  StatusPill,
} from "@/components/portal";
import { PortalShell } from "@/components/portal-shell";
import { getBookingStatusDisplay } from "@/lib/booking";
import { formatDateTime } from "@/lib/dates";
import { requireRole } from "@/server/auth/guards";
import { getAppSettings } from "@/server/settings";
import { db } from "@/server/db";
import { duringRequest } from "@/server/db/request";
import { bedSpaces, bookings, rooms } from "@/server/db/schema";
import {
  getManagerReviewQueue,
  getRecentReviewedBookings,
} from "@/server/queries/bookings";
import { countNewContactInquiries } from "@/server/queries/contact-inquiries";

export const instant = false;

async function ManagerContent() {
  await duringRequest();
  const session = await requireRole("MANAGER", "/manager");
  const settings = await getAppSettings();
  const residenceId = session.user.residenceId;

  const bedScope = residenceId
    ? and(eq(rooms.residenceId, residenceId), eq(bedSpaces.status, "AVAILABLE"))
    : eq(bedSpaces.status, "AVAILABLE");
  const pendingBedScope = residenceId
    ? and(
        eq(rooms.residenceId, residenceId),
        eq(bedSpaces.status, "PENDING_PAYMENT"),
      )
    : eq(bedSpaces.status, "PENDING_PAYMENT");
  const occupiedScope = residenceId
    ? and(eq(rooms.residenceId, residenceId), eq(bedSpaces.status, "OCCUPIED"))
    : eq(bedSpaces.status, "OCCUPIED");

  const [available] = await db
    .select({ value: count() })
    .from(bedSpaces)
    .innerJoin(rooms, eq(bedSpaces.roomId, rooms.id))
    .where(bedScope);
  const [pendingBeds] = await db
    .select({ value: count() })
    .from(bedSpaces)
    .innerJoin(rooms, eq(bedSpaces.roomId, rooms.id))
    .where(pendingBedScope);
  const [occupied] = await db
    .select({ value: count() })
    .from(bedSpaces)
    .innerJoin(rooms, eq(bedSpaces.roomId, rooms.id))
    .where(occupiedScope);

  const pendingReviewConditions: SQL[] = [
    eq(bookings.paymentStatus, "PENDING"),
  ];
  const readyConditions: SQL[] = [
    eq(bookings.paymentStatus, "PENDING"),
    isNotNull(bookings.receiptUrl),
    isNotNull(bookings.paymentReference),
  ];
  if (residenceId) {
    pendingReviewConditions.push(eq(bookings.residenceId, residenceId));
    readyConditions.push(eq(bookings.residenceId, residenceId));
  }

  const [pendingReviews] = await db
    .select({ value: count() })
    .from(bookings)
    .where(and(...pendingReviewConditions));
  const [readyForReview] = await db
    .select({ value: count() })
    .from(bookings)
    .where(and(...readyConditions));

  const queuePreview = await getManagerReviewQueue({
    onlyWithProof: true,
    residenceId,
  });
  const recent = await getRecentReviewedBookings(5, residenceId);
  const newMessages = await countNewContactInquiries();

  return (
    <PortalShell
      title="Manager overview"
      description="Review deposits, track beds, and keep the hostel moving."
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      {!residenceId ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          Your account has no residence assigned. Ask an admin to attach you to
          a hostel.
        </p>
      ) : null}

      <DashboardStats
        stats={[
          {
            label: "Available beds",
            value: available.value,
          },
          {
            label: "Pending payment",
            value: pendingBeds.value,
            hint: "Beds held for deposit",
          },
          {
            label: "Occupied",
            value: occupied.value,
          },
          {
            label: "Bookings to confirm",
            value: readyForReview.value,
            href: "/manager/bookings",
            hint: `${pendingReviews.value} total pending`,
          },
          {
            label: "New messages",
            value: newMessages,
            href: "/manager/inquiries",
          },
        ]}
      />

      <SectionCard
        title="Bookings to confirm"
        description="Deposit proofs waiting for approval or rejection."
        actions={
          <Link
            href="/manager/bookings"
            className="text-sm font-medium text-forest underline-offset-2 hover:underline"
          >
            View all bookings
          </Link>
        }
      >
        <PortalTable
          rows={queuePreview.slice(0, 6)}
          rowKey={(row) => row.id}
          empty="No bookings with payment proof waiting right now."
          columns={[
            {
              key: "resident",
              header: "Resident",
              cell: (row) => (
                <div>
                  <p className="font-medium text-ink">{row.residentName}</p>
                  <p className="text-xs text-ink/55">
                    {row.roomLabel}-{row.bedLabel}
                  </p>
                </div>
              ),
            },
            {
              key: "payment",
              header: "Deposit",
              cell: (row) => (
                <span className="tabular-nums text-ink/80">
                  GHS {row.amountPaid ?? "—"}
                  <span className="text-ink/45"> / {row.amount}</span>
                </span>
              ),
            },
            {
              key: "ref",
              header: "Reference",
              cell: (row) => (
                <span className="text-ink/70">{row.paymentReference ?? "—"}</span>
              ),
            },
            {
              key: "actions",
              header: "",
              className: "text-right",
              cell: (row) => (
                <PortalIconLink
                  href={`/manager/bookings/${row.id}`}
                  label={`Open booking for ${row.residentName}`}
                  icon="view"
                  tone="primary"
                />
              ),
            },
          ]}
        />
      </SectionCard>

      <SectionCard title="Recent decisions">
        <PortalTable
          rows={recent}
          rowKey={(row) => row.id}
          empty="No reviewed bookings yet."
          columns={[
            {
              key: "resident",
              header: "Resident",
              cell: (row) => (
                <div>
                  <p className="font-medium text-ink">{row.residentName}</p>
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
              key: "when",
              header: "Reviewed",
              cell: (row) => (
                <span className="text-ink/70">
                  {row.reviewedAt ? formatDateTime(row.reviewedAt, settings) : "—"}
                </span>
              ),
            },
            {
              key: "actions",
              header: "",
              className: "text-right",
              cell: (row) => (
                <PortalIconLink
                  href={`/manager/bookings/${row.id}`}
                  label={`View ${row.residentName}`}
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

export default function ManagerHomePage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-5xl px-6 py-12 text-ink/50">
          Loading manager panel…
        </main>
      }
    >
      <ManagerContent />
    </Suspense>
  );
}
