"use client";

import { useMemo, useState } from "react";

import type { UniversityOption } from "@/server/queries/universities";

type UniversityCampusFieldsProps = {
  universities: UniversityOption[];
  defaultUniversityId?: string | null;
  defaultCampusId?: string | null;
  required?: boolean;
};

export function UniversityCampusFields({
  universities,
  defaultUniversityId = "",
  defaultCampusId = "",
  required = false,
}: UniversityCampusFieldsProps) {
  const [universityId, setUniversityId] = useState(
    defaultUniversityId ?? "",
  );
  const [campusId, setCampusId] = useState(defaultCampusId ?? "");

  const campuses = useMemo(() => {
    const uni = universities.find((row) => row.id === universityId);
    return uni?.campuses ?? [];
  }, [universities, universityId]);

  return (
    <>
      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-ink">School / university</span>
        <select
          name="universityId"
          required={required}
          value={universityId}
          onChange={(event) => {
            const next = event.target.value;
            setUniversityId(next);
            const nextCampuses =
              universities.find((row) => row.id === next)?.campuses ?? [];
            const main = nextCampuses.find((c) => c.isMain) ?? nextCampuses[0];
            setCampusId(main?.id ?? "");
          }}
          className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-ink"
        >
          <option value="">Select university…</option>
          {universities.map((uni) => (
            <option key={uni.id} value={uni.id}>
              {uni.shortName ? `${uni.shortName} — ${uni.name}` : uni.name}
            </option>
          ))}
        </select>
      </label>

      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-ink">University campus</span>
        <select
          name="universityCampusId"
          required={required && Boolean(universityId)}
          value={campusId}
          disabled={!universityId || campuses.length === 0}
          onChange={(event) => setCampusId(event.target.value)}
          className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-ink disabled:bg-cream disabled:text-ink/50"
        >
          <option value="">
            {!universityId
              ? "Select a university first…"
              : campuses.length === 0
                ? "No campuses listed"
                : "Select campus…"}
          </option>
          {campuses.map((campus) => (
            <option key={campus.id} value={campus.id}>
              {campus.town
                ? `${campus.name} (${campus.town})`
                : campus.name}
            </option>
          ))}
        </select>
      </label>
    </>
  );
}
