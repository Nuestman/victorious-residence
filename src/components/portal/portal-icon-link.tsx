import Link from "next/link";

import { PortalIcon } from "@/components/portal-icons";

type PortalIconLinkProps = {
  href: string;
  /** Accessible name + tooltip (e.g. "View Ama", "Edit residence"). */
  label: string;
  icon?: "view" | "edit";
  /** `primary` for emphasized review/open CTAs. */
  tone?: "neutral" | "primary";
};

export function PortalIconLink({
  href,
  label,
  icon = "view",
  tone = "neutral",
}: PortalIconLinkProps) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      className={
        tone === "primary"
          ? "inline-flex items-center justify-center rounded-md bg-forest p-2 text-cream hover:bg-forest/90"
          : "inline-flex items-center justify-center rounded-md border border-ink/15 bg-white p-2 text-ink hover:bg-cream"
      }
    >
      <PortalIcon name={icon} className="h-4 w-4" />
    </Link>
  );
}
