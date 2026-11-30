import type { Metadata } from "next";

import { FadeIn, Reveal, Stagger, StaggerItem } from "@/components/site/motion";
import { RoomCard } from "@/components/site/room-card";
import { billingPeriodSuffix } from "@/lib/settings";
import { getPublicShowcase } from "@/server/queries/showcase";
import { getAppSettings } from "@/server/settings";

export const instant = false;

export const metadata: Metadata = {
  title: "Rooms",
};

export default async function RoomsPage() {
  const [showcase, settings] = await Promise.all([
    getPublicShowcase(),
    getAppSettings(),
  ]);
  const rooms = showcase?.roomTypes ?? [];

  return (
    <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-12 sm:px-6">
      <FadeIn className="max-w-2xl space-y-3">
        <p className="text-sm tracking-[0.18em] text-brass uppercase">Stay</p>
        <h1 className="font-display text-5xl">Rooms</h1>
        <p className="text-lg text-ink/75">
          Each card is a room type, not a single bed. The price is per bed, and
          the count is how many beds are open in that type right now.
        </p>
      </FadeIn>
      <Stagger className="space-y-6" stagger={0.12}>
        {rooms.map((room) => (
          <StaggerItem key={room.id}>
            <RoomCard
              href={`/rooms/${room.id}`}
              name={room.name}
              description={room.description}
              capacity={room.capacity}
              pricePerBed={room.pricePerBed}
              priceSuffix={billingPeriodSuffix(settings.billingPeriod)}
              amenities={room.amenities ?? []}
              availableBeds={room.availableBeds}
              imageUrl={room.coverImageUrl}
              cta="More details"
            />
          </StaggerItem>
        ))}
        {rooms.length === 0 ? (
          <Reveal>
            <p className="text-ink/70">No room types are published yet.</p>
          </Reveal>
        ) : null}
      </Stagger>
    </main>
  );
}
