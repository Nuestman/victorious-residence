"use client";

import { useActionState } from "react";

import { ActionStatus } from "@/components/admin/action-status";
import {
  createAdminAction,
  updateAdminAction,
  type AdminActionState,
} from "@/server/actions/admins";

const initialState: AdminActionState = {};

type AdminFormProps =
  | {
      mode: "create";
    }
  | {
      mode: "edit";
      member: {
        id: string;
        fullName: string;
        email: string;
        phone: string | null;
      };
    };

export function AdminForm(props: AdminFormProps) {
  const action =
    props.mode === "create" ? createAdminAction : updateAdminAction;
  const [state, formAction, pending] = useActionState(action, initialState);

  const defaults =
    props.mode === "edit"
      ? props.member
      : {
          fullName: "",
          email: "",
          phone: "",
        };

  return (
    <form action={formAction} className="space-y-4">
      {props.mode === "edit" ? (
        <input type="hidden" name="id" value={props.member.id} />
      ) : null}

      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-ink">Full name</span>
        <input
          name="fullName"
          required
          defaultValue={defaults.fullName}
          className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-ink"
        />
      </label>

      {props.mode === "create" ? (
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-ink">Email</span>
          <input
            name="email"
            type="email"
            required
            defaultValue={defaults.email}
            className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-ink"
          />
        </label>
      ) : (
        <p className="text-sm text-ink/65">
          Email:{" "}
          <span className="font-medium text-ink">{props.member.email}</span>
        </p>
      )}

      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-ink">Phone</span>
        <input
          name="phone"
          defaultValue={defaults.phone ?? ""}
          className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-ink"
        />
      </label>

      <p className="rounded-md border border-ink/10 bg-cream/50 px-3 py-2 text-xs text-ink/65">
        Org admin — full access across all hostels via the working-hostel
        switcher. Not tied to a single residence.
      </p>

      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-ink">
          {props.mode === "create" ? "Password" : "New password (optional)"}
        </span>
        <input
          name="password"
          type="password"
          required={props.mode === "create"}
          minLength={8}
          autoComplete="new-password"
          className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-ink"
        />
      </label>

      <ActionStatus error={state.error} success={state.success} />

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-forest px-4 py-2.5 text-sm font-medium text-cream disabled:opacity-60"
      >
        {pending
          ? "Saving…"
          : props.mode === "create"
            ? "Create admin"
            : "Save changes"}
      </button>
    </form>
  );
}
