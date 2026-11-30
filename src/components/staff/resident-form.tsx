"use client";

import { useActionState } from "react";

import { ActionStatus } from "@/components/admin/action-status";
import { UniversityCampusFields } from "@/components/staff/university-campus-fields";
import {
  createResidentAction,
  updateResidentAction,
  type ResidentActionState,
} from "@/server/actions/residents";
import type { UniversityOption } from "@/server/queries/universities";

const initialState: ResidentActionState = {};

type ResidenceOption = { id: string; name: string };

type ResidentFormProps =
  | {
      mode: "create";
      residences: ResidenceOption[];
      universities: UniversityOption[];
      lockedResidenceId?: string | null;
    }
  | {
      mode: "edit";
      residences: ResidenceOption[];
      universities: UniversityOption[];
      lockedResidenceId?: string | null;
      resident: {
        id: string;
        fullName: string;
        email: string;
        phone: string | null;
        residenceId: string | null;
        universityId?: string | null;
        universityCampusId?: string | null;
        hometown?: string | null;
        nationalId?: string | null;
        studentId?: string | null;
        emergencyContactName?: string | null;
        emergencyContactPhone?: string | null;
      };
    };

export function ResidentForm(props: ResidentFormProps) {
  const action =
    props.mode === "create" ? createResidentAction : updateResidentAction;
  const [state, formAction, pending] = useActionState(action, initialState);

  const defaults =
    props.mode === "edit"
      ? props.resident
      : {
          fullName: "",
          email: "",
          phone: "",
          residenceId:
            props.lockedResidenceId ?? props.residences[0]?.id ?? "",
          universityId: "",
          universityCampusId: "",
          hometown: "",
          nationalId: "",
          studentId: "",
          emergencyContactName: "",
          emergencyContactPhone: "",
        };

  const residenceLocked = Boolean(props.lockedResidenceId);

  return (
    <form action={formAction} className="space-y-4">
      {props.mode === "edit" ? (
        <input type="hidden" name="id" value={props.resident.id} />
      ) : null}

      {residenceLocked ? (
        <input
          type="hidden"
          name="residenceId"
          value={props.lockedResidenceId ?? ""}
        />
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
          <span className="font-medium text-ink">{props.resident.email}</span>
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

      {!residenceLocked ? (
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-ink">Hostel</span>
          <select
            name="residenceId"
            required
            defaultValue={defaults.residenceId ?? ""}
            className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-ink"
          >
            {props.residences.map((residence) => (
              <option key={residence.id} value={residence.id}>
                {residence.name}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <p className="text-sm text-ink/65">Hostel locked to your assignment.</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <UniversityCampusFields
          universities={props.universities}
          defaultUniversityId={defaults.universityId}
          defaultCampusId={defaults.universityCampusId}
        />

        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-ink">Hometown</span>
          <input
            name="hometown"
            defaultValue={defaults.hometown ?? ""}
            className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-ink"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-ink">National ID</span>
          <input
            name="nationalId"
            defaultValue={defaults.nationalId ?? ""}
            className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-ink"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-ink">Student ID</span>
          <input
            name="studentId"
            defaultValue={defaults.studentId ?? ""}
            className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-ink"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-ink">
            Emergency contact name
          </span>
          <input
            name="emergencyContactName"
            defaultValue={defaults.emergencyContactName ?? ""}
            className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-ink"
          />
        </label>
        <label className="block space-y-1.5 sm:col-span-2">
          <span className="text-sm font-medium text-ink">
            Emergency contact phone
          </span>
          <input
            name="emergencyContactPhone"
            defaultValue={defaults.emergencyContactPhone ?? ""}
            className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-ink"
          />
        </label>
      </div>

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
            ? "Create resident"
            : "Save changes"}
      </button>
    </form>
  );
}
