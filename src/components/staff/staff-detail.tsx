import Link from "next/link";

import { CreateModal, SectionCard, StatusPill } from "@/components/portal";
import { UserAvatar } from "@/components/site/user-avatar";
import { DeletePersonButton } from "@/components/staff/delete-person-button";
import { StaffForm } from "@/components/staff/staff-form";
import type { UserRole } from "@/server/db/schema";

type ResidenceOption = { id: string; name: string };

type StaffDetailProps = {
  listHref: string;
  assignableRoles: readonly UserRole[];
  residences: ResidenceOption[];
  lockedResidenceId?: string | null;
  member: {
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
    avatarUrl?: string | null;
    role: UserRole;
    residenceId: string | null;
    residenceName: string | null;
    createdAt: Date;
  };
};

export function StaffDetail({
  listHref,
  assignableRoles,
  residences,
  lockedResidenceId,
  member,
}: StaffDetailProps) {
  return (
    <div className="space-y-8">
      <Link
        href={listHref}
        className="text-sm font-medium text-forest underline-offset-2 hover:underline"
      >
        Back to staff
      </Link>

      <SectionCard title="Profile">
        <div className="grid items-stretch gap-4 md:grid-cols-3">
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-cream md:col-span-1">
            <UserAvatar
              name={member.fullName}
              imageUrl={member.avatarUrl}
              fill="cover"
            />
          </div>
          <div className="relative flex flex-col justify-center rounded-2xl border border-ink/10 bg-white px-5 py-5 sm:px-6 md:col-span-2">
            <div className="absolute top-4 right-4 flex items-center gap-2">
              <CreateModal
                iconOnly
                icon="edit"
                label="Edit account"
                title="Edit account"
                description="Update role, campus, contact details, or password."
                size="lg"
              >
                <StaffForm
                  mode="edit"
                  assignableRoles={assignableRoles}
                  residences={residences}
                  lockedResidenceId={lockedResidenceId}
                  member={member}
                />
              </CreateModal>
              <DeletePersonButton
                kind="staff"
                id={member.id}
                name={member.fullName}
              />
            </div>
            <div className="space-y-2 border-b border-ink/10 pr-20 pb-5">
              <p className="font-display text-4xl leading-tight text-ink sm:text-5xl">
                {member.fullName}
              </p>
              <p className="text-lg text-ink/60 sm:text-xl">
                {member.email}
                {member.phone ? ` · ${member.phone}` : ""}
              </p>
            </div>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div className="space-y-1">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  Role
                </dt>
                <dd>
                  <StatusPill tone="muted">{member.role}</StatusPill>
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  Residence
                </dt>
                <dd className="font-medium text-ink">
                  {member.residenceName ?? "—"}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  Phone
                </dt>
                <dd className="font-medium text-ink">{member.phone ?? "—"}</dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  Registered
                </dt>
                <dd className="font-medium text-ink">
                  {member.createdAt.toLocaleString()}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
