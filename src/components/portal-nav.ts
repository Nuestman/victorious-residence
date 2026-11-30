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
};

const adminLinks: PortalLink[] = [
  { href: "/admin", label: "Overview", icon: "overview" },
  { href: "/admin/residences", label: "Residences", icon: "residences" },
  { href: "/admin/rooms", label: "Rooms", icon: "roomTypes" },
  { href: "/admin/people", label: "People", icon: "residents" },
  { href: "/admin/reviews", label: "Review queue", icon: "reviews" },
  { href: "/admin/payments", label: "Payments", icon: "payments" },
  { href: "/admin/inquiries", label: "Messages", icon: "inquiries" },
  { href: "/admin/audit", label: "Audit log", icon: "audit" },
  { href: "/profile", label: "Profile", icon: "profile" },
];

const managerLinks: PortalLink[] = [
  { href: "/manager", label: "Overview", icon: "overview" },
  { href: "/manager/reviews", label: "Review queue", icon: "reviews" },
  { href: "/manager/payments", label: "Payments", icon: "payments" },
  { href: "/manager/inquiries", label: "Messages", icon: "inquiries" },
  { href: "/manager/people", label: "People", icon: "residents" },
  { href: "/profile", label: "Profile", icon: "profile" },
];

const residentLinks: PortalLink[] = [
  { href: "/resident", label: "Overview", icon: "overview" },
  { href: "/resident/browse", label: "Browse rooms", icon: "browse" },
  { href: "/resident/bookings", label: "My bookings", icon: "bookings" },
  { href: "/resident/agreement", label: "House rules", icon: "agreement" },
  { href: "/profile", label: "Profile", icon: "profile" },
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
