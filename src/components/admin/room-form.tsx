"use client";

import { useActionState } from "react";

import { ActionStatus } from "@/components/admin/action-status";
import { PortalIcon } from "@/components/portal-icons";
import {
  updateRoomAction,
  type InventoryActionState,
} from "@/server/actions/inventory";

const initialState: InventoryActionState = {};

type RoomFormProps = {
  room: {
    id: string;
    label: string;
    floor: number | null;
    isActive: boolean;
  };
};

export function RoomForm({ room }: RoomFormProps) {
  const [state, formAction, pending] = useActionState(
    updateRoomAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="id" value={room.id} />

      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-ink">Label</span>
        <input
          name="label"
          required
          defaultValue={room.label}
          placeholder="A101"
          className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-ink"
        />
      </label>

      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-ink">Floor</span>
        <input
          name="floor"
          type="number"
          min={0}
          max={100}
          defaultValue={room.floor ?? ""}
          placeholder="Optional"
          className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-ink"
        />
      </label>

      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-ink">Status</span>
        <select
          name="isActive"
          defaultValue={room.isActive ? "true" : "false"}
          className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-ink"
        >
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
        <p className="text-xs text-ink/55">
          Inactive rooms stay in the matrix but are hidden from new holds.
        </p>
      </label>

      <ActionStatus error={state.error} success={state.success} />

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-md bg-forest px-4 py-2.5 text-sm font-medium text-cream disabled:opacity-60"
      >
        <PortalIcon name="save" className="h-4 w-4" />
        {pending ? "Saving…" : "Save room"}
      </button>
    </form>
  );
}
