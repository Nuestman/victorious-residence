import { eq } from "drizzle-orm";

import { SectionCard, StatusPill } from "@/components/portal";
import { PortalShell } from "@/components/portal-shell";
import { HouseRulesForm } from "@/components/resident/house-rules-form";
import { TenancyAgreementDocument } from "@/components/resident/tenancy-agreement-document";
import { formatDateTime } from "@/lib/dates";
import {
  hasAcceptedCurrentAgreement,
  TENANCY_AGREEMENT_VERSION,
} from "@/lib/tenancy-agreement";
import { requireRole } from "@/server/auth/guards";
import { db } from "@/server/db";
import { users } from "@/server/db/schema";
import { getAppSettings } from "@/server/settings";

export const instant = false;

export default async function ResidentAgreementPage() {
  const session = await requireRole("RESIDENT", "/resident/agreement");
  const settings = await getAppSettings();

  const [user] = await db
    .select({
      houseRulesAcceptedAt: users.houseRulesAcceptedAt,
      houseRulesVersion: users.houseRulesVersion,
    })
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);

  const accepted = hasAcceptedCurrentAgreement({
    agreementAcceptedAt: user?.houseRulesAcceptedAt ?? null,
    agreementVersion: user?.houseRulesVersion ?? null,
  });

  return (
    <PortalShell
      title="House rules"
      description={`Tenancy agreement · version ${TENANCY_AGREEMENT_VERSION}`}
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      <SectionCard
        title="Your acceptance"
        description={
          accepted
            ? "You can re-read the rules anytime below."
            : "Accept these rules to use the resident portal and continue booking."
        }
      >
        {accepted ? (
          <div className="flex flex-wrap items-center gap-3">
            <StatusPill tone="ok">Accepted</StatusPill>
            <p className="text-sm text-ink/70">
              {user?.houseRulesAcceptedAt
                ? formatDateTime(user.houseRulesAcceptedAt, settings)
                : "—"}
              {user?.houseRulesVersion
                ? ` · version ${user.houseRulesVersion}`
                : ""}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-ink/70">
              You have not accepted the current house rules yet.
            </p>
            <StatusPill tone="warn">Acceptance required</StatusPill>
          </div>
        )}
      </SectionCard>

      <SectionCard
        title="Agreement & house rules"
        description={
          accepted
            ? "Reference copy of the terms you accepted."
            : "Read the full agreement, then accept below."
        }
      >
        <div className="rounded-xl border border-ink/10 bg-cream/40 p-5 sm:p-6">
          <TenancyAgreementDocument />
        </div>
      </SectionCard>

      {!accepted ? (
        <SectionCard title="Accept to continue">
          <HouseRulesForm />
        </SectionCard>
      ) : null}
    </PortalShell>
  );
}
