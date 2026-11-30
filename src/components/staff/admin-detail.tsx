import { CreateModal, SectionCard, StatusPill } from "@/components/portal";
import { UserAvatar } from "@/components/site/user-avatar";
import { AdminForm } from "@/components/staff/admin-form";
import { DeletePersonButton } from "@/components/staff/delete-person-button";
import { formatDateTime } from "@/lib/dates";
import type { DatePrefs } from "@/lib/settings";

type AdminDetailProps = {
  member: {
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
    avatarUrl?: string | null;
    createdAt: Date;
  };
  datePrefs: DatePrefs;
  /** Hide delete when viewing your own account. */
  canDelete: boolean;
};

export function AdminDetail({
  member,
  datePrefs,
  canDelete,
}: AdminDetailProps) {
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
                label="Edit admin"
                title="Edit admin"
                description="Update contact details or password."
                size="lg"
              >
                <AdminForm mode="edit" member={member} />
              </CreateModal>
              {canDelete ? (
                <DeletePersonButton
                  kind="admin"
                  id={member.id}
                  name={member.fullName}
                />
              ) : null}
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
                  <StatusPill tone="info">ADMIN</StatusPill>
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  Scope
                </dt>
                <dd className="font-medium text-ink">
                  All hostels (working-hostel switcher)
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
