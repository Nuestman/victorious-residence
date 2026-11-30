import { notFound } from "next/navigation";

import { PortalShell } from "@/components/portal-shell";
import { AdminDetail } from "@/components/staff/admin-detail";
import { datePrefsOf } from "@/lib/settings";
import { requireAdmin } from "@/server/auth/guards";
import { getAdminMember } from "@/server/queries/staff";
import { getAppSettings } from "@/server/settings";

export const instant = false;

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminAccountPage({ params }: PageProps) {
  const { id } = await params;
  const session = await requireAdmin(`/admin/admins/${id}`);
  const member = await getAdminMember(id);

  if (!member) {
    notFound();
  }

  const settings = await getAppSettings();

  return (
    <PortalShell
      title="Admin profile"
      description="Organization admin account."
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      <AdminDetail
        member={member}
        datePrefs={datePrefsOf(settings)}
        canDelete={member.id !== session.user.id}
      />
    </PortalShell>
  );
}
