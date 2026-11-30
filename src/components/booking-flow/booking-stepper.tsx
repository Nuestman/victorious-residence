import { PortalIcon } from "@/components/portal-icons";

const STEPS = ["Choose room & bed", "Review booking", "Make payment"] as const;

export function BookingStepper({ current }: { current: 1 | 2 | 3 }) {
  return (
    <nav
      aria-label="Booking progress"
      className="rounded-2xl border border-ink/10 bg-white px-4 py-4 sm:px-6"
    >
      <ol className="flex items-center gap-2 sm:gap-4">
        {STEPS.map((label, index) => {
          const step = index + 1;
          const done = step < current;
          const active = step === current;
          return (
            <li
              key={label}
              className="flex min-w-0 flex-1 items-center gap-2 sm:gap-4"
              aria-current={active ? "step" : undefined}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                  active
                    ? "bg-forest text-cream"
                    : done
                      ? "bg-forest/10 text-forest"
                      : "bg-ink/5 text-ink/50"
                }`}
              >
                {done ? <PortalIcon name="check" className="h-4 w-4" /> : step}
              </span>
              <span
                className={`hidden truncate text-sm sm:inline ${
                  active ? "font-semibold text-ink" : "text-ink/60"
                }`}
              >
                {label}
              </span>
              {step < STEPS.length ? (
                <span className="h-px min-w-4 flex-1 bg-ink/10" aria-hidden />
              ) : null}
            </li>
          );
        })}
      </ol>
      <p className="mt-3 text-sm font-medium text-ink sm:hidden">
        Step {current} of {STEPS.length}: {STEPS[current - 1]}
      </p>
    </nav>
  );
}
