"use client";

import { useActionState, useState } from "react";

import { ActionStatus } from "@/components/admin/action-status";
import { PortalModal } from "@/components/portal";
import { PortalIcon } from "@/components/portal-icons";
import {
  deleteAdminAction,
  type AdminActionState,
} from "@/server/actions/admins";
import {
  deleteResidentAction,
  type ResidentActionState,
} from "@/server/actions/residents";
import {
  deleteStaffAction,
  type StaffActionState,
} from "@/server/actions/staff";

type DeletePersonButtonProps = {
  kind: "resident" | "staff" | "admin";
  id: string;
  name: string;
};

const initialState: StaffActionState & ResidentActionState & AdminActionState =
  {};

function deleteActionForKind(kind: DeletePersonButtonProps["kind"]) {
  switch (kind) {
    case "resident":
      return deleteResidentAction;
    case "staff":
      return deleteStaffAction;
    case "admin":
      return deleteAdminAction;
    default: {
      const _exhaustive: never = kind;
      return _exhaustive;
    }
  }
}

function deleteTitle(kind: DeletePersonButtonProps["kind"]) {
  switch (kind) {
    case "resident":
      return "Delete resident";
    case "staff":
      return "Delete staff";
    case "admin":
      return "Delete admin";
    default: {
      const _exhaustive: never = kind;
      return _exhaustive;
    }
  }
}

export function DeletePersonButton({
  kind,
  id,
  name,
}: DeletePersonButtonProps) {
  const [open, setOpen] = useState(false);
  const action = deleteActionForKind(kind);
  const [state, formAction, pending] = useActionState(
    async (
      prev: StaffActionState & ResidentActionState & AdminActionState,
      formData: FormData,
    ) => {
      const result = await action(prev, formData);
      if (result.error) {
        setOpen(true);
      }
      return result;
    },
    initialState,
  );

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
        title={deleteTitle(kind)}
        description={`Permanently remove ${name}? This cannot be undone.`}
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
