import { BookingFilters } from "@/components/booking/booking-filters";
import { StaffBookingsTable } from "@/components/booking/staff-bookings-table";
import { SectionCard } from "@/components/portal";
import { PortalShell } from "@/components/portal-shell";
import { isPast } from "@/lib/booking";
import {
  filterBookings,
  parseBookingStatusFilter,
} from "@/lib/booking-filters";
import { datePrefsOf } from "@/lib/settings";
import { getAdminCampusContext } from "@/server/admin-residence";
import { expireBookingById } from "@/server/actions/bookings";
import { requireAdmin } from "@/server/auth/guards";
import {
  getManagerReviewQueue,
  listStaffBookings,
} from "@/server/queries/bookings";
import { getAppSettings } from "@/server/settings";

export const instant = false;

type BookingsPageProps = {
  searchParams: Promise<{ q?: string; status?: string }>;
};

export default async function AdminBookingsPage({
  searchParams,
}: BookingsPageProps) {
  const session = await requireAdmin("/admin/bookings");
  const settings = await getAppSettings();
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const status = parseBookingStatusFilter(params.status);
  const { residenceId } = await getAdminCampusContext();

  if (residenceId) {
    const pending = await getManagerReviewQueue({
      onlyWithProof: false,
      residenceId,
    });
    for (const row of pending) {
      if (!row.receiptUrl && isPast(row.expiresAt)) {
        await expireBookingById(row.id, "booking.expire_on_admin_queue");
      }
    }
  }

  const allRows = residenceId ? await listStaffBookings(residenceId) : [];
  const rows = filterBookings(allRows, { q, status });

  return (
    <PortalShell
      title="Bookings"
      description="Manage resident bookings for the working hostel — confirm deposits to occupy beds, or reject to release inventory."
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      {!residenceId ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          Create or activate a residence, then select it as the working hostel.
        </p>
      ) : (
        <>
          <BookingFilters
            basePath="/admin/bookings"
            q={q}
            status={status}
          />

          <SectionCard
            title="Bookings"
            description={
              rows.length === allRows.length
                ? `${rows.length} booking${rows.length === 1 ? "" : "s"}`
                : `${rows.length} of ${allRows.length} bookings`
            }
          >
            <StaffBookingsTable
              rows={rows}
              basePath="/admin/bookings"
              datePrefs={datePrefsOf(settings)}
            />
          </SectionCard>
        </>
      )}
    </PortalShell>
  );
}
