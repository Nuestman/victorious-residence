import type { ReactNode } from "react";

export function SummaryRow({
  label,
  value,
  emphasis = false,
}: {
  label: string;
  value: ReactNode;
  emphasis?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 text-sm">
      <dt className="text-ink/55">{label}</dt>
      <dd
        className={`text-right break-words ${
          emphasis ? "font-semibold text-forest" : "font-medium text-ink"
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
