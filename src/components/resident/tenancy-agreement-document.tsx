import {
  TENANCY_AGREEMENT_INTRO,
  TENANCY_AGREEMENT_SECTIONS,
  TENANCY_AGREEMENT_TITLE,
  TENANCY_AGREEMENT_VERSION,
} from "@/lib/tenancy-agreement";

export function TenancyAgreementDocument() {
  return (
    <article className="space-y-6 text-sm leading-6 text-ink/80">
      <header className="space-y-2 border-b border-ink/10 pb-4">
        <h2 className="font-display text-2xl text-ink">
          {TENANCY_AGREEMENT_TITLE}
        </h2>
        <p className="text-xs font-medium tracking-wide text-ink/45 uppercase">
          Version {TENANCY_AGREEMENT_VERSION}
        </p>
        <p>{TENANCY_AGREEMENT_INTRO}</p>
      </header>

      {TENANCY_AGREEMENT_SECTIONS.map((section) => (
        <section key={section.title} className="space-y-2">
          <h3 className="text-base font-semibold text-ink">{section.title}</h3>
          {section.paragraphs.map((paragraph, index) => (
            <p key={`${section.title}-${index}`}>{paragraph}</p>
          ))}
        </section>
      ))}
    </article>
  );
}
