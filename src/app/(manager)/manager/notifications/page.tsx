import { ComingSoonPortalPage } from "@/components/portal/coming-soon-page";

export const instant = false;

export default function ManagerNotificationsPage() {
  return (
    <ComingSoonPortalPage
      role="MANAGER"
      callbackPath="/manager/notifications"
      title="Notifications"
      description="The updates that keep your residence running smoothly."
      feature="Notifications"
      blurb="Applications, payments, maintenance, and staff activity in one feed — coming in a later release."
    />
  );
}
