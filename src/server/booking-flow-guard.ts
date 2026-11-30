import { notFound } from "next/navigation";

import { isPast, isUnpaidApplicationExpired } from "@/lib/booking";
import { expireBookingById } from "@/server/actions/bookings";
import { getBookingForResident } from "@/server/queries/bookings";

/** Loads a resident's booking for v2 pages, expiring stale unpaid applications. */
export async function loadFlowBooking(bookingId: string, residentId: string) {
  let booking = await getBookingForResident(bookingId, residentId);
  if (!booking) {
    notFound();
  }

  if (isUnpaidApplicationExpired(booking)) {
    await expireBookingById(booking.id, "booking.expire_on_view");
    booking = await getBookingForResident(bookingId, residentId);
    if (!booking) {
      notFound();
    }
  }

  return booking;
}

export type FlowBooking = Awaited<ReturnType<typeof loadFlowBooking>>;

/** Pending booking that still counts: deposit on file, or unpaid but not yet expired. */
export function isLivePendingBooking(booking: {
  paymentStatus: string;
  receiptUrl: string | null;
  expiresAt: Date;
}) {
  return (
    booking.paymentStatus === "PENDING" &&
    (Boolean(booking.receiptUrl) || !isPast(booking.expiresAt))
  );
}

/** Unpaid application that can still move through review and payment. */
export function isOpenApplication(booking: FlowBooking) {
  return booking.paymentStatus === "PENDING" && !booking.receiptUrl;
}
