import { notFound } from "next/navigation";

import { PortalShell } from "@/components/portal-shell";
import { ResidentDetail } from "@/components/staff/resident-detail";
import { datePrefsOf } from "@/lib/settings";
import { listActiveResidences } from "@/server/admin-residence";
import { requireRole } from "@/server/auth/guards";
import { getUpgradeBedOptions } from "@/server/queries/bookings";
import { getResidentProfile } from "@/server/queries/residents";
import { listUniversitiesWithCampuses } from "@/server/queries/universities";
import { getAppSettings } from "@/server/settings";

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

  const [residences, universities, settings] = await Promise.all([
    listActiveResidences(),
    listUniversitiesWithCampuses(),
    getAppSettings(),
  ]);
  const hostel = residences.filter((row) => row.id === session.user.residenceId);
  const pendingBooking = profile.bookingHistory.find(
    (row) => row.paymentStatus === "PENDING",
  );
  const manageTarget = profile.activeAllocation
    ? {
        residenceId: profile.activeAllocation.residenceId,
        bedSpaceId: profile.activeAllocation.bedSpaceId,
      }
    : pendingBooking?.residenceId && pendingBooking.bedSpaceId
      ? {
          residenceId: pendingBooking.residenceId,
          bedSpaceId: pendingBooking.bedSpaceId,
        }
      : null;
  const upgradeOptions = manageTarget
    ? await getUpgradeBedOptions(
        manageTarget.residenceId,
        manageTarget.bedSpaceId,
      )
    : [];

  return (
    <PortalShell
      title="Resident profile"
      description="Contact details, school, and booking history."
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      <ResidentDetail
        bookingBasePath="/manager/bookings"
        residences={hostel.length > 0 ? hostel : residences}
        universities={universities}
        lockedResidenceId={session.user.residenceId}
        resident={profile.resident}
        activeAllocation={profile.activeAllocation}
        upgradeOptions={upgradeOptions}
        bookingHistory={profile.bookingHistory}
        datePrefs={datePrefsOf(settings)}
      />
    </PortalShell>
  );
}
