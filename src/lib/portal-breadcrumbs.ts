import type { UserRole } from "@/server/db/schema";

export type PortalBreadcrumb = {
  label: string;
  href?: string;
};

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function roleHome(role: UserRole): { label: string; href: string } {
  switch (role) {
    case "ADMIN":
      return { label: "Overview", href: "/admin" };
    case "MANAGER":
      return { label: "Overview", href: "/manager" };
    case "RESIDENT":
      return { label: "Overview", href: "/resident" };
    case "STAFF":
      return { label: "Profile", href: "/profile" };
    default: {
      const _exhaustive: never = role;
      return _exhaustive;
    }
  }
}

function isUuid(segment: string) {
  return UUID_RE.test(segment);
}

function pushUnique(items: PortalBreadcrumb[], next: PortalBreadcrumb) {
  const last = items[items.length - 1];
  if (last && last.label === next.label && last.href === next.href) {
    return;
  }
  items.push(next);
}

/**
 * Build portal breadcrumbs from the current route.
 * Detail IDs use `pageTitle` as the final crumb label.
 */
export function buildPortalBreadcrumbs({
  pathname,
  role,
  pageTitle,
  tab,
}: {
  pathname: string;
  role: UserRole;
  pageTitle: string;
  tab?: string | null;
}): PortalBreadcrumb[] {
  const home = roleHome(role);
  const parts = pathname.split("/").filter(Boolean);
  const crumbs: PortalBreadcrumb[] = [];

  if (pathname === "/profile") {
    if (role !== "STAFF") {
      pushUnique(crumbs, home);
    }
    pushUnique(crumbs, { label: "Profile" });
    return crumbs;
  }

  if (
    (role === "ADMIN" && pathname === "/admin") ||
    (role === "MANAGER" && pathname === "/manager") ||
    (role === "RESIDENT" && pathname === "/resident")
  ) {
    return [{ label: pageTitle || home.label }];
  }

  pushUnique(crumbs, home);

  const root = parts[0];
  const section = parts[1];
  const maybeId = parts[2];

  if (root !== "admin" && root !== "manager" && root !== "resident") {
    pushUnique(crumbs, { label: pageTitle || pathname });
    return finalize(crumbs);
  }

  switch (section) {
    case "people": {
      pushUnique(crumbs, {
        label: "People",
        href: `/${root}/people`,
      });
      pushUnique(crumbs, {
        label:
          tab === "staff"
            ? "Staff"
            : tab === "admins"
              ? "Admins"
              : "Residents",
      });
      break;
    }
    case "residents": {
      pushUnique(crumbs, {
        label: "People",
        href: `/${root}/people?tab=residents`,
      });
      pushUnique(crumbs, {
        label: "Residents",
        href: maybeId ? `/${root}/people?tab=residents` : undefined,
      });
      if (maybeId && isUuid(maybeId)) {
        pushUnique(crumbs, { label: pageTitle });
      }
      break;
    }
    case "staff": {
      pushUnique(crumbs, {
        label: "People",
        href: `/${root}/people?tab=staff`,
      });
      pushUnique(crumbs, {
        label: "Staff",
        href: maybeId ? `/${root}/people?tab=staff` : undefined,
      });
      if (maybeId && isUuid(maybeId)) {
        pushUnique(crumbs, { label: pageTitle });
      }
      break;
    }
    case "admins": {
      pushUnique(crumbs, {
        label: "People",
        href: "/admin/people?tab=admins",
      });
      pushUnique(crumbs, {
        label: "Admins",
        href: maybeId ? "/admin/people?tab=admins" : undefined,
      });
      if (maybeId && isUuid(maybeId)) {
        pushUnique(crumbs, { label: pageTitle });
      }
      break;
    }
    case "rooms": {
      pushUnique(crumbs, { label: "Rooms", href: "/admin/rooms" });
      pushUnique(crumbs, {
        label:
          tab === "provision"
            ? "Provision"
            : tab === "occupancy"
              ? "Occupancy"
              : "Room types",
      });
      break;
    }
    case "room-types": {
      if (root === "resident") {
        pushUnique(crumbs, {
          label: "Browse Rooms",
          href: "/resident/browse",
        });
        pushUnique(crumbs, {
          label: maybeId && isUuid(maybeId) ? pageTitle : "Room type",
        });
      } else {
        pushUnique(crumbs, {
          label: "Rooms",
          href: "/admin/rooms?tab=types",
        });
        pushUnique(crumbs, {
          label: "Room types",
          href: maybeId ? "/admin/rooms?tab=types" : undefined,
        });
        if (maybeId && isUuid(maybeId)) {
          pushUnique(crumbs, { label: pageTitle });
        }
      }
      break;
    }
    case "provision": {
      pushUnique(crumbs, {
        label: "Rooms",
        href: "/admin/rooms?tab=provision",
      });
      pushUnique(crumbs, { label: "Provision" });
      break;
    }
    case "residences": {
      pushUnique(crumbs, {
        label: "Residences",
        href: maybeId ? "/admin/residences" : undefined,
      });
      if (maybeId && isUuid(maybeId)) {
        pushUnique(crumbs, { label: pageTitle });
      }
      break;
    }
    case "payments":
    case "balances": {
      pushUnique(crumbs, {
        label: "Payments",
        href: `/${root}/payments`,
      });
      break;
    }
    case "inquiries": {
      pushUnique(crumbs, {
        label: "Messages",
        href: maybeId ? `/${root}/inquiries` : undefined,
      });
      if (maybeId && isUuid(maybeId)) {
        pushUnique(crumbs, { label: pageTitle });
      }
      break;
    }
    case "audit": {
      pushUnique(crumbs, { label: "Audit Log" });
      break;
    }
    case "settings": {
      pushUnique(crumbs, { label: "Settings" });
      break;
    }
    case "occupancy": {
      pushUnique(crumbs, {
        label: "Rooms",
        href: "/admin/rooms?tab=occupancy",
      });
      pushUnique(crumbs, { label: "Occupancy" });
      break;
    }
    case "browse": {
      pushUnique(crumbs, { label: "Browse Rooms" });
      break;
    }
    case "agreement": {
      pushUnique(crumbs, { label: "House Rules" });
      break;
    }
    case "tickets": {
      pushUnique(crumbs, { label: "Support Tickets" });
      break;
    }
    case "notifications": {
      pushUnique(crumbs, { label: "Notifications" });
      break;
    }
    case "maintenance": {
      pushUnique(crumbs, { label: "Maintenance" });
      break;
    }
    case "help": {
      pushUnique(crumbs, { label: "Help Center" });
      break;
    }
    case "book": {
      pushUnique(crumbs, {
        label: "Book a Room",
        href: maybeId ? "/resident/book" : undefined,
      });
      if (maybeId && isUuid(maybeId)) {
        const sub = parts[3];
        const stepLabel =
          sub === "review"
            ? "Review booking"
            : sub === "pay"
              ? "Make payment"
              : sub === "confirmed"
                ? "Confirmation"
                : pageTitle;
        pushUnique(crumbs, { label: stepLabel });
      }
      break;
    }
    case "bookings": {
      if (root === "resident") {
        pushUnique(crumbs, {
          label: "My Bookings",
          href: maybeId ? "/resident/bookings" : undefined,
        });
        if (maybeId && isUuid(maybeId)) {
          const sub = parts[3];
          if (sub === "agreement") {
            pushUnique(crumbs, {
              label: pageTitle,
              href: `/resident/bookings/${maybeId}`,
            });
            pushUnique(crumbs, { label: "Tenancy agreement" });
          } else {
            pushUnique(crumbs, { label: pageTitle });
          }
        }
      } else {
        pushUnique(crumbs, {
          label: "Bookings",
          href: maybeId ? `/${root}/bookings` : undefined,
        });
        if (maybeId && isUuid(maybeId)) {
          pushUnique(crumbs, { label: pageTitle });
        }
      }
      break;
    }
    default: {
      if (section) {
        pushUnique(crumbs, { label: pageTitle || section });
      }
      break;
    }
  }

  return finalize(crumbs);
}

function finalize(crumbs: PortalBreadcrumb[]): PortalBreadcrumb[] {
  if (crumbs.length === 0) {
    return crumbs;
  }
  const last = crumbs[crumbs.length - 1];
  if (last?.href) {
    crumbs[crumbs.length - 1] = { label: last.label };
  }
  return crumbs;
}
