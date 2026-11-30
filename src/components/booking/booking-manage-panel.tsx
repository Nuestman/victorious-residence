"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";

import { CancelBookingForm } from "@/components/booking/cancel-booking-form";
import {
  UpgradeBookingForm,
  type UpgradeBedOption,
} from "@/components/booking/upgrade-booking-form";
import { PortalModal } from "@/components/portal";
import { PortalIcon } from "@/components/portal-icons";

type BookingManagePanelProps = {
  bookingId: string;
  mode: "resident" | "staff";
  paymentStatus: "PENDING" | "SUCCESS" | "FAILED";
  hasDeposit: boolean;
  isOccupied: boolean;
  currentAmount: string;
  amountPaid?: string | null;
  upgradeOptions: UpgradeBedOption[];
  /** When true, omit the panel heading (e.g. already wrapped in SectionCard). */
  hideHeading?: boolean;
};

type ManageModal = "upgrade" | "cancel" | null;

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

function cancelLabel(hasDeposit: boolean, isOccupied: boolean) {
  if (isOccupied) {
    return "Cancel residence";
  }
  if (hasDeposit) {
    return "Cancel reservation";
  }
  return "Withdraw application";
}

export function BookingManagePanel({
  bookingId,
  mode,
  paymentStatus,
  hasDeposit,
  isOccupied,
  currentAmount,
  amountPaid,
  upgradeOptions,
  hideHeading = false,
}: BookingManagePanelProps) {
  const router = useRouter();
  const [modal, setModal] = useState<ManageModal>(null);

  const closeModal = useCallback(() => {
    setModal(null);
    router.refresh();
  }, [router]);

  if (paymentStatus === "FAILED") {
    return null;
  }

  const cancelTitle = cancelLabel(hasDeposit, isOccupied);
  const heading =
    mode === "staff" ? "Manage booking" : "Manage your booking";
  const blurb =
    "Cancel to release the bed, or move to another available room on this hostel.";
  const cancelDescription = hasDeposit
    ? mode === "staff"
      ? "This releases the bed. Accepted deposits are non-refundable unless management settles an exception offline."
      : "This releases the bed. Deposits already paid are non-refundable."
    : mode === "staff"
      ? "This closes the application so the resident can choose another bed later."
      : "This closes your application so you can choose another bed later.";

  return (
    <div className="space-y-3">
      {hideHeading ? (
        <p className="text-sm text-ink/65">{blurb}</p>
      ) : (
        <div>
          <h2 className="font-display text-2xl text-ink">{heading}</h2>
          <p className="mt-1 text-sm text-ink/65">{blurb}</p>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={upgradeOptions.length === 0}
          onClick={() => setModal("upgrade")}
          className="inline-flex items-center gap-2 rounded-md bg-forest px-4 py-2.5 text-sm font-medium text-cream disabled:opacity-60"
        >
          <PortalIcon name="roomTypes" className="h-4 w-4" />
          Change room
        </button>
        <button
          type="button"
          onClick={() => setModal("cancel")}
          className="inline-flex items-center gap-2 rounded-md border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-800"
        >
          <PortalIcon name="reject" className="h-4 w-4" />
          {cancelTitle}
        </button>
      </div>

      {upgradeOptions.length === 0 ? (
        <p className="text-sm text-ink/55">
          No other beds are available on this campus right now.
        </p>
      ) : null}

      <PortalModal
        open={modal === "upgrade"}
        onClose={closeModal}
        title="Change room"
        description="Move this booking to another available bed on the hostel."
        size="lg"
      >
        <ModalSuccessCloser onSuccess={closeModal}>
          <UpgradeBookingForm
            bookingId={bookingId}
            mode={mode}
            currentAmount={currentAmount}
            amountPaid={amountPaid}
            options={upgradeOptions}
            layout="plain"
          />
        </ModalSuccessCloser>
      </PortalModal>

      <PortalModal
        open={modal === "cancel"}
        onClose={closeModal}
        title={cancelTitle}
        description={cancelDescription}
      >
        <ModalSuccessCloser onSuccess={closeModal}>
          <CancelBookingForm
            bookingId={bookingId}
            mode={mode}
            hasDeposit={hasDeposit}
            isOccupied={isOccupied}
            layout="plain"
          />
        </ModalSuccessCloser>
      </PortalModal>
    </div>
  );
}
