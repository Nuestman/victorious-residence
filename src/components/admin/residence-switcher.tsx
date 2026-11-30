"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useId, useRef, useState, useTransition } from "react";

import { PortalIcon } from "@/components/portal-icons";
import { ease } from "@/components/site/motion";
import { setAdminWorkingResidenceAction } from "@/server/actions/residences";

type ResidenceOption = {
  id: string;
  name: string;
};

type ResidenceSwitcherProps = {
  residences: ResidenceOption[];
  selectedId: string | null;
  /** Compact control for the portal header or sidebar drawer. */
  variant?: "header" | "sidebar" | "panel";
};

function switchHostel(residenceId: string) {
  const data = new FormData();
  data.set("residenceId", residenceId);
  return setAdminWorkingResidenceAction(data);
}

function HostelMenu({
  residences,
  selectedId,
  pending,
  onChoose,
  origin,
  className,
  id,
  label,
}: {
  residences: ResidenceOption[];
  selectedId: string | null;
  pending: boolean;
  onChoose: (id: string) => void;
  origin: "top" | "bottom";
  className: string;
  id: string;
  label?: boolean;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      id={id}
      role="listbox"
      aria-label="Working hostel"
      initial={
        reduce
          ? false
          : {
              opacity: 0,
              y: origin === "top" ? -6 : 6,
              scale: 0.96,
            }
      }
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={
        reduce
          ? undefined
          : {
              opacity: 0,
              y: origin === "top" ? -6 : 6,
              scale: 0.96,
            }
      }
      transition={{ duration: 0.2, ease }}
      className={className}
    >
      {label ? (
        <div className="border-b border-ink/10 px-3 py-2.5">
          <p className="text-xs font-medium tracking-wide text-ink/50 uppercase">
            Working hostel
          </p>
        </div>
      ) : null}
      <div className="py-1">
        {residences.map((residence) => {
          const active = residence.id === selectedId;
          return (
            <button
              key={residence.id}
              type="button"
              role="option"
              aria-selected={active}
              disabled={pending}
              onClick={() => onChoose(residence.id)}
              className={`flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left text-sm transition hover:bg-cream disabled:cursor-not-allowed ${
                active ? "font-medium text-forest" : "text-ink"
              }`}
            >
              <span className="truncate">{residence.name}</span>
              {active ? (
                <PortalIcon
                  name="check"
                  className="h-4 w-4 shrink-0 text-forest"
                />
              ) : null}
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}

export function ResidenceSwitcher({
  residences,
  selectedId,
  variant = "header",
}: ResidenceSwitcherProps) {
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const selected =
    residences.find((row) => row.id === selectedId) ?? residences[0] ?? null;

  useEffect(() => {
    if (!open) {
      return;
    }
    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (residences.length === 0) {
    if (variant === "header") {
      return <p className="text-xs text-cream/70">No hostel</p>;
    }
    if (variant === "sidebar") {
      return <p className="px-1 text-xs text-ink/55">No active hostel</p>;
    }
    return (
      <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
        No active residences. Create one under Residences before managing
        inventory.
      </p>
    );
  }

  function choose(residenceId: string) {
    setOpen(false);
    if (residenceId === selected?.id) {
      return;
    }
    startTransition(() => {
      void switchHostel(residenceId);
    });
  }

  if (variant === "header") {
    const single = residences.length === 1;
    return (
      <div ref={rootRef} className="relative">
        <button
          type="button"
          disabled={pending || single}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((value) => !value)}
          className="flex h-11 max-w-[12rem] cursor-pointer items-center gap-2 rounded-full border border-cream/30 bg-cream/10 px-4 text-sm font-medium text-cream transition hover:bg-cream/20 disabled:cursor-not-allowed disabled:opacity-70 sm:max-w-[16rem]"
        >
          <span className="min-w-0 flex-1 truncate text-left">
            {selected?.name ?? "Hostel"}
          </span>
          {!single ? (
            <motion.span
              animate={{ rotate: open ? 180 : 0 }}
              transition={{ duration: 0.2, ease }}
              className="inline-flex"
            >
              <PortalIcon
                name="chevronDown"
                className="h-4 w-4 shrink-0 text-cream/80"
              />
            </motion.span>
          ) : null}
        </button>
        <AnimatePresence>
          {open && !single ? (
            <HostelMenu
              id={menuId}
              residences={residences}
              selectedId={selected?.id ?? null}
              pending={pending}
              onChoose={choose}
              origin="top"
              label
              className="absolute right-0 z-50 mt-2 w-64 origin-top-right overflow-hidden rounded-lg border border-ink/10 bg-white text-ink shadow-lg"
            />
          ) : null}
        </AnimatePresence>
      </div>
    );
  }

  if (variant === "sidebar") {
    return (
      <div ref={rootRef} className="relative space-y-1.5">
        <p className="text-xs font-medium uppercase tracking-wide text-ink/50">
          Working hostel
        </p>
        <button
          type="button"
          disabled={pending || residences.length === 1}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((value) => !value)}
          className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-md border border-ink/15 bg-white px-2.5 py-2 text-left text-sm text-ink transition hover:border-forest/30 hover:bg-cream/50 disabled:cursor-not-allowed disabled:opacity-70"
        >
          <span className="min-w-0 truncate">{selected?.name ?? "Hostel"}</span>
          {residences.length > 1 ? (
            <motion.span
              animate={{ rotate: open ? 180 : 0 }}
              transition={{ duration: 0.2, ease }}
              className="inline-flex"
            >
              <PortalIcon
                name="chevronDown"
                className="h-4 w-4 shrink-0 text-ink/50"
              />
            </motion.span>
          ) : null}
        </button>
        <AnimatePresence>
          {open && residences.length > 1 ? (
            <HostelMenu
              id={menuId}
              residences={residences}
              selectedId={selected?.id ?? null}
              pending={pending}
              onChoose={choose}
              origin="bottom"
              className="absolute inset-x-0 bottom-full z-50 mb-2 origin-bottom overflow-hidden rounded-lg border border-ink/10 bg-white text-ink shadow-lg"
            />
          ) : null}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-end gap-3 rounded-md border border-stone-200 bg-stone-50 px-3 py-3">
      <label className="block min-w-[14rem] flex-1 space-y-1">
        <span className="text-xs font-medium uppercase tracking-wide text-stone-500">
          Working hostel
        </span>
        <select
          name="residenceId"
          value={selected?.id ?? ""}
          disabled={pending}
          onChange={(event) => choose(event.target.value)}
          className="w-full cursor-pointer rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
        >
          {residences.map((residence) => (
            <option key={residence.id} value={residence.id}>
              {residence.name}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

export function HostelBadge({
  name,
  tone = "header",
}: {
  name: string;
  tone?: "header" | "sidebar";
}) {
  if (tone === "sidebar") {
    return (
      <div className="space-y-1.5">
        <p className="text-xs font-medium uppercase tracking-wide text-ink/50">
          Hostel
        </p>
        <p
          className="truncate rounded-md border border-ink/10 bg-cream/60 px-2.5 py-2 text-sm text-ink"
          title={name}
        >
          {name}
        </p>
      </div>
    );
  }

  return (
    <p
      className="flex h-11 max-w-[14rem] cursor-default items-center truncate rounded-full border border-cream/30 bg-cream/10 px-4 text-sm font-medium text-cream"
      title={name}
    >
      {name}
    </p>
  );
}

/** @deprecated Use {@link HostelBadge} */
export const CampusBadge = HostelBadge;