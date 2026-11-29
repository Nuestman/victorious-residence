import { notFound } from "next/navigation";

import { PortalShell } from "@/components/portal-shell";
import { ResidentDetail } from "@/components/staff/resident-detail";
import { listActiveResidences } from "@/server/admin-residence";
import { requireRole } from "@/server/auth/guards";
import { getUpgradeBedOptions } from "@/server/queries/bookings";
import { getResidentProfile } from "@/server/queries/residents";

export const instant = false;

type ManagerResidentDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ManagerResidentDetailPage({
  params,
}: ManagerResidentDetailPageProps) {
  const { id } = await params;
  const session = await requireRole("MANAGER", `/manager/residents/${id}`);
  const profile = await getResidentProfile(id);

  if (!profile) {
    notFound();
  }

  if (
    session.user.role === "MANAGER" &&
    session.user.residenceId &&
    profile.resident.residenceId !== session.user.residenceId
  ) {
    notFound();
  }

  const residences = await listActiveResidences();
  const campus = residences.filter((row) => row.id === session.user.residenceId);
  const upgradeOptions = profile.activeAllocation
    ? await getUpgradeBedOptions(
        profile.activeAllocation.residenceId,
        profile.activeAllocation.bedSpaceId,
      )
    : [];

  return (
    <PortalShell
      title={profile.resident.fullName}
      description={profile.resident.email}
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      <ResidentDetail
        listHref="/manager/people?tab=residents"
        reviewBasePath="/manager/reviews"
        residences={campus.length > 0 ? campus : residences}
        lockedResidenceId={session.user.residenceId}
        resident={profile.resident}
        activeAllocation={profile.activeAllocation}
        upgradeOptions={upgradeOptions}
        bookingHistory={profile.bookingHistory}
      />
    </PortalShell>
  );
}
