"use server";

import { hash } from "bcryptjs";
import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireRole } from "@/server/auth/guards";
import { db } from "@/server/db";
import {
  auditLogs,
  bookings,
  residences,
  universityCampuses,
  users,
} from "@/server/db/schema";

export type ResidentActionState = {
  error?: string;
  success?: string;
};

const optionalUuid = z.preprocess(
  (value) => (typeof value === "string" && value.trim() ? value.trim() : undefined),
  z.string().uuid().optional(),
);

const createResidentSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().max(40).optional(),
  password: z.string().min(8).max(100),
  residenceId: z.string().uuid(),
  universityId: optionalUuid,
  universityCampusId: optionalUuid,
  hometown: z.string().trim().max(120).optional(),
  nationalId: z.string().trim().max(80).optional(),
  studentId: z.string().trim().max(80).optional(),
  emergencyContactName: z.string().trim().max(120).optional(),
  emergencyContactPhone: z.string().trim().max(40).optional(),
});

const updateResidentSchema = z.object({
  id: z.string().uuid(),
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(40).optional(),
  residenceId: z.string().uuid(),
  universityId: optionalUuid,
  universityCampusId: optionalUuid,
  password: z.string().min(8).max(100).optional(),
  hometown: z.string().trim().max(120).optional(),
  nationalId: z.string().trim().max(80).optional(),
  studentId: z.string().trim().max(80).optional(),
  emergencyContactName: z.string().trim().max(120).optional(),
  emergencyContactPhone: z.string().trim().max(40).optional(),
});

const deleteResidentSchema = z.object({
  id: z.string().uuid(),
});

async function writeAudit(
  actorId: string,
  action: string,
  entityId: string,
  metadata: Record<string, unknown> = {},
) {
  await db.insert(auditLogs).values({
    actorId,
    action,
    entityType: "user",
    entityId,
    metadata,
  });
}

function revalidateResidentPaths(residentId?: string) {
  revalidatePath("/admin/people");
  revalidatePath("/manager/people");
  revalidatePath("/admin/residents");
  revalidatePath("/manager/residents");
  revalidatePath("/admin");
  revalidatePath("/manager");
  if (residentId) {
    revalidatePath(`/admin/residents/${residentId}`);
    revalidatePath(`/manager/residents/${residentId}`);
  }
}

async function assertResidenceExists(residenceId: string) {
  const [row] = await db
    .select({ id: residences.id, isActive: residences.isActive })
    .from(residences)
    .where(eq(residences.id, residenceId))
    .limit(1);
  return row ?? null;
}

async function resolveUniversityFields(
  universityId: string | undefined,
  universityCampusId: string | undefined,
): Promise<
  | { ok: true; universityId: string | null; universityCampusId: string | null }
  | { ok: false; error: string }
> {
  if (!universityId) {
    return { ok: true, universityId: null, universityCampusId: null };
  }

  if (!universityCampusId) {
    return {
      ok: false,
      error: "Select the university campus that matches the school.",
    };
  }

  const [campus] = await db
    .select({
      id: universityCampuses.id,
      universityId: universityCampuses.universityId,
      isActive: universityCampuses.isActive,
    })
    .from(universityCampuses)
    .where(eq(universityCampuses.id, universityCampusId))
    .limit(1);

  if (!campus || !campus.isActive) {
    return { ok: false, error: "Select a valid university campus." };
  }

  if (campus.universityId !== universityId) {
    return {
      ok: false,
      error: "That campus does not belong to the selected university.",
    };
  }

  return {
    ok: true,
    universityId,
    universityCampusId,
  };
}

function emptyToNull(value: string | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export async function createResidentAction(
  _prev: ResidentActionState,
  formData: FormData,
): Promise<ResidentActionState> {
  const session = await requireRole("MANAGER");
  const actorRole = session.user.role;

  const parsed = createResidentSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    phone: formData.get("phone") || undefined,
    password: formData.get("password"),
    residenceId: formData.get("residenceId"),
    universityId: formData.get("universityId") || undefined,
    universityCampusId: formData.get("universityCampusId") || undefined,
    hometown: formData.get("hometown") || undefined,
    nationalId: formData.get("nationalId") || undefined,
    studentId: formData.get("studentId") || undefined,
    emergencyContactName: formData.get("emergencyContactName") || undefined,
    emergencyContactPhone: formData.get("emergencyContactPhone") || undefined,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid resident details.",
    };
  }

  if (actorRole === "MANAGER") {
    if (
      !session.user.residenceId ||
      session.user.residenceId !== parsed.data.residenceId
    ) {
      return { error: "You can only add residents to your assigned residence." };
    }
  }

  const residence = await assertResidenceExists(parsed.data.residenceId);
  if (!residence || !residence.isActive) {
    return { error: "Select an active residence." };
  }

  const school = await resolveUniversityFields(
    parsed.data.universityId,
    parsed.data.universityCampusId,
  );
  if (!school.ok) {
    return { error: school.error };
  }

  const passwordHash = await hash(parsed.data.password, 12);

  try {
    const [created] = await db
      .insert(users)
      .values({
        email: parsed.data.email.toLowerCase(),
        passwordHash,
        fullName: parsed.data.fullName,
        phone: emptyToNull(parsed.data.phone),
        role: "RESIDENT",
        residenceId: parsed.data.residenceId,
        universityId: school.universityId,
        universityCampusId: school.universityCampusId,
        hometown: emptyToNull(parsed.data.hometown),
        nationalId: emptyToNull(parsed.data.nationalId),
        studentId: emptyToNull(parsed.data.studentId),
        emergencyContactName: emptyToNull(parsed.data.emergencyContactName),
        emergencyContactPhone: emptyToNull(parsed.data.emergencyContactPhone),
      })
      .returning({ id: users.id, fullName: users.fullName });

    await writeAudit(session.user.id, "resident.create", created.id, {
      residenceId: parsed.data.residenceId,
      email: parsed.data.email.toLowerCase(),
    });

    revalidateResidentPaths(created.id);
    return { success: `Created resident “${created.fullName}”.` };
  } catch {
    return {
      error: "Could not create account. Email may already be registered.",
    };
  }
}

