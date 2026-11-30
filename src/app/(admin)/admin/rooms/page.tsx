import Link from "next/link";
import { and, asc, eq, ilike, inArray, isNull, sql } from "drizzle-orm";

import { DeleteInventoryButton } from "@/components/admin/delete-inventory-button";
import { OccupancyBoard } from "@/components/admin/occupancy-board";
import { ProvisionRoomsForm } from "@/components/admin/provision-rooms-form";
import { RoomForm } from "@/components/admin/room-form";
import { RoomInventoryFilters } from "@/components/admin/room-inventory-filters";
import { RoomTypeForm } from "@/components/admin/room-type-form";
import {
  CreateModal,
  PortalTable,
  SectionCard,
  SegmentedTabs,
  StatusPill,
} from "@/components/portal";
import { PortalIcon } from "@/components/portal-icons";
import { PortalShell } from "@/components/portal-shell";
import { getAdminHostelContext } from "@/server/admin-residence";
import { getNextRoomTypeSortOrder } from "@/server/actions/inventory";
import { requireAdmin } from "@/server/auth/guards";
import { db } from "@/server/db";
import {
  bedSpaces,
  rooms,
  roomTypeMedia,
  roomTypes,
  type BedSpaceStatus,
} from "@/server/db/schema";
import { getOccupancyBoard } from "@/server/queries/availability";

export const instant = false;

type RoomsPageProps = {
  searchParams: Promise<{
    tab?: string;
    type?: string;
    floor?: string;
    status?: string;
    bedStatus?: string;
    capacity?: string;
    q?: string;
  }>;
};

type RoomsTab = "types" | "provision" | "occupancy";

function resolveRoomsTab(tab: string | undefined): RoomsTab {
  if (tab === "provision") return "provision";
  if (tab === "occupancy") return "occupancy";
  return "types";
}

const bedStatuses = new Set<BedSpaceStatus>([
  "AVAILABLE",
  "PENDING_PAYMENT",
  "OCCUPIED",
]);

