"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";

import {
  HostelBadge,
  ResidenceSwitcher,
} from "@/components/admin/residence-switcher";
import { PortalBreadcrumbs } from "@/components/portal/portal-breadcrumbs";
import {
  pageIconForPath,
  PortalIcon,
} from "@/components/portal-icons";
import {
  isPortalLinkActive,
  portalHelpLink,
  portalNotificationsLink,
  portalSettingsLink,
  type PortalLink,
} from "@/components/portal-nav";
import { BrandLogo } from "@/components/site/brand-logo";
import { ease } from "@/components/site/motion";
import { UserAvatar } from "@/components/site/user-avatar";
import { UserMenu } from "@/components/site/user-menu";
import { buildPortalBreadcrumbs } from "@/lib/portal-breadcrumbs";
import { formatAppVersion } from "@/lib/version";
import type { UserRole } from "@/server/db/schema";

type HostelControl =
  | {
      mode: "switch";
      residences: { id: string; name: string }[];
      selectedId: string | null;
    }
  | { mode: "badge"; name: string };

type AppChromeProps = {
  title: string;
  description: string;
  userName: string;
  userEmail: string;
  userImageUrl?: string | null;
  role: UserRole;
  links: PortalLink[];
  hostel?: HostelControl | null;
  children?: React.ReactNode;
};

function NavLinkRow({
  link,
  pathname,
  onNavigate,
}: {
  link: PortalLink;
  pathname: string;
  onNavigate?: () => void;
}) {
  const active = isPortalLinkActive(pathname, link.href);
  return (
    <Link
      href={link.href}
      onClick={onNavigate}
      className={
        active
          ? "flex items-center gap-2.5 rounded-md bg-forest px-3 py-2 text-sm font-medium text-cream"
          : "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-ink hover:bg-cream"
      }
    >
      <PortalIcon name={link.icon} className="h-4 w-4 shrink-0 opacity-90" />
      <span className="min-w-0 flex-1 truncate">{link.label}</span>
      {link.comingSoon ? (
        <span
          className={
            active
              ? "rounded px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-cream/80 uppercase"
              : "rounded bg-ink/8 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-ink/50 uppercase"
          }
        >
          Soon
        </span>
      ) : null}
    </Link>
  );
}

function SideNav({
  links,
  pathname,
  onNavigate,
}: {
  links: PortalLink[];
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav className="flex flex-col gap-1 p-3">
      {links.map((link) => (
        <NavLinkRow
          key={link.href}
          link={link}
          pathname={pathname}
          onNavigate={onNavigate}
        />
      ))}
    </nav>
  );
}

function SidebarChromeFooter({
  help,
  settings,
  pathname,
  onNavigate,
  compact = false,
}: {
  help: PortalLink | null;
  settings: PortalLink | null;
  pathname: string;
  onNavigate?: () => void;
  compact?: boolean;
}) {
  return (
    <div className="mt-auto shrink-0">
      {help ? (
        <div className={`border-t border-ink/10 ${compact ? "px-4 py-2" : "px-3 py-2"}`}>
          <NavLinkRow link={help} pathname={pathname} onNavigate={onNavigate} />
        </div>
      ) : null}
      <div
        className={`grid min-h-14 items-stretch border-t border-ink/10 bg-white ${
          settings ? "grid-cols-2" : "grid-cols-1"
        }`}
      >
        <div
          className={`flex items-center gap-2 ${compact ? "px-4 py-3" : "px-3 py-3"}`}
        >
          <BrandLogo size="xs" showName={false} tone="cream" />
          <p className="min-w-0 truncate font-mono text-sm text-ink/70">
            {formatAppVersion()}
          </p>
        </div>
        {settings ? (
          <Link
            href={settings.href}
            onClick={onNavigate}
            className={
              isPortalLinkActive(pathname, settings.href)
                ? "flex items-center justify-center gap-1.5 border-l border-ink/10 bg-forest px-2 py-3 text-xs font-medium text-cream"
                : "flex items-center justify-center gap-1.5 border-l border-ink/10 px-2 py-3 text-xs font-medium text-ink/70 hover:bg-cream hover:text-ink"
            }
          >
            <PortalIcon name="settings" className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{settings.label}</span>
          </Link>
        ) : null}
      </div>
    </div>
  );
}

