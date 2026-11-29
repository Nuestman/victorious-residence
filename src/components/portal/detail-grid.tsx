import type { ReactNode } from "react";

export type DetailField = {
  label: string;
  value: ReactNode;
  wide?: boolean;
};

export function DetailGrid({ fields }: { fields: DetailField[] }) {
  return (
    <dl className="grid gap-4 rounded-xl border border-ink/10 bg-white px-4 py-4 text-sm sm:grid-cols-2 sm:px-5">
      {fields.map((field) => (
        <div
          key={field.label}
          className={field.wide ? "space-y-1 sm:col-span-2" : "space-y-1"}
        >
          <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
            {field.label}
          </dt>
          <dd className="font-medium text-ink">{field.value}</dd>
        </div>
      ))}
    </dl>
  );
}