export default async function AdminRoomsPage({ searchParams }: RoomsPageProps) {
  const session = await requireAdmin("/admin/rooms");
  const params = await searchParams;
  const tab = resolveRoomsTab(params.tab);
  const filterTypeId = params.type?.trim() || "";
  const filterFloor = params.floor?.trim() || "";
  const filterStatus = params.status?.trim() || "";
  const filterQuery = params.q?.trim() || "";
  const filterCapacity = params.capacity?.trim() || "";
  const filterBedStatusRaw = params.bedStatus?.trim() || "";
  const filterBedStatus = bedStatuses.has(filterBedStatusRaw as BedSpaceStatus)
    ? (filterBedStatusRaw as BedSpaceStatus)
    : "";

  const { residenceId, residenceName: workingName } =
    await getAdminHostelContext();

  const allTypes = residenceId
    ? await db
        .select({
          id: roomTypes.id,
          name: roomTypes.name,
          capacity: roomTypes.capacity,
          pricePerBed: roomTypes.pricePerBed,
          description: roomTypes.description,
          amenities: roomTypes.amenities,
          coverImageUrl: roomTypes.coverImageUrl,
          sortOrder: roomTypes.sortOrder,
          isActive: roomTypes.isActive,
        })
        .from(roomTypes)
        .where(eq(roomTypes.residenceId, residenceId))
        .orderBy(roomTypes.sortOrder, roomTypes.name)
    : [];

  const typeFilters = [
    residenceId ? eq(roomTypes.residenceId, residenceId) : undefined,
    filterStatus === "active"
      ? eq(roomTypes.isActive, true)
      : filterStatus === "inactive"
        ? eq(roomTypes.isActive, false)
        : undefined,
    filterCapacity !== "" && Number.isFinite(Number(filterCapacity))
      ? eq(roomTypes.capacity, Number(filterCapacity))
      : undefined,
    filterQuery ? ilike(roomTypes.name, `%${filterQuery}%`) : undefined,
  ].filter(Boolean);

  const types =
    residenceId && tab === "types"
      ? await db
          .select({
            id: roomTypes.id,
            name: roomTypes.name,
            capacity: roomTypes.capacity,
            pricePerBed: roomTypes.pricePerBed,
            description: roomTypes.description,
            amenities: roomTypes.amenities,
            coverImageUrl: roomTypes.coverImageUrl,
            sortOrder: roomTypes.sortOrder,
            isActive: roomTypes.isActive,
          })
          .from(roomTypes)
          .where(and(...typeFilters))
          .orderBy(roomTypes.sortOrder, roomTypes.name)
      : allTypes;

  const typeIdsForGallery = (tab === "types" ? types : allTypes).map(
    (type) => type.id,
  );
  const galleryRows =
    typeIdsForGallery.length > 0
      ? await db
          .select({
            roomTypeId: roomTypeMedia.roomTypeId,
            url: roomTypeMedia.url,
            caption: roomTypeMedia.caption,
          })
          .from(roomTypeMedia)
          .where(inArray(roomTypeMedia.roomTypeId, typeIdsForGallery))
          .orderBy(asc(roomTypeMedia.sortOrder))
      : [];

  const galleryByType = new Map<
    string,
    Array<{ url: string; caption: string | null }>
  >();
  for (const row of galleryRows) {
    const list = galleryByType.get(row.roomTypeId) ?? [];
    list.push({ url: row.url, caption: row.caption });
    galleryByType.set(row.roomTypeId, list);
  }

  const activeTypes = allTypes.filter((type) => type.isActive);
  const capacities = [
    ...new Set(allTypes.map((type) => type.capacity)),
  ].sort((a, b) => a - b);

  const [roomCountRow] = residenceId
    ? await db
        .select({ value: sql<number>`count(*)`.mapWith(Number) })
        .from(rooms)
        .where(eq(rooms.residenceId, residenceId))
    : [{ value: 0 }];
  const totalRoomCount = roomCountRow?.value ?? 0;

  const provisionFilters = [
    residenceId ? eq(rooms.residenceId, residenceId) : undefined,
    filterTypeId ? eq(rooms.roomTypeId, filterTypeId) : undefined,
    filterFloor === "none"
      ? isNull(rooms.floor)
      : filterFloor !== "" && Number.isFinite(Number(filterFloor))
        ? eq(rooms.floor, Number(filterFloor))
        : undefined,
    filterStatus === "active"
      ? eq(rooms.isActive, true)
      : filterStatus === "inactive"
        ? eq(rooms.isActive, false)
        : undefined,
    filterQuery ? ilike(rooms.label, `%${filterQuery}%`) : undefined,
  ].filter(Boolean);

  const provisionedRooms =
    residenceId && tab === "provision"
      ? await db
          .select({
            id: rooms.id,
            label: rooms.label,
            floor: rooms.floor,
            isActive: rooms.isActive,
            roomTypeId: rooms.roomTypeId,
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
          .where(and(...provisionFilters))
          .groupBy(
            rooms.id,
            rooms.label,
            rooms.floor,
            rooms.isActive,
            rooms.roomTypeId,
            roomTypes.name,
            roomTypes.capacity,
          )
          .orderBy(asc(rooms.floor), asc(rooms.label))
      : [];

  const allFloorRows = residenceId
    ? await db
        .selectDistinct({ floor: rooms.floor })
        .from(rooms)
        .where(eq(rooms.residenceId, residenceId))
        .orderBy(asc(rooms.floor))
    : [];
  const floors = allFloorRows
    .map((row) => row.floor)
    .filter((value): value is number => value != null);

  const occupancyRoomsRaw =
    residenceId && tab === "occupancy"
      ? await getOccupancyBoard(residenceId)
      : [];

  const occupancyRooms = occupancyRoomsRaw.filter((room) => {
    if (
      filterQuery &&
      !room.roomLabel.toLowerCase().includes(filterQuery.toLowerCase())
    ) {
      return false;
    }
    if (filterTypeId && room.roomTypeId !== filterTypeId) {
      return false;
    }
    if (filterFloor === "none" && room.floor != null) {
      return false;
    }
    if (
      filterFloor !== "" &&
      filterFloor !== "none" &&
      Number.isFinite(Number(filterFloor)) &&
      room.floor !== Number(filterFloor)
    ) {
      return false;
    }
    if (
      filterBedStatus &&
      !room.beds.some((bed) => bed.status === filterBedStatus)
    ) {
      return false;
    }
    return true;
  });

  const nextSortOrder = residenceId
    ? await getNextRoomTypeSortOrder(residenceId)
    : 1;

  return (
    <PortalShell
      title="Rooms"
      description="Room types, inventory, and live occupancy for the working hostel."
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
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
                label: `Room types (${allTypes.length})`,
                active: tab === "types",
              },
              {
                href: "/admin/rooms?tab=provision",
                label: `Rooms (${totalRoomCount})`,
                active: tab === "provision",
              },
              {
                href: "/admin/rooms?tab=occupancy",
                label: "Occupancy",
                active: tab === "occupancy",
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
              <div className="space-y-4">
                <RoomInventoryFilters
                  tab="types"
                  capacities={capacities}
                  status={filterStatus || undefined}
                  capacity={filterCapacity || undefined}
                  q={filterQuery || undefined}
                />
                <PortalTable
                  rows={types}
                  rowKey={(row) => row.id}
                  empty="No room types match these filters. Clear filters or add a type."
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
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/admin/room-types/${row.id}`}
                            aria-label={`View ${row.name}`}
                            title={`View ${row.name}`}
                            className="inline-flex items-center justify-center rounded-md border border-ink/15 bg-white p-2 text-ink hover:bg-cream"
                          >
                            <PortalIcon name="view" className="h-4 w-4" />
                          </Link>
                          <CreateModal
                            iconOnly
                            icon="edit"
                            label={`Edit ${row.name}`}
                            title="Edit room type"
                            description="Update pricing, photos, amenities, or deactivate this type."
                            size="lg"
                          >
                            <RoomTypeForm
                              mode="edit"
                              roomType={{
                                id: row.id,
                                name: row.name,
                                capacity: row.capacity,
                                pricePerBed: row.pricePerBed,
                                description: row.description,
                                amenities: row.amenities ?? [],
                                coverImageUrl: row.coverImageUrl,
                                gallery: galleryByType.get(row.id) ?? [],
                                sortOrder: row.sortOrder,
                                isActive: row.isActive,
                              }}
                            />
                          </CreateModal>
                          <DeleteInventoryButton
                            kind="roomType"
                            id={row.id}
                            name={row.name}
                          />
                        </div>
                      ),
                    },
                  ]}
                />
              </div>
            </SectionCard>
          ) : null}

          {tab === "provision" ? (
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
                <div className="space-y-4">
                  <RoomInventoryFilters
                    tab="provision"
                    roomTypes={allTypes.map((type) => ({
                      id: type.id,
                      name: type.name,
                    }))}
                    floors={floors}
                    typeId={filterTypeId || undefined}
                    floor={filterFloor || undefined}
                    status={filterStatus || undefined}
                    q={filterQuery || undefined}
                  />
                  <PortalTable
                    rows={provisionedRooms}
                    rowKey={(row) => row.id}
                    empty="No rooms match these filters. Clear filters or provision new rooms."
                    columns={[
                      {
                        key: "label",
                        header: "Room",
                        cell: (row) => (
                          <span className="font-medium text-ink">
                            {row.label}
                          </span>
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
                      {
                        key: "actions",
                        header: "",
                        className: "text-right",
                        cell: (row) => (
                          <div className="flex items-center justify-end gap-2">
                            <CreateModal
                              iconOnly
                              icon="edit"
                              label={`Edit ${row.label}`}
                              title="Edit room"
                              description="Update label, floor, or active status."
                            >
                              <RoomForm
                                room={{
                                  id: row.id,
                                  label: row.label,
                                  floor: row.floor,
                                  isActive: row.isActive,
                                }}
                              />
                            </CreateModal>
                            <DeleteInventoryButton
                              kind="room"
                              id={row.id}
                              name={row.label}
                            />
                          </div>
                        ),
                      },
                    ]}
                  />
                </div>
              )}
            </SectionCard>
          ) : null}

          {tab === "occupancy" ? (
            <SectionCard
              title="Room matrix"
              description="Live room → bed status for the working hostel."
            >
              <div className="space-y-4">
                <RoomInventoryFilters
                  tab="occupancy"
                  roomTypes={allTypes.map((type) => ({
                    id: type.id,
                    name: type.name,
                  }))}
                  floors={floors}
                  typeId={filterTypeId || undefined}
                  floor={filterFloor || undefined}
                  bedStatus={filterBedStatus || undefined}
                  q={filterQuery || undefined}
                />
                <OccupancyBoard rooms={occupancyRooms} />
              </div>
            </SectionCard>
          ) : null}
        </>
      )}
    </PortalShell>
  );
}
