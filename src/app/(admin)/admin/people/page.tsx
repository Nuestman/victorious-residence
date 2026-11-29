import Link from "next/link";

import {
  CreateModal,
  PortalTable,
  SectionCard,
  SegmentedTabs,
  StatusPill,
} from "@/components/portal";
import { PortalShell } from "@/components/portal-shell";
import { UserAvatar } from "@/components/site/user-avatar";
import { ResidentForm } from "@/components/staff/resident-form";
import { StaffForm } from "@/components/staff/staff-form";
import { listActiveResidences } from "@/server/admin-residence";
import { requireAdmin } from "@/server/auth/guards";
import { rolesAssignableBy } from "@/server/auth/roles";
import { listResidents } from "@/server/queries/residents";
import { listStaffDirectory } from "@/server/queries/staff";

export const instant = false;

type PeoplePageProps = {
  searchParams: Promise<{ tab?: string }>;
};

export default async function AdminPeoplePage({ searchParams }: PeoplePageProps) {
  const session = await requireAdmin("/admin/people");
  const params = await searchParams;
  const tab = params.tab === "staff" ? "staff" : "residents";

  const [residences, residents, staff] = await Promise.all([
    listActiveResidences(),
    listResidents(),
    listStaffDirectory({ includeManagers: true }),
  ]);
  const assignableRoles = rolesAssignableBy(session.user.role);

  return (
    <PortalShell
      title="People"
      description="Residents and campus staff in one place."
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      <SegmentedTabs
        tabs={[
          {
            href: "/admin/people?tab=residents",
            label: `Residents (${residents.length})`,
            active: tab === "residents",
          },
          {
            href: "/admin/people?tab=staff",
            label: `Staff (${staff.length})`,
            active: tab === "staff",
          },
        ]}
      />

      {tab === "residents" ? (
        <SectionCard
          title="Residents"
          description="Registered applicants and their booking activity."
          actions={
            residences.length === 0 ? null : (
              <CreateModal
                label="Add resident"
                title="Add resident"
                description="Create a resident account for a campus."
                size="lg"
              >
                <ResidentForm mode="create" residences={residences} />
              </CreateModal>
            )
          }
        >
          {residences.length === 0 ? (
            <p className="rounded-xl border border-dashed border-ink/15 bg-white px-5 py-8 text-sm text-ink/60">
              Create an active residence before adding residents.
            </p>
          ) : (
          <PortalTable
            rows={residents}
            rowKey={(row) => row.id}
            empty="No residents registered yet. New applicants appear here after they create an account."
            columns={[
              {
                key: "person",
                header: "Resident",
                cell: (row) => (
                  <div className="flex min-w-0 items-center gap-3">
                    <UserAvatar
                      name={row.fullName}
                      imageUrl={row.avatarUrl}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="font-medium text-ink">{row.fullName}</p>
                      <p className="truncate text-xs text-ink/55">
                        {row.email}
                        {row.phone ? ` · ${row.phone}` : ""}
                      </p>
                    </div>
                  </div>
                ),
              },
              {
                key: "allocation",
                header: "Allocation",
                cell: (row) =>
                  row.occupiedBed ? (
                    <StatusPill tone="ok">{row.occupiedBed}</StatusPill>
                  ) : (
                    <StatusPill tone="muted">None</StatusPill>
                  ),
              },
              {
                key: "bookings",
                header: "Bookings",
                cell: (row) => (
                  <span className="text-ink/80">
                    {row.bookingCount}
                    {row.pendingCount > 0 ? (
                      <span className="text-amber-800">
                        {" "}
                        · {row.pendingCount} pending
                      </span>
                    ) : null}
                  </span>
                ),
              },
              {
                key: "actions",
                header: "",
                className: "text-right",
                cell: (row) => (
                  <Link
                    href={`/admin/residents/${row.id}`}
                    className="text-sm font-medium text-forest underline-offset-2 hover:underline"
                  >
                    View
                  </Link>
                ),
              },
            ]}
          />
          )}
        </SectionCard>
      ) : (
        <SectionCard
          title="Staff directory"
          description="Managers and staff across campuses."
          actions={
            residences.length === 0 ? null : (
              <CreateModal
                label="Add staff"
                title="Add staff"
                description="Create a manager or staff account for a campus."
                size="lg"
              >
                <StaffForm
                  mode="create"
                  assignableRoles={assignableRoles}
                  residences={residences}
                />
              </CreateModal>
            )
          }
        >
          {residences.length === 0 ? (
            <p className="rounded-xl border border-dashed border-ink/15 bg-white px-5 py-8 text-sm text-ink/60">
              Create an active residence before adding staff.
            </p>
          ) : (
            <PortalTable
              rows={staff}
              rowKey={(row) => row.id}
              empty="No staff accounts yet."
              columns={[
                {
                  key: "person",
                  header: "Name",
                  cell: (row) => (
                    <div className="flex min-w-0 items-center gap-3">
                      <UserAvatar
                        name={row.fullName}
                        imageUrl={row.avatarUrl}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="font-medium text-ink">{row.fullName}</p>
                        <p className="truncate text-xs text-ink/55">
                          {row.email}
                          {row.phone ? ` · ${row.phone}` : ""}
                        </p>
                      </div>
                    </div>
                  ),
                },
                {
                  key: "role",
                  header: "Role",
                  cell: (row) => (
                    <StatusPill tone={row.role === "MANAGER" ? "info" : "muted"}>
                      {row.role}
                    </StatusPill>
                  ),
                },
                {
                  key: "campus",
                  header: "Campus",
                  cell: (row) => (
                    <span className="text-ink/80">
                      {row.residenceName ?? "—"}
                    </span>
                  ),
                },
                {
                  key: "actions",
                  header: "",
                  className: "text-right",
                  cell: (row) => (
                    <Link
                      href={`/admin/staff/${row.id}`}
                      className="text-sm font-medium text-forest underline-offset-2 hover:underline"
                    >
                      View
                    </Link>
                  ),
                },
              ]}
            />
          )}
        </SectionCard>
      )}
    </PortalShell>
  );
}