function RouteBreadcrumbs({
  role,
  pageTitle,
}: {
  role: UserRole;
  pageTitle: string;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const items = useMemo(
    () =>
      buildPortalBreadcrumbs({
        pathname,
        role,
        pageTitle,
        tab: searchParams.get("tab"),
      }),
    [pathname, pageTitle, role, searchParams],
  );

  return <PortalBreadcrumbs items={items} />;
}

export function AppChrome({
  title,
  description,
  userName,
  userEmail,
  userImageUrl,
  role,
  links,
  hostel = null,
  children,
}: AppChromeProps) {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const [headerHeight, setHeaderHeight] = useState(72);
  const titleIcon = pageIconForPath(pathname);
  const helpLink = portalHelpLink(role);
  const settingsLink = portalSettingsLink(role);
  const notificationsLink = portalNotificationsLink(role);
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const header = headerRef.current;
    if (!header) {
      return;
    }

    const syncHeight = () => {
      setHeaderHeight(Math.ceil(header.getBoundingClientRect().height));
    };

    syncHeight();
    const observer = new ResizeObserver(syncHeight);
    observer.observe(header);
    window.addEventListener("resize", syncHeight);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", syncHeight);
    };
  }, []);

  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-cream text-ink">
      <header
        ref={headerRef}
        className="sticky top-0 z-40 border-b border-cream/10 bg-forest text-cream"
      >
        <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-cream/30 text-cream md:hidden"
              aria-expanded={open}
              aria-label={open ? "Close menu" : "Open menu"}
              title={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((value) => !value)}
            >
              <PortalIcon name={open ? "close" : "menu"} className="h-4 w-4" />
            </button>
            <Link href="/" className="flex items-center hover:opacity-90">
              <BrandLogo
                size="sm"
                tone="forest"
                subtitle={`${role} portal`}
              />
            </Link>
          </div>
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            {hostel?.mode === "switch" ? (
              <div className="hidden md:block">
                <ResidenceSwitcher
                  residences={hostel.residences}
                  selectedId={hostel.selectedId}
                  variant="header"
                />
              </div>
            ) : null}
            {hostel?.mode === "badge" ? (
              <div className="hidden md:block">
                <HostelBadge name={hostel.name} />
              </div>
            ) : null}
            <UserMenu
              tone="forest"
              settingsHref={settingsLink?.href}
              notificationsHref={notificationsLink?.href}
              user={{
                name: userName,
                email: userEmail,
                role,
                imageUrl: userImageUrl,
              }}
            />
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        <aside
          className="sticky z-30 hidden w-56 shrink-0 self-start border-r border-ink/10 bg-white md:flex md:flex-col"
          style={{
            top: headerHeight,
            height: `calc(100dvh - ${headerHeight}px)`,
          }}
        >
          <div className="min-h-0 flex-1 overflow-y-auto">
            <SideNav links={links} pathname={pathname} />
          </div>
          <SidebarChromeFooter
            help={helpLink}
            settings={settingsLink}
            pathname={pathname}
          />
        </aside>
        <AnimatePresence>
          {open ? (
            <motion.div
              key="portal-mobile-drawer"
              className="fixed inset-0 z-50 md:hidden"
              initial={false}
            >
              <motion.button
                type="button"
                aria-label="Close menu"
                className="absolute inset-0 bg-ink/40"
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reduce ? undefined : { opacity: 0 }}
                transition={{ duration: 0.22, ease }}
                onClick={() => setOpen(false)}
              />
              <motion.aside
                className="relative flex h-full w-64 flex-col bg-white shadow-xl"
                initial={reduce ? false : { x: "-100%" }}
                animate={{ x: 0 }}
                exit={reduce ? undefined : { x: "-100%" }}
                transition={{ duration: 0.28, ease }}
              >
                <div className="flex items-center justify-between gap-3 border-b border-ink/10 px-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <UserAvatar
                      name={userName}
                      imageUrl={userImageUrl}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{userName}</p>
                      <p className="truncate text-xs text-ink/60">{userEmail}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Close menu"
                    title="Close menu"
                    className="cursor-pointer rounded-md border border-ink/15 p-2 text-ink"
                    onClick={() => setOpen(false)}
                  >
                    <PortalIcon name="close" className="h-4 w-4" />
                  </button>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto">
                  <SideNav
                    links={links}
                    pathname={pathname}
                    onNavigate={() => setOpen(false)}
                  />
                </div>
                {hostel ? (
                  <div className="border-t border-ink/10 px-4 py-3">
                    {hostel.mode === "switch" ? (
                      <ResidenceSwitcher
                        residences={hostel.residences}
                        selectedId={hostel.selectedId}
                        variant="sidebar"
                      />
                    ) : (
                      <HostelBadge name={hostel.name} tone="sidebar" />
                    )}
                  </div>
                ) : null}
                <SidebarChromeFooter
                  help={helpLink}
                  settings={settingsLink}
                  pathname={pathname}
                  onNavigate={() => setOpen(false)}
                  compact
                />
              </motion.aside>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <div className="flex min-w-0 flex-1 flex-col">
          <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6">
            <div className="space-y-2">
              <Suspense fallback={null}>
                <RouteBreadcrumbs role={role} pageTitle={title} />
              </Suspense>
              <h1 className="flex items-center gap-3 font-display text-3xl text-ink">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-forest/10 text-forest">
                  <PortalIcon name={titleIcon} className="h-5 w-5" />
                </span>
                {title}
              </h1>
              <p className="max-w-3xl text-ink/75">{description}</p>
            </div>
            {children}
          </main>

          <footer className="flex min-h-14 w-full items-center justify-end border-t border-ink/10 bg-white px-4 py-4 text-sm text-ink/70 sm:px-6">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-medium text-forest"
            >
              <PortalIcon name="home" className="h-4 w-4" />
              Public site
            </Link>
          </footer>
        </div>
      </div>
    </div>
  );
}
