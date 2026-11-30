import { notFound } from "next/navigation";

import { PortalShell } from "@/components/portal-shell";
import { StaffDetail } from "@/components/staff/staff-detail";
import { datePrefsOf } from "@/lib/settings";
import { listActiveResidences } from "@/server/admin-residence";
import { requireRole } from "@/server/auth/guards";
import { rolesAssignableBy } from "@/server/auth/roles";
import { getStaffMember } from "@/server/queries/staff";
import { getAppSettings } from "@/server/settings";

export const instant = false;

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ManagerStaffEditPage({ params }: PageProps) {
  const { id } = await params;
  const session = await requireRole("MANAGER", `/manager/staff/${id}`);
  const member = await getStaffMember(id);

  if (
    !member ||
    member.role !== "STAFF" ||
    !session.user.residenceId ||
    member.residenceId !== session.user.residenceId
  ) {
    notFound();
  }

  const [residences, settings] = await Promise.all([
    listActiveResidences(),
    getAppSettings(),
  ]);
  const hostel = residences.filter((row) => row.id === session.user.residenceId);
  const assignableRoles = rolesAssignableBy(session.user.role);

  return (
    <PortalShell
      title="Staff profile"
      description="Account settings for your hostel."
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      <StaffDetail
        assignableRoles={assignableRoles}
        residences={hostel}
        lockedResidenceId={session.user.residenceId}
        member={member}
        datePrefs={datePrefsOf(settings)}
      />
    </PortalShell>
  );
}
