import Link from "next/link";

import { ResidenceForm } from "@/components/admin/residence-form";
import {
  CreateModal,
  PortalTable,
  SectionCard,
  StatusPill,
} from "@/components/portal";
import { PortalShell } from "@/components/portal-shell";
import { listAllResidences } from "@/server/admin-residence";
import { requireAdmin } from "@/server/auth/guards";

export const instant = false;

export default async function AdminResidencesPage() {
  const session = await requireAdmin("/admin/residences");
  const residences = await listAllResidences();

  return (
    <PortalShell
      title="Residences"
      description="Campuses with their own inventory, managers, and staff."
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      <SectionCard
        title="All residences"
        description="Open a campus to edit details and showcase media."
        actions={
          <CreateModal
            label="Add residence"
            title="Create residence"
            description="Adds a new campus to the CMS."
            size="lg"
          >
            <ResidenceForm mode="create" />
          </CreateModal>
        }
      >
        <PortalTable
          rows={residences}
          rowKey={(row) => row.id}
          empty="No residences yet. Add your first campus to continue."
          columns={[
            {
              key: "name",
              header: "Campus",
              cell: (row) => (
                <div>
                  <p className="font-medium text-ink">{row.name}</p>
                  <p className="text-xs text-ink/55">{row.slug}</p>
                </div>
              ),
            },
            {
              key: "address",
              header: "Address",
              cell: (row) => (
                <span className="line-clamp-2 text-ink/80">{row.address}</span>
              ),
            },
            {
              key: "status",
              header: "Status",
              cell: (row) => (
                <StatusPill tone={row.isActive ? "ok" : "muted"}>
                  {row.isActive ? "Active" : "Inactive"}
                </StatusPill>
              ),
            },
            {
              key: "actions",
              header: "",
              className: "text-right",
              cell: (row) => (
                <Link
                  href={`/admin/residences/${row.id}`}
                  className="text-sm font-medium text-forest underline-offset-2 hover:underline"
                >
                  Edit
                </Link>
              ),
            },
          ]}
        />
      </SectionCard>
    </PortalShell>
  );
}
