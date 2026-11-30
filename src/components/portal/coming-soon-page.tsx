import { ComingSoon } from "@/components/portal/coming-soon";
import { PortalShell } from "@/components/portal-shell";
import { requireRole } from "@/server/auth/guards";
import type { UserRole } from "@/server/db/schema";

type ComingSoonPageProps = {
  role: UserRole;
  callbackPath: string;
  title: string;
  description: string;
  feature: string;
  blurb: string;
};

export async function ComingSoonPortalPage({
  role,
  callbackPath,
  title,
  description,
  feature,
  blurb,
}: ComingSoonPageProps) {
  const session = await requireRole(role, callbackPath);

  return (
    <PortalShell
      title={title}
      description={description}
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      <ComingSoon feature={feature} blurb={blurb} />
    </PortalShell>
  );
}
