import Link from "next/link";

import { BedPicker } from "@/components/booking-flow/bed-picker";
import { BookingStepper } from "@/components/booking-flow/booking-stepper";
import { PortalShell } from "@/components/portal-shell";
import { requireRole } from "@/server/auth/guards";
import { isLivePendingBooking } from "@/server/booking-flow-guard";
import { listBookableRooms } from "@/server/queries/booking-flow";
import { getResidentBookings } from "@/server/queries/bookings";
import { getAppSettings } from "@/server/settings";

export const instant = false;

export default async function BookRoomPage() {
  const session = await requireRole("RESIDENT", "/resident/book");

  const [rooms, myBookings, settings] = await Promise.all([
    listBookableRooms(session.user.residenceId),
    getResidentBookings(session.user.id),
    getAppSettings(),
  ]);

  const pending = myBookings.find(isLivePendingBooking);
  const depositOnFile = Boolean(pending?.receiptUrl);

  return (
    <PortalShell
      title="Your next chapter starts here."
      description="Find your room, choose your bed and make yourself at home."
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      <BookingStepper current={1} />

      {pending && depositOnFile ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-950">
          Your deposit for Room {pending.roomLabel} · Bed {pending.bedLabel} is
          awaiting review, so you can&apos;t start another booking yet.{" "}
          <Link
            href={`/resident/book/${pending.id}/confirmed`}
            className="font-medium underline underline-offset-2"
          >
            View status
          </Link>
        </div>
      ) : null}

      {pending && !depositOnFile ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-forest/20 bg-forest/5 px-5 py-4 text-sm text-ink">
          <p>
            You started a booking for Room {pending.roomLabel} · Bed{" "}
            {pending.bedLabel}. Continue it, or pick a different bed below to
            replace it.
          </p>
          <Link
            href={`/resident/book/${pending.id}/review`}
            className="rounded-md bg-forest px-4 py-2 font-medium text-cream"
          >
            Continue booking
          </Link>
        </div>
      ) : null}

      {depositOnFile ? null : rooms.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-ink/15 bg-white px-5 py-10 text-center text-sm text-ink/60">
          No rooms are open for booking right now.
        </p>
      ) : (
        <BedPicker
          rooms={rooms}
          initialBedId={pending?.bedSpaceId}
          minDepositGhs={settings.minDepositGhs}
          billingPeriod={settings.billingPeriod}
        />
      )}
    </PortalShell>
  );
}