export async function updateResidentAction(
  _prev: ResidentActionState,
  formData: FormData,
): Promise<ResidentActionState> {
  const session = await requireRole("MANAGER");
  const actorRole = session.user.role;

  const passwordRaw = formData.get("password");
  const parsed = updateResidentSchema.safeParse({
    id: formData.get("id"),
    fullName: formData.get("fullName"),
    phone: formData.get("phone") || undefined,
    residenceId: formData.get("residenceId"),
    universityId: formData.get("universityId") || undefined,
    universityCampusId: formData.get("universityCampusId") || undefined,
    password:
      typeof passwordRaw === "string" && passwordRaw.length > 0
        ? passwordRaw
        : undefined,
    hometown: formData.get("hometown") || undefined,
    nationalId: formData.get("nationalId") || undefined,
    studentId: formData.get("studentId") || undefined,
    emergencyContactName: formData.get("emergencyContactName") || undefined,
    emergencyContactPhone: formData.get("emergencyContactPhone") || undefined,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid resident details.",
    };
  }

  const [existing] = await db
    .select()
    .from(users)
    .where(and(eq(users.id, parsed.data.id), eq(users.role, "RESIDENT")))
    .limit(1);

  if (!existing) {
    return { error: "Resident not found." };
  }

  if (actorRole === "MANAGER") {
    if (
      !session.user.residenceId ||
      existing.residenceId !== session.user.residenceId
    ) {
      return { error: "That resident is outside your residence." };
    }
    if (parsed.data.residenceId !== session.user.residenceId) {
      return { error: "You cannot move residents to another residence." };
    }
  }

  const residence = await assertResidenceExists(parsed.data.residenceId);
  if (!residence || !residence.isActive) {
    return { error: "Select an active residence." };
  }

  const school = await resolveUniversityFields(
    parsed.data.universityId,
    parsed.data.universityCampusId,
  );
  if (!school.ok) {
    return { error: school.error };
  }

  const updates: {
    fullName: string;
    phone: string | null;
    residenceId: string;
    universityId: string | null;
    universityCampusId: string | null;
    hometown: string | null;
    nationalId: string | null;
    studentId: string | null;
    emergencyContactName: string | null;
    emergencyContactPhone: string | null;
    passwordHash?: string;
  } = {
    fullName: parsed.data.fullName,
    phone: emptyToNull(parsed.data.phone),
    residenceId: parsed.data.residenceId,
    universityId: school.universityId,
    universityCampusId: school.universityCampusId,
    hometown: emptyToNull(parsed.data.hometown),
    nationalId: emptyToNull(parsed.data.nationalId),
    studentId: emptyToNull(parsed.data.studentId),
    emergencyContactName: emptyToNull(parsed.data.emergencyContactName),
    emergencyContactPhone: emptyToNull(parsed.data.emergencyContactPhone),
  };

  if (parsed.data.password) {
    updates.passwordHash = await hash(parsed.data.password, 12);
  }

  const [updated] = await db
    .update(users)
    .set(updates)
    .where(eq(users.id, parsed.data.id))
    .returning({ id: users.id, fullName: users.fullName });

  await writeAudit(session.user.id, "resident.update", updated.id, {
    residenceId: parsed.data.residenceId,
    passwordChanged: Boolean(parsed.data.password),
  });

  revalidateResidentPaths(updated.id);
  return { success: `Updated “${updated.fullName}”.` };
}

export async function deleteResidentAction(
  _prev: ResidentActionState,
  formData: FormData,
): Promise<ResidentActionState> {
  const session = await requireRole("MANAGER");
  const actorRole = session.user.role;

  const parsed = deleteResidentSchema.safeParse({
    id: formData.get("id"),
  });

  if (!parsed.success) {
    return { error: "Invalid resident." };
  }

  const [existing] = await db
    .select()
    .from(users)
    .where(and(eq(users.id, parsed.data.id), eq(users.role, "RESIDENT")))
    .limit(1);

  if (!existing) {
    return { error: "Resident not found." };
  }

  if (actorRole === "MANAGER") {
    if (
      !session.user.residenceId ||
      existing.residenceId !== session.user.residenceId
    ) {
      return { error: "That resident is outside your residence." };
    }
  }

  const [bookingStats] = await db
    .select({ count: sql<number>`count(*)`.mapWith(Number) })
    .from(bookings)
    .where(eq(bookings.residentId, existing.id));

  if ((bookingStats?.count ?? 0) > 0) {
    return {
      error:
        "This resident has booking history and cannot be deleted. Cancel or resolve bookings first.",
    };
  }

  await writeAudit(session.user.id, "resident.delete", existing.id, {
    email: existing.email,
    fullName: existing.fullName,
  });

  await db.delete(users).where(eq(users.id, existing.id));

  revalidateResidentPaths();
  const tab =
    actorRole === "ADMIN"
      ? "/admin/people?tab=residents"
      : "/manager/people?tab=residents";
  redirect(tab);
}
