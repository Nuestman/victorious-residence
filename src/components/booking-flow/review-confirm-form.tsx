"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import { ActionStatus } from "@/components/admin/action-status";
import { PortalIcon } from "@/components/portal-icons";
import { confirmBookingReviewAction } from "@/server/actions/booking-flow";
import type { BookingActionState } from "@/server/actions/bookings";

const initialState: BookingActionState = {};

export function ReviewConfirmForm({
  bookingId,
  alreadyAccepted,
}: {
  bookingId: string;
  alreadyAccepted: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    confirmBookingReviewAction,
    initialState,
  );
  const [checked, setChecked] = useState(alreadyAccepted);

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="bookingId" value={bookingId} />
      <label className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-ink/75">
        <input
          type="checkbox"
          name="accepted"
          checked={checked}
          onChange={(event) => setChecked(event.target.checked)}
          className="mt-1 h-4 w-4 rounded border-ink/30 accent-forest"
        />
        <span>
          I accept the{" "}
          <Link
            href="/resident/agreement"
            target="_blank"
            className="font-medium text-forest underline underline-offset-2"
          >
            tenancy agreement
          </Link>{" "}
          and understand the deposit is non-refundable once accepted.
        </span>
      </label>
      <ActionStatus error={state.error} />
      <button
        type="submit"
        disabled={!checked || pending}
        className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-forest px-4 py-3 text-sm font-medium text-cream disabled:opacity-50"
      >
        {pending ? "Saving…" : "Continue to payment"}
        <PortalIcon name="chevronRight" className="h-4 w-4" />
      </button>
    </form>
  );
}
