import { asc, eq } from "drizzle-orm";
import { cookies } from "next/headers";

import { db } from "@/server/db";
import { residences } from "@/server/db/schema";

export const ADMIN_RESIDENCE_COOKIE = "vr_admin_residence_id";

export async function listActiveResidences() {
  return db
    .select({
      id: residences.id,
      name: residences.name,
      slug: residences.slug,
      address: residences.address,
      isActive: residences.isActive,
    })
    .from(residences)
    .where(eq(residences.isActive, true))
    .orderBy(asc(residences.name));
}

export async function listAllResidences() {
  return db
    .select()
    .from(residences)
    .orderBy(asc(residences.name));
}

/**
 * Admin working hostel: cookie if valid, else oldest active residence.
 */
export async function resolveAdminWorkingResidenceId(): Promise<string | null> {
  const context = await getAdminHostelContext();
  return context.residenceId;
}

export type AdminHostelContext = {
  residences: Awaited<ReturnType<typeof listActiveResidences>>;
  residenceId: string | null;
  residenceName: string | null;
};

/** @deprecated Use AdminHostelContext */
export type AdminCampusContext = AdminHostelContext;

/**
 * Active residences plus the admin's working hostel (cookie or first active).
 */
export async function getAdminHostelContext(): Promise<AdminHostelContext> {
  const residences = await listActiveResidences();
  if (residences.length === 0) {
    return { residences, residenceId: null, residenceName: null };
  }

  const jar = await cookies();
  const preferred = jar.get(ADMIN_RESIDENCE_COOKIE)?.value;
  const match =
    preferred && residences.some((row) => row.id === preferred)
      ? residences.find((row) => row.id === preferred)!
      : residences[0]!;

  return {
    residences,
    residenceId: match.id,
    residenceName: match.name,
  };
}

/** @deprecated Use getAdminHostelContext */
export const getAdminCampusContext = getAdminHostelContext;

export async function getResidenceById(id: string) {
  const [row] = await db
    .select()
    .from(residences)
    .where(eq(residences.id, id))
    .limit(1);
  return row ?? null;
}
