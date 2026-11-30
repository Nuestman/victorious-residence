import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";

import { RoomTypeDetail } from "@/components/admin/room-type-detail";
import { PortalShell } from "@/components/portal-shell";
import { requireAdmin } from "@/server/auth/guards";
import { db } from "@/server/db";
import { roomTypes } from "@/server/db/schema";
import { listRoomTypeAngles } from "@/server/queries/showcase";

export const instant = false;

type RoomTypeDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function RoomTypeDetailPage({
  params,
}: RoomTypeDetailPageProps) {
  const { id } = await params;
  const session = await requireAdmin(`/admin/room-types/${id}`);

  const [roomType] = await db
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
    .where(eq(roomTypes.id, id))
    .limit(1);

  if (!roomType) {
    notFound();
  }

  const gallery = await listRoomTypeAngles(roomType.id);

  return (
    <PortalShell
      title="Room type"
      description="Pricing, layout, and photos for this inventory type."
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      <RoomTypeDetail
        roomType={{
          ...roomType,
          amenities: roomType.amenities ?? [],
        }}
        gallery={gallery.map((image) => ({
          url: image.url,
          caption: image.caption,
        }))}
      />
    </PortalShell>
  );
}
