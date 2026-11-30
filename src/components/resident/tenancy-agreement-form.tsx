"use client";

import { useActionState, useState } from "react";

import { ActionStatus } from "@/components/admin/action-status";
import {
  acceptTenancyAgreementAction,
  type BookingActionState,
} from "@/server/actions/bookings";

const initialState: BookingActionState = {};

type TenancyAgreementFormProps = {
  bookingId: string;
};

export function TenancyAgreementForm({ bookingId }: TenancyAgreementFormProps) {
  const [state, formAction, pending] = useActionState(
    acceptTenancyAgreementAction,
    initialState,
  );
  const [checked, setChecked] = useState(false);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="bookingId" value={bookingId} />

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-ink/10 bg-white px-4 py-3">
        <input
          type="checkbox"
          name="accepted"
          checked={checked}
          onChange={(event) => setChecked(event.target.checked)}
          className="mt-1 h-4 w-4 rounded border-ink/30 text-forest focus:ring-forest"
        />
        <span className="text-sm leading-6 text-ink/80">
          I have read and agree to the Victorious Residence tenancy agreement
          (version shown above). I understand the deposit is non-refundable once
          accepted and that bed allocation requires staff approval after payment
          proof.
        </span>
      </label>

      <ActionStatus error={state.error} success={state.success} />

      <button
        type="submit"
        disabled={pending || !checked}
        className="inline-flex w-full items-center justify-center rounded-md bg-forest px-4 py-3 text-sm font-medium text-cream disabled:opacity-60 sm:w-auto"
      >
        {pending ? "Saving…" : "Accept & continue to payment"}
      </button>
    </form>
  );
}
