"use client";

import { useActionState, useState } from "react";

import { ActionStatus } from "@/components/admin/action-status";
import { PortalModal } from "@/components/portal";
import { PortalIcon } from "@/components/portal-icons";
import {
  deleteRoomAction,
  deleteRoomTypeAction,
  type InventoryActionState,
} from "@/server/actions/inventory";

type DeleteInventoryButtonProps = {
  kind: "roomType" | "room";
  id: string;
  name: string;
};

const initialState: InventoryActionState = {};

export function DeleteInventoryButton({
  kind,
  id,
  name,
}: DeleteInventoryButtonProps) {
  const [open, setOpen] = useState(false);
  const action = kind === "roomType" ? deleteRoomTypeAction : deleteRoomAction;
  const [state, formAction, pending] = useActionState(
    async (prev: InventoryActionState, formData: FormData) => {
      const result = await action(prev, formData);
      if (result.error) {
        setOpen(true);
      }
      return result;
    },
    initialState,
  );

  const title = kind === "roomType" ? "Delete room type" : "Delete room";
  const description =
    kind === "roomType"
      ? `Permanently remove “${name}”? Only empty room types with no provisioned rooms can be deleted.`
      : `Permanently remove room “${name}”? Beds and inventory for this room will be removed. Rooms with booking history must be deactivated instead.`;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Delete ${name}`}
        title={`Delete ${name}`}
        className="inline-flex items-center justify-center rounded-md border border-red-200 bg-red-50 p-2 text-red-800 hover:bg-red-100"
      >
        <PortalIcon name="trash" className="h-4 w-4" />
      </button>
      <PortalModal
        open={open}
        onClose={() => setOpen(false)}
        title={title}
        description={description}
      >
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="id" value={id} />
          <ActionStatus error={state.error} />
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex items-center rounded-md border border-ink/15 bg-white px-4 py-2.5 text-sm font-medium text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={pending}
              className="inline-flex items-center gap-2 rounded-md border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-800 disabled:opacity-60"
            >
              <PortalIcon name="trash" className="h-4 w-4" />
              {pending ? "Deleting…" : "Delete"}
            </button>
          </div>
        </form>
      </PortalModal>
    </>
  );
}
