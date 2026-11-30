"use server";

import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  hasAcceptedCurrentAgreement,
  TENANCY_AGREEMENT_VERSION,
} from "@/lib/tenancy-agreement";
import { requireRole } from "@/server/auth/guards";
import { db } from "@/server/db";
import { auditLogs, bookings, users } from "@/server/db/schema";

export type HouseRulesActionState = {
  error?: string;
  success?: string;
};

export async function acceptHouseRulesAction(
  _prev: HouseRulesActionState,
  formData: FormData,
): Promise<HouseRulesActionState> {
  const session = await requireRole("RESIDENT", "/resident/agreement");
  const accepted =
    formData.get("accepted") === "on" || formData.get("accepted") === "true";

  if (!accepted) {
    return {
      error: "Confirm that you have read and agree to the house rules.",
    };
  }

  const [user] = await db
    .select({
      id: users.id,
      houseRulesAcceptedAt: users.houseRulesAcceptedAt,
      houseRulesVersion: users.houseRulesVersion,
    })
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);

  if (!user) {
    return { error: "Account not found." };
  }

  if (
    hasAcceptedCurrentAgreement({
      agreementAcceptedAt: user.houseRulesAcceptedAt,
      agreementVersion: user.houseRulesVersion,
    })
  ) {
    redirect("/resident");
  }

  const acceptedAt = new Date();

  try {
    await db
      .update(users)
      .set({
        houseRulesAcceptedAt: acceptedAt,
        houseRulesVersion: TENANCY_AGREEMENT_VERSION,
      })
      .where(eq(users.id, user.id));

    // Stamp any open unpaid application so deposit can proceed.
    await db
      .update(bookings)
      .set({
        agreementAcceptedAt: acceptedAt,
        agreementVersion: TENANCY_AGREEMENT_VERSION,
      })
      .where(
        and(
          eq(bookings.residentId, user.id),
          eq(bookings.paymentStatus, "PENDING"),
          isNull(bookings.receiptUrl),
          isNull(bookings.agreementAcceptedAt),
        ),
      );

    await db.insert(auditLogs).values({
      actorId: user.id,
      action: "user.house_rules_accepted",
      entityType: "user",
      entityId: user.id,
      metadata: {
        agreementVersion: TENANCY_AGREEMENT_VERSION,
      },
    });

    revalidatePath("/resident");
    revalidatePath("/resident/agreement");
    revalidatePath("/resident/bookings");
    redirect("/resident");
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "digest" in error &&
      String((error as { digest?: string }).digest).startsWith("NEXT_REDIRECT")
    ) {
      throw error;
    }

    console.error(error);
    return { error: "Could not save acceptance. Please try again." };
  }
}
