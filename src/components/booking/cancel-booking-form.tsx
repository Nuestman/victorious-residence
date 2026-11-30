"use client";

import { useActionState } from "react";

import { ActionStatus } from "@/components/admin/action-status";
import { PortalIcon } from "@/components/portal-icons";
import {
  cancelBookingAction,
  type BookingActionState,
} from "@/server/actions/bookings";

const initialState: BookingActionState = {};

type CancelBookingFormProps = {
  bookingId: string;
  mode: "resident" | "staff";
  hasDeposit: boolean;
  isOccupied: boolean;
  /** `plain` for modal bodies; `card` for standalone panels. */
  layout?: "card" | "plain";
};

export function CancelBookingForm({
  bookingId,
  mode,
  hasDeposit,
  isOccupied,
  layout = "card",
}: CancelBookingFormProps) {
  const [state, formAction, pending] = useActionState(
    cancelBookingAction,
    initialState,
  );

  const title = isOccupied
    ? "Cancel residence"
    : hasDeposit
      ? "Cancel reservation"
      : "Withdraw application";

  const formClass =
    layout === "plain"
      ? "space-y-4"
      : "space-y-3 rounded-md border border-red-200 bg-red-50/60 p-4";

  return (
    <form action={formAction} className={formClass}>
      <input type="hidden" name="bookingId" value={bookingId} />
      {layout === "card" ? (
        <div className="space-y-1">
          <h3 className="text-sm font-medium text-red-950">{title}</h3>
          <p className="text-sm text-red-900/80">
            {hasDeposit
              ? "This releases the bed. Accepted deposits are non-refundable unless management settles an exception offline."
              : "This closes the application so you can choose another bed later."}
          </p>
        </div>
      ) : null}

      {mode === "staff" ? (
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-ink">
            Staff note (required)
          </span>
          <textarea
            name="reviewNote"
            rows={3}
            required
            minLength={3}
            maxLength={500}
            disabled={pending}
            className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-ink disabled:bg-cream"
            placeholder="Reason for cancellation"
          />
        </label>
      ) : (
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-ink">Note (optional)</span>
          <textarea
            name="reviewNote"
            rows={2}
            maxLength={500}
            disabled={pending}
            className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-ink disabled:bg-cream"
            placeholder="Optional reason"
          />
        </label>
      )}

      <label className="flex items-start gap-2 text-sm text-ink/80">
        <input
          type="checkbox"
          name="confirmCancel"
          value="yes"
          required
          disabled={pending}
          className="mt-1"
        />
        <span>
          I confirm this cancellation
          {hasDeposit ? " and understand deposits are non-refundable" : ""}.
        </span>
      </label>

      <ActionStatus error={state.error} success={state.success} />
      <button
        type="submit"
        disabled={pending}
        className={
          layout === "plain"
            ? "inline-flex w-full items-center justify-center gap-2 rounded-md border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-800 disabled:opacity-60"
            : "inline-flex items-center gap-2 rounded-md border border-red-300 bg-white px-4 py-2.5 text-sm font-medium text-red-800 disabled:opacity-60"
        }
      >
        <PortalIcon name="reject" className="h-4 w-4" />
        {pending ? "Cancelling…" : layout === "plain" ? `Confirm ${title.toLowerCase()}` : title}
      </button>
    </form>
  );
}
