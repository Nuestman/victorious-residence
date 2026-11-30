import Link from "next/link";
import type { ReactNode } from "react";

export type DashboardStat = {
  label: string;
  value: ReactNode;
  hint?: string;
  href?: string;
};

const desktopColsClass: Record<number, string> = {
  1: "lg:grid-cols-1",
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
  6: "lg:grid-cols-6",
  7: "lg:grid-cols-7",
  8: "lg:grid-cols-8",
};

export function DashboardStats({ stats }: { stats: DashboardStat[] }) {
  const cols = desktopColsClass[Math.min(Math.max(stats.length, 1), 8)] ?? "lg:grid-cols-4";

  return (
    <section className={`grid grid-cols-2 gap-3 ${cols}`}>
      {stats.map((stat) => {
        const body = (
          <>
            <p className="text-xs font-semibold tracking-[0.14em] text-ink/45 uppercase">
              {stat.label}
            </p>
            <p className="mt-2 font-display text-3xl text-ink">{stat.value}</p>
            {stat.hint ? (
              <p className="mt-1 text-xs text-ink/55">{stat.hint}</p>
            ) : null}
          </>
        );

        if (stat.href) {
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="rounded-xl border border-ink/10 bg-white px-4 py-4 transition hover:border-forest/30 hover:bg-cream/50"
            >
              {body}
            </Link>
          );
        }

        return (
          <div
            key={stat.label}
            className="rounded-xl border border-ink/10 bg-white px-4 py-4"
          >
            {body}
          </div>
        );
      })}
    </section>
  );
}
