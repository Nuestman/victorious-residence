import { CreateModal, SectionCard, StatusPill } from "@/components/portal";
import { UserAvatar } from "@/components/site/user-avatar";
import { DeletePersonButton } from "@/components/staff/delete-person-button";
import { StaffForm } from "@/components/staff/staff-form";
import { formatDateTime } from "@/lib/dates";
import type { DatePrefs } from "@/lib/settings";
import type { UserRole } from "@/server/db/schema";

type ResidenceOption = { id: string; name: string };

type StaffDetailProps = {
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
  datePrefs: DatePrefs;
};

export function StaffDetail({
  assignableRoles,
  residences,
  lockedResidenceId,
  member,
  datePrefs,
}: StaffDetailProps) {
  return (
    <div className="space-y-8">
      <SectionCard>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
          <div className="relative mx-auto aspect-square w-full max-w-md shrink-0 overflow-hidden rounded-2xl bg-cream sm:mx-0 lg:w-80 lg:max-w-none xl:w-96">
            <UserAvatar
              name={member.fullName}
              imageUrl={member.avatarUrl}
              fill="cover"
            />
          </div>
          <div className="relative min-w-0 flex-1 rounded-2xl border border-ink/10 bg-white px-5 py-5 sm:px-6">
            <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
              <CreateModal
                iconOnly
                icon="edit"
                label="Edit account"
                title="Edit account"
                description="Update role, hostel, contact details, or password."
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
              <h2 className="font-display text-3xl leading-tight break-words text-ink sm:text-4xl lg:text-5xl">
                {member.fullName}
              </h2>
              <p className="text-base break-words text-ink/60 sm:text-lg lg:text-xl">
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
                  {formatDateTime(member.createdAt, datePrefs)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
