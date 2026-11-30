import { notFound } from "next/navigation";

import { PortalShell } from "@/components/portal-shell";
import { ResidentDetail } from "@/components/staff/resident-detail";
import { datePrefsOf } from "@/lib/settings";
import { listActiveResidences } from "@/server/admin-residence";
import { requireAdmin } from "@/server/auth/guards";
import { getUpgradeBedOptions } from "@/server/queries/bookings";
import { getResidentProfile } from "@/server/queries/residents";
import { listUniversitiesWithCampuses } from "@/server/queries/universities";
import { getAppSettings } from "@/server/settings";

export const instant = false;

type AdminResidentDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminResidentDetailPage({
  params,
}: AdminResidentDetailPageProps) {
  const { id } = await params;
  const session = await requireAdmin(`/admin/residents/${id}`);
  const profile = await getResidentProfile(id);

  if (!profile) {
    notFound();
  }

  const [residences, universities, settings] = await Promise.all([
    listActiveResidences(),
    listUniversitiesWithCampuses(),
    getAppSettings(),
  ]);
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
        bookingBasePath="/admin/bookings"
        residences={residences}
        universities={universities}
        resident={profile.resident}
        activeAllocation={profile.activeAllocation}
        upgradeOptions={upgradeOptions}
        bookingHistory={profile.bookingHistory}
        datePrefs={datePrefsOf(settings)}
      />
    </PortalShell>
  );
}
