import Link from "next/link";
import { notFound } from "next/navigation";

import { SectionCard } from "@/components/portal";
import { PortalShell } from "@/components/portal-shell";
import { HoldBedForm } from "@/components/resident/hold-bed-form";
import { AmenityList } from "@/components/site/amenity-list";
import { PhotoGallery } from "@/components/site/photo-gallery";
import { formatPublicPrice } from "@/lib/booking";
import { billingPeriodSuffix } from "@/lib/settings";
import { requireRole } from "@/server/auth/guards";
import {
  getAvailableBedsForRoomType,
  getResidentBookings,
  getRoomTypeSummary,
} from "@/server/queries/bookings";
import { listRoomTypeAngles } from "@/server/queries/showcase";
import { getAppSettings } from "@/server/settings";

export const instant = false;

type RoomTypeBedsPageProps = {
  params: Promise<{ id: string }>;
};

export default async function RoomTypeBedsPage({
  params,
}: RoomTypeBedsPageProps) {
  const { id } = await params;
  const session = await requireRole("RESIDENT", `/resident/room-types/${id}`);

  const [summary, settings] = await Promise.all([
    getRoomTypeSummary(id),
    getAppSettings(),
  ]);
  if (!summary) {
    notFound();
  }

  const beds = await getAvailableBedsForRoomType(id);
  const angles = await listRoomTypeAngles(id);
  const myBookings = await getResidentBookings(session.user.id);
  const pendingBooking = myBookings.find((b) => b.paymentStatus === "PENDING");
  const images = (
    angles.length > 0
      ? angles
      : summary.coverImageUrl
        ? [{ url: summary.coverImageUrl, caption: summary.name }]
        : []
  ).map((image) => ({
    src: image.url,
    alt: `${summary.name}${image.caption ? ` — ${image.caption}` : ""}`,
  }));

  return (
    <PortalShell
      title={summary.name}
      description={`${summary.capacity}-in-1 · GHS ${summary.pricePerBed} ${billingPeriodSuffix(settings.billingPeriod)} · reserve with ${formatPublicPrice(settings.minDepositGhs)}+ non-refundable deposit`}
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      {images.length > 0 ? <PhotoGallery images={images} /> : null}
      {summary.description ? (
        <p className="leading-7 text-ink/80">{summary.description}</p>
      ) : null}
      <AmenityList items={summary.amenities ?? []} />

      {pendingBooking ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          Finish your current pending booking before applying for another bed.{" "}
          <Link
            href={`/resident/bookings/${pendingBooking.id}`}
            className="font-medium underline underline-offset-2"
          >
            Open booking
          </Link>
        </div>
      ) : null}

      <SectionCard title={`Available beds (${beds.length})`}>
        {beds.length === 0 ? (
          <p className="text-sm text-ink/65">
            No beds available in this type right now.
          </p>
        ) : (
          <ul className="divide-y divide-ink/10 overflow-hidden rounded-xl border border-ink/10 bg-white">
            {beds.map((bed) => (
              <li
                key={bed.bedId}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                <div>
                  <p className="font-medium text-ink">
                    Room {bed.roomLabel} · Bed {bed.bedLabel}
                  </p>
                  <p className="text-sm text-ink/55">
                    {bed.floor != null ? `Floor ${bed.floor}` : "Floor n/a"}
                  </p>
                </div>
                {pendingBooking ? (
                  <span className="text-sm text-ink/55">
                    Application unavailable
                  </span>
                ) : (
                  <HoldBedForm
                    bedSpaceId={bed.bedId}
                    roomLabel={bed.roomLabel}
                    bedLabel={bed.bedLabel}
                    pricePerBed={bed.pricePerBed}
                    minDepositGhs={settings.minDepositGhs}
                  />
                )}
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </PortalShell>
  );
}
