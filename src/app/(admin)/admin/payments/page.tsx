import { ResidenceSwitcher } from "@/components/admin/residence-switcher";
import { SectionCard } from "@/components/portal";
import { PortalShell } from "@/components/portal-shell";
import { BalancesList } from "@/components/staff/balances-list";
import {
  listActiveResidences,
  resolveAdminWorkingResidenceId,
} from "@/server/admin-residence";
import { requireAdmin } from "@/server/auth/guards";
import { listOutstandingBalances } from "@/server/queries/balances";

export const instant = false;

export default async function AdminPaymentsPage() {
  const session = await requireAdmin("/admin/payments");
  const residences = await listActiveResidences();
  const residenceId = await resolveAdminWorkingResidenceId();
  const rows = await listOutstandingBalances({
    residenceId: residenceId ?? undefined,
  });
  const workingName =
    residences.find((row) => row.id === residenceId)?.name ?? null;

  return (
    <PortalShell
      title="Payments"
      description="Track full vs partial payments by campus and email balance reminders."
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      <ResidenceSwitcher residences={residences} selectedId={residenceId} />
      {workingName ? (
        <p className="text-sm text-ink/65">
          Showing payments for <strong className="text-ink">{workingName}</strong>
        </p>
      ) : null}
      <SectionCard title="Outstanding balances">
        <BalancesList rows={rows} reviewBasePath="/manager/reviews" />
      </SectionCard>
    </PortalShell>
  );
}
