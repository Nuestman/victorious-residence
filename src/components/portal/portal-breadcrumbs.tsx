import Link from "next/link";

import { PortalIcon } from "@/components/portal-icons";
import type { PortalBreadcrumb } from "@/lib/portal-breadcrumbs";

type PortalBreadcrumbsProps = {
  items: PortalBreadcrumb[];
};

export function PortalBreadcrumbs({ items }: PortalBreadcrumbsProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <nav aria-label="Breadcrumb" className="mb-3">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-ink/55">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">
              {index > 0 ? (
                <PortalIcon
                  name="chevronRight"
                  className="h-3.5 w-3.5 shrink-0 text-ink/35"
                />
              ) : null}
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="font-medium text-forest underline-offset-2 hover:underline"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  className={isLast ? "font-medium text-ink/75" : undefined}
                  aria-current={isLast ? "page" : undefined}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
