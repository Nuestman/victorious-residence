import { asc, eq } from "drizzle-orm";

import { db } from "@/server/db";
import { duringRequest } from "@/server/db/request";
import { universities, universityCampuses } from "@/server/db/schema";

export type UniversityCampusOption = {
  id: string;
  name: string;
  town: string | null;
  region: string | null;
  isMain: boolean;
};

export type UniversityOption = {
  id: string;
  name: string;
  shortName: string | null;
  ownership: string;
  campuses: UniversityCampusOption[];
};

export async function listUniversitiesWithCampuses(): Promise<
  UniversityOption[]
> {
  await duringRequest();

  const uniRows = await db
    .select({
      id: universities.id,
      name: universities.name,
      shortName: universities.shortName,
      ownership: universities.ownership,
      sortOrder: universities.sortOrder,
    })
    .from(universities)
    .where(eq(universities.isActive, true))
    .orderBy(asc(universities.sortOrder), asc(universities.name));

  const campusRows = await db
    .select({
      id: universityCampuses.id,
      universityId: universityCampuses.universityId,
      name: universityCampuses.name,
      town: universityCampuses.town,
      region: universityCampuses.region,
      isMain: universityCampuses.isMain,
      sortOrder: universityCampuses.sortOrder,
    })
    .from(universityCampuses)
    .where(eq(universityCampuses.isActive, true))
    .orderBy(asc(universityCampuses.sortOrder), asc(universityCampuses.name));

  const byUni = new Map<string, UniversityCampusOption[]>();
  for (const campus of campusRows) {
    const list = byUni.get(campus.universityId) ?? [];
    list.push({
      id: campus.id,
      name: campus.name,
      town: campus.town,
      region: campus.region,
      isMain: campus.isMain,
    });
    byUni.set(campus.universityId, list);
  }

  return uniRows.map((uni) => ({
    id: uni.id,
    name: uni.name,
    shortName: uni.shortName,
    ownership: uni.ownership,
    campuses: byUni.get(uni.id) ?? [],
  }));
}
