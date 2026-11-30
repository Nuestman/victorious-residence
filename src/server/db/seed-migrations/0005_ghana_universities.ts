import { seedGhanaUniversities } from "../seed-universities";
import type { SeedMigration } from "./types";

export const migration: SeedMigration = {
  id: "0005_ghana_universities",
  description: "Seed Ghana universities and campuses for resident school dropdowns",
  async up(db) {
    const result = await seedGhanaUniversities(db);
    console.log(
      `    seeded ${result.universities} universities, ${result.campuses} campuses`,
    );
  },
};
