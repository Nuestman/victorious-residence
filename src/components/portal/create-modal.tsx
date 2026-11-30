"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { PortalIcon } from "@/components/portal-icons";
import type { PortalIconName } from "@/components/portal-nav";

import { PortalModal } from "./portal-modal";

type CreateModalProps = {
  label: string;
  title: string;
  description?: string;
  size?: "md" | "lg";
  children: ReactNode;
  /** Icon-only trigger (e.g. edit pencil in a details panel). */
  iconOnly?: boolean;
  icon?: PortalIconName;
};

function ModalSuccessCloser({
  onSuccess,
  children,
}: {
  onSuccess: () => void;
  children: ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return;
    }

    let timer: ReturnType<typeof setTimeout> | undefined;

    function maybeClose() {
      if (!root?.querySelector("[data-action-success]")) {
        return;
      }
      timer = setTimeout(onSuccess, 700);
    }

    maybeClose();
    const observer = new MutationObserver(maybeClose);
    observer.observe(root, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [onSuccess]);

  return <div ref={rootRef}>{children}</div>;
}

export function CreateModal({
  label,
  title,
  description,
  size,
  children,
  iconOnly = false,
  icon,
}: CreateModalProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const triggerIcon = icon ?? (iconOnly ? "edit" : "plus");

  function close() {
    setOpen(false);
    router.refresh();
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={label}
        title={iconOnly ? label : undefined}
        className={
          iconOnly
            ? "inline-flex items-center justify-center rounded-md border border-ink/15 bg-white p-2 text-ink hover:bg-cream"
            : "inline-flex items-center gap-2 rounded-md bg-forest px-4 py-2.5 text-sm font-medium text-cream"
        }
      >
        <PortalIcon name={triggerIcon} className="h-4 w-4" />
        {iconOnly ? null : label}
      </button>
      <PortalModal
        open={open}
        onClose={close}
        title={title}
        description={description}
        size={size}
      >
        <ModalSuccessCloser onSuccess={close}>{children}</ModalSuccessCloser>
      </PortalModal>
    </>
  );
}
