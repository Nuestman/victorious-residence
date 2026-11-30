"use server";

import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { applicationAbandonsAt } from "@/lib/booking";
import {
  isPaymentMethod,
  OFF_SYSTEM_PAYMENT_METHODS,
} from "@/lib/payment-details";
import { TENANCY_AGREEMENT_VERSION } from "@/lib/tenancy-agreement";
import {
  submitPaymentProofAction,
  type BookingActionState,
} from "@/server/actions/bookings";
import { requireRole } from "@/server/auth/guards";
import { db } from "@/server/db";
import {
  auditLogs,
  bedSpaces,
  bookings,
  rooms,
  roomTypes,
  users,
} from "@/server/db/schema";
import { loadAppSettings } from "@/server/settings";

function revalidateFlow(bookingId?: string) {
  revalidatePath("/resident");
  revalidatePath("/resident/book");
  revalidatePath("/resident/bookings");
  revalidatePath("/resident/browse");
  if (bookingId) {
    revalidatePath(`/resident/book/${bookingId}/review`);
    revalidatePath(`/resident/book/${bookingId}/pay`);
    revalidatePath(`/resident/book/${bookingId}/confirmed`);
    revalidatePath(`/resident/bookings/${bookingId}`);
  }
  revalidatePath("/manager");
  revalidatePath("/manager/bookings");
  revalidatePath("/admin");
  revalidatePath("/admin/bookings");
}

function isRedirectError(error: unknown): boolean {
  return (
    Boolean(error) &&
    typeof error === "object" &&
    "digest" in (error as object) &&
    String((error as { digest?: string }).digest).startsWith("NEXT_REDIRECT")
  );
}

/**
 * Step 1: start an application for a bed. An earlier unpaid application
 * (no deposit proof, so no inventory lock) is closed and replaced.
 */
export async function startBookingAction(
  _prev: BookingActionState,
  formData: FormData,
): Promise<BookingActionState> {
  const session = await requireRole("RESIDENT", "/resident/book");

  const bedSpaceId = z.string().uuid().safeParse(formData.get("bedSpaceId"));
  if (!bedSpaceId.success) {
    return { error: "Choose a bed to continue." };
  }

  const pending = await db
    .select({
      id: bookings.id,
      bedSpaceId: bookings.bedSpaceId,
      receiptUrl: bookings.receiptUrl,
    })
    .from(bookings)
    .where(
      and(
        eq(bookings.residentId, session.user.id),
        eq(bookings.paymentStatus, "PENDING"),
      ),
    );

  if (pending.some((row) => row.receiptUrl)) {
    return {
      error:
        "You already have a deposit-backed booking awaiting review. Open My bookings to manage it.",
    };
  }

  const sameBed = pending.find((row) => row.bedSpaceId === bedSpaceId.data);
  if (sameBed) {
    redirect(`/resident/book/${sameBed.id}/review`);
  }

  const [bedContext] = await db
    .select({
      bedId: bedSpaces.id,
      status: bedSpaces.status,
      residenceId: rooms.residenceId,
      pricePerBed: roomTypes.pricePerBed,
      roomTypeActive: roomTypes.isActive,
      roomActive: rooms.isActive,
    })
    .from(bedSpaces)
    .innerJoin(rooms, eq(bedSpaces.roomId, rooms.id))
    .innerJoin(roomTypes, eq(rooms.roomTypeId, roomTypes.id))
    .where(eq(bedSpaces.id, bedSpaceId.data))
    .limit(1);

  if (
    !bedContext ||
    bedContext.status !== "AVAILABLE" ||
    !bedContext.roomTypeActive ||
    !bedContext.roomActive
  ) {
    return { error: "That bed was just taken. Please pick another one." };
  }

  const settings = await loadAppSettings();

  try {
    for (const row of pending) {
      const [closed] = await db
        .update(bookings)
        .set({
          paymentStatus: "FAILED",
          closedReason: "CANCELLED",
          reviewNote: "Replaced by a new bed selection before any deposit.",
          reviewedAt: new Date(),
        })
        .where(
          and(
            eq(bookings.id, row.id),
            eq(bookings.paymentStatus, "PENDING"),
            isNull(bookings.receiptUrl),
          ),
        )
        .returning({ id: bookings.id });
      if (!closed) continue;
      await db.insert(auditLogs).values({
        actorId: session.user.id,
        action: "booking.replaced",
        entityType: "booking",
        entityId: row.id,
        metadata: { newBedSpaceId: bedContext.bedId },
      });
    }

    const [booking] = await db
      .insert(bookings)
      .values({
        residentId: session.user.id,
        bedSpaceId: bedContext.bedId,
        residenceId: bedContext.residenceId,
        amount: bedContext.pricePerBed,
        paymentStatus: "PENDING",
        expiresAt: applicationAbandonsAt(settings.depositWindowDays),
      })
      .returning({ id: bookings.id });

    await db.insert(auditLogs).values({
      actorId: session.user.id,
      action: "booking.application",
      entityType: "booking",
      entityId: booking.id,
      metadata: {
        bedSpaceId: bedContext.bedId,
        amount: bedContext.pricePerBed,
        minDepositGhs: settings.minDepositGhs,
        flow: "v2",
      },
    });

    revalidateFlow(booking.id);
    redirect(`/resident/book/${booking.id}/review`);
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }
    console.error(error);
    return { error: "Could not start your booking. Please try again." };
  }
}

