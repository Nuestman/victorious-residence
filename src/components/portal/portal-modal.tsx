"use client";

import { useEffect, useId, type ReactNode } from "react";

import { PortalIcon } from "@/components/portal-icons";

type PortalModalProps = {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
  size?: "md" | "lg";
};

export function PortalModal({
  open,
  title,
  description,
  onClose,
  children,
  size = "md",
}: PortalModalProps) {
  const titleId = useId();

  useEffect(() => {
    if (!open) {
      return;
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <button
        type="button"
        aria-label="Close dialog"
        className="absolute inset-0 bg-ink/55"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative z-10 flex max-h-[min(92dvh,52rem)] w-full flex-col overflow-hidden rounded-2xl bg-white shadow-xl ${
          size === "lg" ? "max-w-xl" : "max-w-md"
        }`}
      >
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-ink/10 px-5 py-4">
          <div className="min-w-0 space-y-1">
            <h2 id={titleId} className="font-display text-2xl text-ink">
              {title}
            </h2>
            {description ? (
              <p className="text-sm text-ink/65">{description}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-md border border-ink/15 p-2 text-ink hover:bg-cream"
            aria-label="Close"
            title="Close"
          >
            <PortalIcon name="close" className="h-4 w-4" />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </div>
  );
}
