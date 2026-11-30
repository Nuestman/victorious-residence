import { DeleteInventoryButton } from "@/components/admin/delete-inventory-button";
import { RoomTypeForm } from "@/components/admin/room-type-form";
import { CreateModal, SectionCard, StatusPill } from "@/components/portal";

type RoomTypeDetailProps = {
  roomType: {
    id: string;
    name: string;
    capacity: number;
    pricePerBed: string;
    description: string | null;
    amenities: string[];
    coverImageUrl: string | null;
    sortOrder: number;
    isActive: boolean;
  };
  gallery: Array<{ url: string; caption: string | null }>;
};

export function RoomTypeDetail({ roomType, gallery }: RoomTypeDetailProps) {
  const cover = roomType.coverImageUrl;

  return (
    <div className="space-y-8">
      <SectionCard>
        <div className="grid items-stretch gap-4 md:grid-cols-3">
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-cream md:col-span-1">
            {cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={cover}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-ink/45">
                No cover image
              </div>
            )}
          </div>

          <div className="relative flex flex-col justify-center rounded-2xl border border-ink/10 bg-white px-5 py-5 sm:px-6 md:col-span-2">
            <div className="absolute top-4 right-4 flex items-center gap-2">
              <CreateModal
                iconOnly
                icon="edit"
                label="Edit room type"
                title="Edit room type"
                description="Update pricing, photos, amenities, or deactivate this type."
                size="lg"
              >
                <RoomTypeForm
                  mode="edit"
                  roomType={{
                    ...roomType,
                    gallery,
                  }}
                />
              </CreateModal>
              <DeleteInventoryButton
                kind="roomType"
                id={roomType.id}
                name={roomType.name}
              />
            </div>

            <div className="space-y-2 border-b border-ink/10 pr-20 pb-5">
              <h2 className="font-display text-4xl leading-tight text-ink sm:text-5xl">
                {roomType.name}
              </h2>
              <p className="text-lg text-ink/60 sm:text-xl">
                {roomType.capacity}-in-1 · GHS {roomType.pricePerBed} / bed
              </p>
            </div>

            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div className="space-y-1">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  Status
                </dt>
                <dd>
                  <StatusPill tone={roomType.isActive ? "ok" : "muted"}>
                    {roomType.isActive ? "Active" : "Inactive"}
                  </StatusPill>
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  Sort order
                </dt>
                <dd className="font-medium text-ink">{roomType.sortOrder}</dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  Capacity
                </dt>
                <dd className="font-medium text-ink">
                  {roomType.capacity} bed
                  {roomType.capacity === 1 ? "" : "s"} per room
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  Price / bed
                </dt>
                <dd className="font-medium text-ink">
                  GHS {roomType.pricePerBed}
                </dd>
              </div>
              <div className="space-y-1 sm:col-span-2">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  Description
                </dt>
                <dd className="font-medium text-ink">
                  {roomType.description?.trim() || "—"}
                </dd>
              </div>
              <div className="space-y-1 sm:col-span-2">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  Amenities
                </dt>
                <dd className="font-medium text-ink">
                  {roomType.amenities.length > 0
                    ? roomType.amenities.join(" · ")
                    : "—"}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="Photos"
        description="Cover and gallery angles shown on the public site."
      >
        {gallery.length === 0 && !cover ? (
          <p className="rounded-xl border border-dashed border-ink/15 bg-white px-5 py-8 text-sm text-ink/60">
            No photos yet. Edit this room type to add a cover or gallery.
          </p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cover ? (
              <li className="overflow-hidden rounded-2xl border border-ink/10 bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cover}
                  alt=""
                  className="aspect-[4/3] w-full object-cover"
                />
                <p className="px-3 py-2 text-xs font-medium text-ink/55">
                  Cover
                </p>
              </li>
            ) : null}
            {gallery.map((image) => (
              <li
                key={image.url}
                className="overflow-hidden rounded-2xl border border-ink/10 bg-white"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.url}
                  alt=""
                  className="aspect-[4/3] w-full object-cover"
                />
                <p className="px-3 py-2 text-xs font-medium text-ink/55">
                  {image.caption?.trim() || "Gallery"}
                </p>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  );
}
