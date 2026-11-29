import Link from "next/link";

export type SegmentedTab = {
  href: string;
  label: string;
  active: boolean;
};

export function SegmentedTabs({ tabs }: { tabs: SegmentedTab[] }) {
  return (
    <div className="inline-flex flex-wrap gap-1 rounded-lg border border-ink/10 bg-cream/80 p-1">
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          className={
            tab.active
              ? "rounded-md bg-forest px-3 py-1.5 text-sm font-medium text-cream"
              : "rounded-md px-3 py-1.5 text-sm font-medium text-ink/70 hover:bg-white"
          }
        >
          {tab.label}
        </Link>
      ))}
    </div>
  );
}
