import type { UserRole } from "@/server/db/schema";

export type PortalIconName =
  | "overview"
  | "residences"
  | "roomTypes"
  | "provision"
  | "occupancy"
  | "residents"
  | "staff"
  | "profile"
  | "reviews"
  | "inquiries"
  | "browse"
  | "bookings"
  | "agreement"
  | "payments"
  | "audit"
  | "settings"
  | "notifications"
  | "tickets"
  | "maintenance"
  | "help"
  | "home"
  | "portal"
  | "signOut"
  | "menu"
  | "close"
  | "chevronDown"
  | "chevronRight"
  | "save"
  | "check"
  | "reject"
  | "plus"
  | "edit"
  | "trash"
  | "view"
  | "login";

export type PortalLink = {
  href: string;
  label: string;
  icon: PortalIconName;
  /** Placeholder route — feature not built yet. */
  comingSoon?: boolean;
};

const adminLinks: PortalLink[] = [
  { href: "/admin", label: "Overview", icon: "overview" },
  { href: "/admin/residences", label: "Residences", icon: "residences" },
  { href: "/admin/rooms", label: "Rooms", icon: "roomTypes" },
  { href: "/admin/people", label: "People", icon: "residents" },
  { href: "/admin/bookings", label: "Bookings", icon: "bookings" },
  { href: "/admin/payments", label: "Payments", icon: "payments" },
  { href: "/admin/inquiries", label: "Messages", icon: "inquiries" },
  {
    href: "/admin/maintenance",
    label: "Maintenance",
    icon: "maintenance",
    comingSoon: true,
  },
  {
    href: "/admin/notifications",
    label: "Notifications",
    icon: "notifications",
    comingSoon: true,
  },
  { href: "/admin/audit", label: "Audit Log", icon: "audit" },
];

const managerLinks: PortalLink[] = [
  { href: "/manager", label: "Overview", icon: "overview" },
  { href: "/manager/bookings", label: "Bookings", icon: "bookings" },
  { href: "/manager/payments", label: "Payments", icon: "payments" },
  { href: "/manager/inquiries", label: "Messages", icon: "inquiries" },
  { href: "/manager/people", label: "People", icon: "residents" },
  {
    href: "/manager/maintenance",
    label: "Maintenance",
    icon: "maintenance",
    comingSoon: true,
  },
  {
    href: "/manager/notifications",
    label: "Notifications",
    icon: "notifications",
    comingSoon: true,
  },
];

const residentLinks: PortalLink[] = [
  { href: "/resident", label: "Overview", icon: "overview" },
  { href: "/resident/browse", label: "Browse Rooms", icon: "browse" },
  { href: "/resident/book", label: "Book a Room", icon: "plus" },
  { href: "/resident/bookings", label: "My Bookings", icon: "bookings" },
  {
    href: "/resident/tickets",
    label: "Support Tickets",
    icon: "tickets",
    comingSoon: true,
  },
  {
    href: "/resident/notifications",
    label: "Notifications",
    icon: "notifications",
    comingSoon: true,
  },
  { href: "/resident/agreement", label: "House Rules", icon: "agreement" },
];

const staffLinks: PortalLink[] = [
  { href: "/profile", label: "Profile", icon: "profile" },
];

export function portalLinksForRole(role: UserRole): PortalLink[] {
  switch (role) {
    case "ADMIN":
      return adminLinks;
    case "MANAGER":
      return managerLinks;
    case "RESIDENT":
      return residentLinks;
    case "STAFF":
      return staffLinks;
    default: {
      const _exhaustive: never = role;
      return _exhaustive;
    }
  }
}

/** Help Center — rendered above the sidebar footer, not in the main nav list. */
export function portalHelpLink(role: UserRole): PortalLink | null {
  switch (role) {
    case "ADMIN":
      return {
        href: "/admin/help",
        label: "Help Center",
        icon: "help",
        comingSoon: true,
      };
    case "MANAGER":
      return {
        href: "/manager/help",
        label: "Help Center",
        icon: "help",
        comingSoon: true,
      };
    case "RESIDENT":
      return {
        href: "/resident/help",
        label: "Help Center",
        icon: "help",
        comingSoon: true,
      };
    case "STAFF":
      return null;
    default: {
      const _exhaustive: never = role;
      return _exhaustive;
    }
  }
}

/** Settings — admin only; shown in user badge and sidebar footer. */
export function portalSettingsLink(role: UserRole): PortalLink | null {
  switch (role) {
    case "ADMIN":
      return { href: "/admin/settings", label: "Settings", icon: "settings" };
    case "MANAGER":
    case "RESIDENT":
    case "STAFF":
      return null;
    default: {
      const _exhaustive: never = role;
      return _exhaustive;
    }
  }
}

/** Notifications — user badge + sidebar (coming soon). */
export function portalNotificationsLink(role: UserRole): PortalLink | null {
  switch (role) {
    case "ADMIN":
      return {
        href: "/admin/notifications",
        label: "Notifications",
        icon: "notifications",
        comingSoon: true,
      };
    case "MANAGER":
      return {
        href: "/manager/notifications",
        label: "Notifications",
        icon: "notifications",
        comingSoon: true,
      };
    case "RESIDENT":
      return {
        href: "/resident/notifications",
        label: "Notifications",
        icon: "notifications",
        comingSoon: true,
      };
    case "STAFF":
      return null;
    default: {
      const _exhaustive: never = role;
      return _exhaustive;
    }
  }
}

function matchesBranch(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function isPortalLinkActive(pathname: string, href: string): boolean {
  if (href === "/admin" || href === "/manager" || href === "/resident") {
    return pathname === href;
  }

  if (href === "/admin/people") {
    return (
      matchesBranch(pathname, "/admin/people") ||
      matchesBranch(pathname, "/admin/staff") ||
      matchesBranch(pathname, "/admin/admins") ||
      matchesBranch(pathname, "/admin/residents")
    );
  }

  if (href === "/manager/people") {
    return (
      matchesBranch(pathname, "/manager/people") ||
      matchesBranch(pathname, "/manager/staff") ||
      matchesBranch(pathname, "/manager/residents")
    );
  }

  if (href === "/admin/rooms") {
    return (
      matchesBranch(pathname, "/admin/rooms") ||
      matchesBranch(pathname, "/admin/room-types") ||
      matchesBranch(pathname, "/admin/provision") ||
      matchesBranch(pathname, "/admin/occupancy")
    );
  }

  if (href === "/admin/payments") {
    return (
      matchesBranch(pathname, "/admin/payments") ||
      matchesBranch(pathname, "/admin/balances")
    );
  }

  if (href === "/manager/payments") {
    return (
      matchesBranch(pathname, "/manager/payments") ||
      matchesBranch(pathname, "/manager/balances")
    );
  }

  if (href === "/resident/browse") {
    return (
      matchesBranch(pathname, "/resident/browse") ||
      matchesBranch(pathname, "/resident/room-types")
    );
  }

  return matchesBranch(pathname, href);
}