/** Step 2: accept the tenancy agreement, then continue to payment. */
export async function confirmBookingReviewAction(
  _prev: BookingActionState,
  formData: FormData,
): Promise<BookingActionState> {
  const session = await requireRole("RESIDENT", "/resident/book");

  const bookingId = z.string().uuid().safeParse(formData.get("bookingId"));
  if (!bookingId.success) {
    return { error: "Invalid booking." };
  }
  if (formData.get("accepted") !== "on") {
    return { error: "Accept the tenancy agreement to continue." };
  }

  const [booking] = await db
    .select({
      id: bookings.id,
      paymentStatus: bookings.paymentStatus,
      receiptUrl: bookings.receiptUrl,
      expiresAt: bookings.expiresAt,
    })
    .from(bookings)
    .where(
      and(
        eq(bookings.id, bookingId.data),
        eq(bookings.residentId, session.user.id),
      ),
    )
    .limit(1);

  if (!booking || booking.paymentStatus !== "PENDING") {
    return { error: "This booking can no longer be changed." };
  }
  if (booking.receiptUrl) {
    redirect(`/resident/book/${booking.id}/confirmed`);
  }
  if (booking.expiresAt.getTime() < Date.now()) {
    return {
      error: "This application has expired. Choose a bed again to restart.",
    };
  }

  const acceptedAt = new Date();
  try {
    await db
      .update(bookings)
      .set({
        agreementAcceptedAt: acceptedAt,
        agreementVersion: TENANCY_AGREEMENT_VERSION,
      })
      .where(eq(bookings.id, booking.id));
    await db
      .update(users)
      .set({
        houseRulesAcceptedAt: acceptedAt,
        houseRulesVersion: TENANCY_AGREEMENT_VERSION,
      })
      .where(eq(users.id, session.user.id));
    await db.insert(auditLogs).values({
      actorId: session.user.id,
      action: "booking.agreement_accepted",
      entityType: "booking",
      entityId: booking.id,
      metadata: { agreementVersion: TENANCY_AGREEMENT_VERSION, flow: "v2" },
    });

    revalidatePath("/resident/agreement");
    revalidateFlow(booking.id);
    redirect(`/resident/book/${booking.id}/pay`);
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }
    console.error(error);
    return { error: "Could not save your acceptance. Please try again." };
  }
}

/**
 * Step 3: record the off-system payment proof. Delegates validation, bed lock,
 * and audit to the v1 proof action, then stores the chosen method.
 */
export async function submitBookingPaymentAction(
  prev: BookingActionState,
  formData: FormData,
): Promise<BookingActionState> {
  const session = await requireRole("RESIDENT", "/resident/book");

  const method = formData.get("paymentMethod");
  if (!isPaymentMethod(method) || !OFF_SYSTEM_PAYMENT_METHODS.includes(method)) {
    return { error: "Choose bank transfer or mobile money." };
  }

  const bookingId = z.string().uuid().safeParse(formData.get("bookingId"));
  if (!bookingId.success) {
    return { error: "Invalid booking." };
  }

  const result = await submitPaymentProofAction(prev, formData);
  if (result.error) {
    return result;
  }

  // Proof is already saved and the bed locked; a failure here must not report the submission as failed.
  try {
    await db
      .update(bookings)
      .set({ paymentMethod: method })
      .where(
        and(
          eq(bookings.id, bookingId.data),
          eq(bookings.residentId, session.user.id),
        ),
      );
  } catch (error) {
    console.error(error);
  }

  revalidateFlow(bookingId.data);
  redirect(`/resident/book/${bookingId.data}/confirmed`);
}
