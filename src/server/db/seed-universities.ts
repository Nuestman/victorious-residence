import { eq } from "drizzle-orm";

import { GHANA_UNIVERSITIES } from "./ghana-universities";
import type { SeedDb } from "./seed-migrations/types";
import { universities, universityCampuses } from "./schema";

/** Idempotent upsert of Ghana universities and their campuses (by slug). */
export async function seedGhanaUniversities(db: SeedDb) {
  let uniCount = 0;
  let campusCount = 0;

  for (let i = 0; i < GHANA_UNIVERSITIES.length; i += 1) {
    const uni = GHANA_UNIVERSITIES[i]!;

    await db
      .insert(universities)
      .values({
        name: uni.name,
        shortName: uni.shortName,
        slug: uni.slug,
        ownership: uni.ownership,
        region: uni.region,
        website: uni.website ?? null,
        isActive: true,
        sortOrder: i,
      })
      .onConflictDoNothing({ target: universities.slug });

    const [row] = await db
      .select({ id: universities.id })
      .from(universities)
      .where(eq(universities.slug, uni.slug))
      .limit(1);

    if (!row) {
      throw new Error(`Failed to resolve university slug: ${uni.slug}`);
    }

    uniCount += 1;

    for (let c = 0; c < uni.campuses.length; c += 1) {
      const campus = uni.campuses[c]!;
      await db
        .insert(universityCampuses)
        .values({
          universityId: row.id,
          name: campus.name,
          slug: campus.slug,
          town: campus.town,
          region: campus.region,
          isMain: campus.isMain ?? false,
          isActive: true,
          sortOrder: c,
        })
        .onConflictDoNothing({
          target: [universityCampuses.universityId, universityCampuses.slug],
        });
      campusCount += 1;
    }
  }

  return { universities: uniCount, campuses: campusCount };
}
