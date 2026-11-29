import Link from "next/link";
import type { ReactNode } from "react";

export type DashboardStat = {
  label: string;
  value: ReactNode;
  hint?: string;
  href?: string;
};

export function DashboardStats({ stats }: { stats: DashboardStat[] }) {
  return (
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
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
