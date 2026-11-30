import { SectionCard } from "./section-card";

type ComingSoonProps = {
  feature: string;
  blurb: string;
};

export function ComingSoon({ feature, blurb }: ComingSoonProps) {
  return (
    <SectionCard title={feature} description={blurb}>
      <div className="rounded-xl border border-dashed border-ink/15 bg-cream/50 px-5 py-10 text-center">
        <p className="text-xs font-semibold tracking-[0.14em] text-ink/45 uppercase">
          Coming soon
        </p>
        <p className="mt-3 text-sm text-ink/70">
          This area is reserved in the portal for a later release. Existing
          workflows stay available from the other sidebar links.
        </p>
      </div>
    </SectionCard>
  );
}
