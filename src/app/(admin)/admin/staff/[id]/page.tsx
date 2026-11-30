import { notFound } from "next/navigation";

import { PortalShell } from "@/components/portal-shell";
import { StaffDetail } from "@/components/staff/staff-detail";
import { datePrefsOf } from "@/lib/settings";
import { listActiveResidences } from "@/server/admin-residence";
import { requireAdmin } from "@/server/auth/guards";
import { rolesAssignableBy } from "@/server/auth/roles";
import { getStaffMember } from "@/server/queries/staff";
import { getAppSettings } from "@/server/settings";

export const instant = false;

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminStaffEditPage({ params }: PageProps) {
  const { id } = await params;
  const session = await requireAdmin(`/admin/staff/${id}`);
  const member = await getStaffMember(id);

  if (!member || member.role === "RESIDENT" || member.role === "ADMIN") {
    notFound();
  }

  const [residences, settings] = await Promise.all([
    listActiveResidences(),
    getAppSettings(),
  ]);
  const assignableRoles = rolesAssignableBy(session.user.role);

  return (
    <PortalShell
      title="Staff profile"
      description="Account settings and hostel assignment."
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      <StaffDetail
        assignableRoles={assignableRoles}
        residences={residences}
        member={member}
        datePrefs={datePrefsOf(settings)}
      />
    </PortalShell>
  );
}
