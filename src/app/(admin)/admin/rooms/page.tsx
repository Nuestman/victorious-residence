import Link from "next/link";
import { asc, eq, sql } from "drizzle-orm";

import { ProvisionRoomsForm } from "@/components/admin/provision-rooms-form";
import { ResidenceSwitcher } from "@/components/admin/residence-switcher";
import { RoomTypeForm } from "@/components/admin/room-type-form";
import {
  CreateModal,
  PortalTable,
  SectionCard,
  SegmentedTabs,
  StatusPill,
} from "@/components/portal";
import { PortalShell } from "@/components/portal-shell";
import {
  listActiveResidences,
  resolveAdminWorkingResidenceId,
} from "@/server/admin-residence";
import { getNextRoomTypeSortOrder } from "@/server/actions/inventory";
import { requireAdmin } from "@/server/auth/guards";
import { db } from "@/server/db";
import { bedSpaces, rooms, roomTypes } from "@/server/db/schema";

export const instant = false;

type RoomsPageProps = {
  searchParams: Promise<{ tab?: string }>;
};

export default async function AdminRoomsPage({ searchParams }: RoomsPageProps) {
  const session = await requireAdmin("/admin/rooms");
  const params = await searchParams;
  const tab = params.tab === "provision" ? "provision" : "types";

  const residences = await listActiveResidences();
  const residenceId = await resolveAdminWorkingResidenceId();
  const workingName =
    residences.find((row) => row.id === residenceId)?.name ?? null;

  const types = residenceId
    ? await db
        .select({
          id: roomTypes.id,
          name: roomTypes.name,
          capacity: roomTypes.capacity,
          pricePerBed: roomTypes.pricePerBed,
          description: roomTypes.description,
          sortOrder: roomTypes.sortOrder,
          isActive: roomTypes.isActive,
        })
        .from(roomTypes)
        .where(eq(roomTypes.residenceId, residenceId))
        .orderBy(roomTypes.sortOrder, roomTypes.name)
    : [];

  const activeTypes = types.filter((type) => type.isActive);

  const provisionedRooms = residenceId
    ? await db
        .select({
          id: rooms.id,
          label: rooms.label,
          floor: rooms.floor,
          isActive: rooms.isActive,
          roomTypeName: roomTypes.name,
          capacity: roomTypes.capacity,
          bedCount: sql<number>`count(${bedSpaces.id})`.mapWith(Number),
          availableCount: sql<number>`count(${bedSpaces.id}) filter (where ${bedSpaces.status} = 'AVAILABLE')`.mapWith(
            Number,
          ),
        })
        .from(rooms)
        .innerJoin(roomTypes, eq(rooms.roomTypeId, roomTypes.id))
        .leftJoin(bedSpaces, eq(bedSpaces.roomId, rooms.id))
        .where(eq(rooms.residenceId, residenceId))
        .groupBy(
          rooms.id,
          rooms.label,
          rooms.floor,
          rooms.isActive,
          roomTypes.name,
          roomTypes.capacity,
        )
        .orderBy(asc(rooms.label))
    : [];

  const nextSortOrder = residenceId
    ? await getNextRoomTypeSortOrder(residenceId)
    : 1;

  return (
    <PortalShell
      title="Rooms"
      description="Room types and physical inventory for the selected campus."
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      <ResidenceSwitcher residences={residences} selectedId={residenceId} />
      {workingName ? (
        <p className="text-sm text-ink/65">
          Working campus: <strong className="text-ink">{workingName}</strong>
        </p>
      ) : null}

      {!residenceId ? (
        <p className="rounded-xl border border-dashed border-ink/15 bg-white px-5 py-8 text-sm text-ink/60">
          Create a residence first, then manage room types and provision rooms.
        </p>
      ) : (
        <>
          <SegmentedTabs
            tabs={[
              {
                href: "/admin/rooms?tab=types",
                label: `Room types (${types.length})`,
                active: tab === "types",
              },
              {
                href: "/admin/rooms?tab=provision",
                label: `Rooms (${provisionedRooms.length})`,
                active: tab === "provision",
              },
            ]}
          />

          {tab === "types" ? (
            <SectionCard
              title="Room types"
              description="Layouts used for pricing, showcase, and provisioning."
              actions={
                <CreateModal
                  label="Add room type"
                  title="Create room type"
                  description={`Adds a type under ${workingName}.`}
                  size="lg"
                >
                  <RoomTypeForm
                    mode="create"
                    residenceId={residenceId}
                    defaultSortOrder={nextSortOrder}
                  />
                </CreateModal>
              }
            >
              <PortalTable
                rows={types}
                rowKey={(row) => row.id}
                empty="No room types yet. Add one to start provisioning."
                columns={[
                  {
                    key: "name",
                    header: "Type",
                    cell: (row) => (
                      <span className="font-medium text-ink">{row.name}</span>
                    ),
                  },
                  {
                    key: "layout",
                    header: "Layout",
                    cell: (row) => (
                      <span className="text-ink/80">{row.capacity}-in-1</span>
                    ),
                  },
                  {
                    key: "price",
                    header: "Price / bed",
                    cell: (row) => (
                      <span className="tabular-nums text-ink/80">
                        GHS {row.pricePerBed}
                      </span>
                    ),
                  },
                  {
                    key: "status",
                    header: "Status",
                    cell: (row) => (
                      <StatusPill tone={row.isActive ? "ok" : "muted"}>
                        {row.isActive ? "Active" : "Inactive"}
                      </StatusPill>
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
          ) : (
            <SectionCard
              title="Provisioned rooms"
              description="Physical rooms and bed spaces generated from a room type."
              actions={
                activeTypes.length > 0 ? (
                  <CreateModal
                    label="Provision rooms"
                    title="Provision rooms"
                    description="Creates rooms and auto-generates bed spaces from capacity."
                    size="lg"
                  >
                    <ProvisionRoomsForm
                      roomTypes={activeTypes.map((type) => ({
                        id: type.id,
                        name: type.name,
                        capacity: type.capacity,
                        pricePerBed: type.pricePerBed,
                      }))}
                    />
                  </CreateModal>
                ) : null
              }
            >
              {activeTypes.length === 0 ? (
                <p className="rounded-xl border border-dashed border-ink/15 bg-white px-5 py-8 text-sm text-ink/60">
                  Create an active room type before provisioning rooms.
                </p>
              ) : (
                <PortalTable
                  rows={provisionedRooms}
                  rowKey={(row) => row.id}
                  empty="No rooms provisioned yet. Use Provision rooms to create inventory."
                  columns={[
                    {
                      key: "label",
                      header: "Room",
                      cell: (row) => (
                        <span className="font-medium text-ink">{row.label}</span>
                      ),
                    },
                    {
                      key: "type",
                      header: "Type",
                      cell: (row) => (
                        <span className="text-ink/80">
                          {row.roomTypeName} · {row.capacity}-in-1
                        </span>
                      ),
                    },
                    {
                      key: "floor",
                      header: "Floor",
                      cell: (row) => (
                        <span className="text-ink/80">
                          {row.floor != null ? row.floor : "—"}
                        </span>
                      ),
                    },
                    {
                      key: "beds",
                      header: "Beds",
                      cell: (row) => (
                        <span className="tabular-nums text-ink/80">
                          {row.availableCount} / {row.bedCount} free
                        </span>
                      ),
                    },
                    {
                      key: "status",
                      header: "Status",
                      cell: (row) => (
                        <StatusPill tone={row.isActive ? "ok" : "muted"}>
                          {row.isActive ? "Active" : "Inactive"}
                        </StatusPill>
                      ),
                    },
                  ]}
                />
              )}
            </SectionCard>
          )}
        </>
      )}
    </PortalShell>
  );
}
