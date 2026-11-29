import Link from "next/link";
import { and, count, eq } from "drizzle-orm";

import { ResidenceSwitcher } from "@/components/admin/residence-switcher";
import {
  DashboardStats,
  PortalTable,
  SectionCard,
  StatusPill,
} from "@/components/portal";
import { PortalShell } from "@/components/portal-shell";
import {
  listActiveResidences,
  resolveAdminWorkingResidenceId,
} from "@/server/admin-residence";
import { requireAdmin } from "@/server/auth/guards";
import { db } from "@/server/db";
import { bedSpaces, bookings, rooms, roomTypes, users } from "@/server/db/schema";
import { getAvailableBedsByRoomType } from "@/server/queries/availability";
import { countNewContactInquiries } from "@/server/queries/contact-inquiries";

export const instant = false;

export default async function AdminHomePage() {
  const session = await requireAdmin("/admin");
  const residences = await listActiveResidences();
  const residenceId = await resolveAdminWorkingResidenceId();

  const [typeCount] = residenceId
    ? await db
        .select({ value: count() })
        .from(roomTypes)
        .where(eq(roomTypes.residenceId, residenceId))
    : [{ value: 0 }];
  const [roomCount] = residenceId
    ? await db
        .select({ value: count() })
        .from(rooms)
        .where(eq(rooms.residenceId, residenceId))
    : [{ value: 0 }];
  const [userCount] = residenceId
    ? await db
        .select({ value: count() })
        .from(users)
        .where(eq(users.residenceId, residenceId))
    : [{ value: 0 }];
  const [availableBeds] = residenceId
    ? await db
        .select({ value: count() })
        .from(bedSpaces)
        .innerJoin(rooms, eq(bedSpaces.roomId, rooms.id))
        .where(
          and(
            eq(rooms.residenceId, residenceId),
            eq(bedSpaces.status, "AVAILABLE"),
          ),
        )
    : [{ value: 0 }];
  const [pendingPayments] = residenceId
    ? await db
        .select({ value: count() })
        .from(bookings)
        .innerJoin(users, eq(bookings.residentId, users.id))
        .where(
          and(
            eq(users.residenceId, residenceId),
            eq(bookings.paymentStatus, "PENDING"),
          ),
        )
    : [{ value: 0 }];

  const availability = await getAvailableBedsByRoomType(
    residenceId ?? undefined,
  );
  const newMessages = await countNewContactInquiries();

  const workingName =
    residences.find((row) => row.id === residenceId)?.name ?? null;

  return (
    <PortalShell
      title="Admin overview"
      description="Campus health, inventory, and next actions."
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      <ResidenceSwitcher residences={residences} selectedId={residenceId} />
      {workingName ? (
        <p className="text-sm text-ink/65">
          Dashboard for <strong className="text-ink">{workingName}</strong>
        </p>
      ) : null}

      <DashboardStats
        stats={[
          {
            label: "Room types",
            value: typeCount.value,
            href: "/admin/rooms?tab=types",
          },
          {
            label: "Rooms",
            value: roomCount.value,
            href: "/admin/rooms?tab=provision",
          },
          {
            label: "Available beds",
            value: availableBeds.value,
            href: "/admin/occupancy",
          },
          {
            label: "Campus users",
            value: userCount.value,
            href: "/admin/people",
          },
          {
            label: "Pending payments",
            value: pendingPayments.value,
            href: "/admin/payments",
            hint: "Bookings awaiting deposit or confirmation",
          },
          {
            label: "New messages",
            value: newMessages,
            href: "/admin/inquiries",
          },
        ]}
      />

      <SectionCard
        title="Availability by type"
        description="Live bed counts for the selected campus."
        actions={
          <Link
            href="/admin/occupancy"
            className="text-sm font-medium text-forest underline-offset-2 hover:underline"
          >
            Open occupancy
          </Link>
        }
      >
        <PortalTable
          rows={availability}
          rowKey={(row) => row.id}
          empty="No room types with inventory for this campus yet."
          columns={[
            {
              key: "name",
              header: "Room type",
              cell: (row) => (
                <div>
                  <p className="font-medium text-ink">{row.name}</p>
                  <p className="text-xs text-ink/55">
                    {row.capacity}-in-1 · GHS {row.pricePerBed} / bed
                  </p>
                </div>
              ),
            },
            {
              key: "available",
              header: "Available",
              cell: (row) => (
                <StatusPill
                  tone={row.availableBeds > 0 ? "ok" : "muted"}
                >{`${row.availableBeds} / ${row.totalBeds}`}</StatusPill>
              ),
            },
            {
              key: "actions",
              header: "",
              className: "text-right",
              cell: (row) => (
                <Link
                  href={`/admin/room-types/${row.id}`}
                  className="text-sm font-medium text-forest underline-offset-2 hover:underline"
                >
                  Edit
                </Link>
              ),
            },
          ]}
        />
      </SectionCard>

      <SectionCard title="Shortcuts">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              href: "/admin/residences",
              label: "Residences",
              hint: "Campuses & showcase",
            },
            {
              href: "/admin/rooms",
              label: "Rooms",
              hint: "Types & provision",
            },
            {
              href: "/admin/people",
              label: "People",
              hint: "Residents & staff",
            },
            {
              href: "/admin/inquiries",
              label: "Messages",
              hint: "Contact inbox",
            },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-xl border border-ink/10 bg-white px-4 py-4 transition hover:border-forest/30 hover:bg-cream/50"
            >
              <p className="font-medium text-ink">{item.label}</p>
              <p className="mt-1 text-xs text-ink/55">{item.hint}</p>
            </Link>
          ))}
        </div>
      </SectionCard>
    </PortalShell>
  );
}
