"use client";

import {
  useActionState,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";

import { ActionStatus } from "@/components/admin/action-status";
import { PortalModal } from "@/components/portal";
import { PortalIcon } from "@/components/portal-icons";
import {
  approveBookingAction,
  rejectBookingAction,
  type BookingActionState,
} from "@/server/actions/bookings";

const initialState: BookingActionState = {};

type ReviewActionsFormProps = {
  bookingId: string;
  hasProof: boolean;
};

type DecisionModal = "approve" | "reject" | null;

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

export function ReviewActionsForm({
  bookingId,
  hasProof,
}: ReviewActionsFormProps) {
  const router = useRouter();
  const [modal, setModal] = useState<DecisionModal>(null);
  const [approveState, approveAction, approvePending] = useActionState(
    approveBookingAction,
    initialState,
  );
  const [rejectState, rejectAction, rejectPending] = useActionState(
    rejectBookingAction,
    initialState,
  );

  const pending = approvePending || rejectPending;

  const closeModal = useCallback(() => {
    setModal(null);
    router.refresh();
  }, [router]);

  return (
    <div className="space-y-3">
      {!hasProof ? (
        <p className="text-sm text-amber-800">
          Waiting for a non-refundable deposit of at least GHS 1,000 with
          reference and receipt.
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={pending || !hasProof}
          onClick={() => setModal("approve")}
          className="inline-flex items-center gap-2 rounded-md bg-forest px-4 py-2.5 text-sm font-medium text-cream disabled:opacity-60"
        >
          <PortalIcon name="check" className="h-4 w-4" />
          Approve & assign bed
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => setModal("reject")}
          className="inline-flex items-center gap-2 rounded-md border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-800 disabled:opacity-60"
        >
          <PortalIcon name="reject" className="h-4 w-4" />
          Reject & release bed
        </button>
      </div>

      <PortalModal
        open={modal === "approve"}
        onClose={closeModal}
        title="Approve booking"
        description="Assign the bed and confirm this deposit."
      >
        <ModalSuccessCloser onSuccess={closeModal}>
          <form action={approveAction} className="space-y-4">
            <input type="hidden" name="bookingId" value={bookingId} />
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-ink">
                Approval note (optional)
              </span>
              <textarea
                name="reviewNote"
                rows={3}
                maxLength={500}
                disabled={approvePending}
                className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-ink disabled:bg-cream"
                placeholder="Optional note for the resident"
              />
            </label>
            <ActionStatus
              error={approveState.error}
              success={approveState.success}
            />
            <button
              type="submit"
              disabled={approvePending}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-forest px-4 py-2.5 text-sm font-medium text-cream disabled:opacity-60"
            >
              <PortalIcon name="check" className="h-4 w-4" />
              {approvePending ? "Approving…" : "Confirm approval"}
            </button>
          </form>
        </ModalSuccessCloser>
      </PortalModal>

      <PortalModal
        open={modal === "reject"}
        onClose={closeModal}
        title="Reject booking"
        description="This releases the bed. Tell the resident why."
      >
        <ModalSuccessCloser onSuccess={closeModal}>
          <form action={rejectAction} className="space-y-4">
            <input type="hidden" name="bookingId" value={bookingId} />
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-ink">
                Rejection reason (required)
              </span>
              <textarea
                name="reviewNote"
                rows={3}
                required
                minLength={3}
                maxLength={500}
                disabled={rejectPending}
                className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-ink disabled:bg-cream"
                placeholder="e.g. Receipt unclear / wrong amount / reference mismatch"
              />
            </label>
            <ActionStatus
              error={rejectState.error}
              success={rejectState.success}
            />
            <button
              type="submit"
              disabled={rejectPending}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-800 disabled:opacity-60"
            >
              <PortalIcon name="reject" className="h-4 w-4" />
              {rejectPending ? "Rejecting…" : "Confirm rejection"}
            </button>
          </form>
        </ModalSuccessCloser>
      </PortalModal>
    </div>
  );
}
