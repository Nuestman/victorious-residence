import { PortalShell } from "@/components/portal-shell";
import { PaymentsDashboard } from "@/components/staff/payments-dashboard";
import { getAdminHostelContext } from "@/server/admin-residence";
import { requireAdmin } from "@/server/auth/guards";
import { getPaymentsDashboard } from "@/server/queries/balances";

export const instant = false;

export default async function AdminPaymentsPage() {
  const session = await requireAdmin("/admin/payments");
  const { residenceId } = await getAdminHostelContext();
  const dashboard = await getPaymentsDashboard({
    residenceId: residenceId ?? undefined,
  });

  return (
    <PortalShell
      title="Payments"
      description="Track accommodation fees, reconcile deposits, and keep balances in view."
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      <PaymentsDashboard
        bookingBasePath="/admin/bookings"
        stats={dashboard.stats}
        weeklyCollections={dashboard.weeklyCollections}
        outstandingPreview={dashboard.outstandingPreview}
        outstanding={dashboard.outstanding}
        recentTransactions={dashboard.recentTransactions}
        datePrefs={dashboard.datePrefs}
      />
    </PortalShell>
  );
}
