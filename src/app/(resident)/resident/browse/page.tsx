import Link from "next/link";
import { Suspense } from "react";

import { SectionCard } from "@/components/portal";
import { PortalShell } from "@/components/portal-shell";
import { RoomCard } from "@/components/site/room-card";
import { formatPublicPrice } from "@/lib/booking";
import { billingPeriodSuffix } from "@/lib/settings";
import { requireRole } from "@/server/auth/guards";
import { getAvailableBedsByRoomType } from "@/server/queries/availability";
import { getResidentBookings } from "@/server/queries/bookings";
import { getAppSettings } from "@/server/settings";

export const instant = false;

async function BrowseContent() {
  const session = await requireRole("RESIDENT", "/resident/browse");
  const settings = await getAppSettings();

  const availability = await getAvailableBedsByRoomType(
    session.user.residenceId ?? undefined,
  );
  const totalBeds = availability.reduce((sum, row) => sum + row.totalBeds, 0);
  const myBookings = await getResidentBookings(session.user.id);
  const pendingBooking = myBookings.find((b) => b.paymentStatus === "PENDING");

  return (
    <PortalShell
      title="Browse rooms"
      description={`Choose a bed, then reserve it with a non-refundable deposit of at least ${formatPublicPrice(settings.minDepositGhs)}.`}
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      {pendingBooking ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          You already have a pending booking for {pendingBooking.roomLabel}-
          {pendingBooking.bedLabel}.{" "}
          <Link
            href={`/resident/bookings/${pendingBooking.id}`}
            className="font-medium underline underline-offset-2"
          >
            Finish that booking first
          </Link>
          .
        </div>
      ) : null}

      <SectionCard
        title="Available beds by room type"
        description={`${totalBeds} bed spaces in inventory${
          pendingBooking
            ? " · finish your current booking before choosing another bed"
            : ""
        }`}
      >
        <div className="space-y-6">
          {availability.map((row) => (
            <RoomCard
              key={row.id}
              href={
                row.availableBeds > 0 && !pendingBooking
                  ? `/resident/room-types/${row.id}`
                  : `/rooms/${row.id}`
              }
              name={row.name}
              description={row.description}
              capacity={row.capacity}
              pricePerBed={row.pricePerBed}
              priceSuffix={billingPeriodSuffix(settings.billingPeriod)}
              amenities={row.amenities ?? []}
              availableBeds={row.availableBeds}
              imageUrl={row.coverImageUrl}
              cta={
                row.availableBeds > 0 && !pendingBooking
                  ? "Choose bed"
                  : "View photos"
              }
            />
          ))}
          {availability.length === 0 ? (
            <p className="rounded-xl border border-dashed border-ink/15 bg-white px-5 py-10 text-center text-sm text-ink/60">
              No room types are open right now.
            </p>
          ) : null}
        </div>
      </SectionCard>
    </PortalShell>
  );
}

export default function ResidentBrowsePage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-5xl px-6 py-12 text-ink/50">
          Loading rooms…
        </main>
      }
    >
      <BrowseContent />
    </Suspense>
  );
}
