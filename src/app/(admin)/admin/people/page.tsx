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
import { PeopleFilters } from "@/components/staff/people-filters";
import { ResidentForm } from "@/components/staff/resident-form";
import { StaffForm } from "@/components/staff/staff-form";
import { filterResidents, filterStaff } from "@/lib/people-filters";
import { getAdminHostelContext } from "@/server/admin-residence";
import { requireAdmin } from "@/server/auth/guards";
import { rolesAssignableBy } from "@/server/auth/roles";
import { listResidents } from "@/server/queries/residents";
import { listStaffDirectory } from "@/server/queries/staff";
import { listUniversitiesWithCampuses } from "@/server/queries/universities";

export const instant = false;

type PeoplePageProps = {
  searchParams: Promise<{
    tab?: string;
    q?: string;
    allocation?: string;
    bookings?: string;
    role?: string;
  }>;
};

export default async function AdminPeoplePage({ searchParams }: PeoplePageProps) {
  const session = await requireAdmin("/admin/people");
  const params = await searchParams;
  const tab = params.tab === "staff" ? "staff" : "residents";
  const q = params.q?.trim() || "";
  const allocation = params.allocation?.trim() || "";
  const bookings = params.bookings?.trim() || "";
  const role = params.role?.trim() || "";

  const { residences, residenceId, residenceName } =
    await getAdminHostelContext();
  const hostel = residences.filter((row) => row.id === residenceId);

  const [allResidents, allStaff, universities] = await Promise.all([
    listResidents(residenceId),
    listStaffDirectory({
      residenceId,
      includeManagers: true,
    }),
    listUniversitiesWithCampuses(),
  ]);
  const residents = filterResidents(allResidents, { q, allocation, bookings });
  const staff = filterStaff(allStaff, { q, role });
  const assignableRoles = rolesAssignableBy(session.user.role);

  return (
    <PortalShell
      title="People"
      description="Residents and hostel staff for the working hostel."
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      {!residenceId ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          Create an active hostel before managing people.
        </p>
      ) : (
        <>
          <SegmentedTabs
            tabs={[
              {
                href: "/admin/people?tab=residents",
                label: `Residents (${allResidents.length})`,
                active: tab === "residents",
              },
              {
                href: "/admin/people?tab=staff",
                label: `Staff (${allStaff.length})`,
                active: tab === "staff",
              },
            ]}
          />

          {tab === "residents" ? (
            <SectionCard
              title="Residents"
              description="Registered applicants and their booking activity."
              actions={
                <CreateModal
                  label="Add resident"
                  title="Add resident"
                  description={`Create a resident account for ${residenceName}.`}
                  size="lg"
                >
                  <ResidentForm
                    mode="create"
                    residences={hostel}
                    universities={universities}
                    lockedResidenceId={residenceId}
                  />
                </CreateModal>
              }
            >
              <div className="space-y-4">
                <PeopleFilters
                  basePath="/admin/people"
                  tab="residents"
                  q={q || undefined}
                  allocation={allocation || undefined}
                  bookings={bookings || undefined}
                />
                <PortalTable
                  rows={residents}
                  rowKey={(row) => row.id}
                  empty="No residents match these filters."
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
                      key: "hostel",
                      header: "Hostel",
                      cell: (row) => (
                        <span className="text-ink/80">
                          {row.residenceName ?? "—"}
                        </span>
                      ),
                    },
                    {
                      key: "school",
                      header: "School",
                      cell: (row) => (
                        <span className="text-ink/80">
                          {row.universityShortName ??
                            row.universityName ??
                            "—"}
                        </span>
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
              </div>
            </SectionCard>
          ) : (
            <SectionCard
              title="Staff directory"
              description="Managers and staff for this hostel."
              actions={
                <CreateModal
                  label="Add staff"
                  title="Add staff"
                  description={`Create a manager or staff account for ${residenceName}.`}
                  size="lg"
                >
                  <StaffForm
                    mode="create"
                    assignableRoles={assignableRoles}
                    residences={hostel}
                    lockedResidenceId={residenceId}
                  />
                </CreateModal>
              }
            >
              <div className="space-y-4">
                <PeopleFilters
                  basePath="/admin/people"
                  tab="staff"
                  q={q || undefined}
                  role={role || undefined}
                />
                <PortalTable
                  rows={staff}
                  rowKey={(row) => row.id}
                  empty="No staff match these filters."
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
                        <StatusPill
                          tone={row.role === "MANAGER" ? "info" : "muted"}
                        >
                          {row.role}
                        </StatusPill>
                      ),
                    },
                    {
                      key: "hostel",
                      header: "Hostel",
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
              </div>
            </SectionCard>
          )}
        </>
      )}
    </PortalShell>
  );
}
