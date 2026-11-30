import { SettingsForm } from "@/components/admin/settings-form";
import { PortalShell } from "@/components/portal-shell";
import { formatDateTime } from "@/lib/dates";
import { requireAdmin } from "@/server/auth/guards";
import { getAppSettings, getAppSettingsUpdateInfo } from "@/server/settings";

export const instant = false;

export default async function AdminSettingsPage() {
  const session = await requireAdmin("/admin/settings");
  const [settings, updateInfo] = await Promise.all([
    getAppSettings(),
    getAppSettingsUpdateInfo().catch(() => null),
  ]);

  return (
    <PortalShell
      title="Settings"
      description="Date format, booking deposit rules, billing period, and payment accounts."
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      <div className="space-y-6">
        {updateInfo ? (
          <p className="text-sm text-ink/65">
            Last updated {formatDateTime(updateInfo.updatedAt, settings)}
            {updateInfo.updatedByName ? ` by ${updateInfo.updatedByName}` : ""}.
          </p>
        ) : null}
        <SettingsForm settings={settings} />
      </div>
    </PortalShell>
  );
}
