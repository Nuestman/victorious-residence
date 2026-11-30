"use server";

import { hash } from "bcryptjs";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireAdmin } from "@/server/auth/guards";
import { db } from "@/server/db";
import { auditLogs, users } from "@/server/db/schema";

export type AdminActionState = {
  error?: string;
  success?: string;
};

const createAdminSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().max(40).optional(),
  password: z.string().min(8).max(100),
});

const updateAdminSchema = z.object({
  id: z.string().uuid(),
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(40).optional(),
  password: z.string().min(8).max(100).optional(),
});

const deleteAdminSchema = z.object({
  id: z.string().uuid(),
});

function revalidateAdminPaths(adminId?: string) {
  revalidatePath("/admin/people");
  revalidatePath("/admin");
  if (adminId) {
    revalidatePath(`/admin/admins/${adminId}`);
  }
}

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

export async function createAdminAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const session = await requireAdmin("/admin/people");

  const parsed = createAdminSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    phone: formData.get("phone") || undefined,
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid admin details.",
    };
  }

  const passwordHash = await hash(parsed.data.password, 12);

  try {
    const [created] = await db
      .insert(users)
      .values({
        email: parsed.data.email.toLowerCase(),
        passwordHash,
        fullName: parsed.data.fullName,
        phone: parsed.data.phone || null,
        role: "ADMIN",
        residenceId: null,
      })
      .returning({ id: users.id, fullName: users.fullName });

    await writeAudit(session.user.id, "admin.create", created.id, {
      email: parsed.data.email.toLowerCase(),
    });

    revalidateAdminPaths(created.id);
    return { success: `Created admin “${created.fullName}”.` };
  } catch {
    return {
      error: "Could not create account. Email may already be registered.",
    };
  }
}

export async function updateAdminAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const session = await requireAdmin("/admin/people");

  const passwordRaw = formData.get("password");
  const parsed = updateAdminSchema.safeParse({
    id: formData.get("id"),
    fullName: formData.get("fullName"),
    phone: formData.get("phone") || undefined,
    password:
      typeof passwordRaw === "string" && passwordRaw.length > 0
        ? passwordRaw
        : undefined,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid admin details.",
    };
  }

  const [existing] = await db
    .select()
    .from(users)
    .where(and(eq(users.id, parsed.data.id), eq(users.role, "ADMIN")))
    .limit(1);

  if (!existing) {
    return { error: "Admin account not found." };
  }

  const updates: {
    fullName: string;
    phone: string | null;
    passwordHash?: string;
  } = {
    fullName: parsed.data.fullName,
    phone: parsed.data.phone || null,
  };

  if (parsed.data.password) {
    updates.passwordHash = await hash(parsed.data.password, 12);
  }

  const [updated] = await db
    .update(users)
    .set(updates)
    .where(eq(users.id, parsed.data.id))
    .returning({ id: users.id, fullName: users.fullName });

  await writeAudit(session.user.id, "admin.update", updated.id, {
    passwordChanged: Boolean(parsed.data.password),
  });

  revalidateAdminPaths(updated.id);
  return { success: `Updated “${updated.fullName}”.` };
}

export async function deleteAdminAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const session = await requireAdmin("/admin/people");

  const parsed = deleteAdminSchema.safeParse({
    id: formData.get("id"),
  });

  if (!parsed.success) {
    return { error: "Invalid admin account." };
  }

  if (parsed.data.id === session.user.id) {
    return { error: "You cannot delete your own admin account." };
  }

  const [existing] = await db
    .select()
    .from(users)
    .where(and(eq(users.id, parsed.data.id), eq(users.role, "ADMIN")))
    .limit(1);

  if (!existing) {
    return { error: "Admin account not found." };
  }

  const adminRows = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.role, "ADMIN"));

  if (adminRows.length <= 1) {
    return {
      error: "Cannot delete the last admin account.",
    };
  }

  await writeAudit(session.user.id, "admin.delete", existing.id, {
    email: existing.email,
    fullName: existing.fullName,
  });

  await db.delete(users).where(eq(users.id, existing.id));

  revalidateAdminPaths();
  redirect("/admin/people?tab=admins");
}
