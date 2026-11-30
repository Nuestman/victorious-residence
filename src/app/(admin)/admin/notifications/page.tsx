import { ComingSoonPortalPage } from "@/components/portal/coming-soon-page";

export const instant = false;

export default function AdminNotificationsPage() {
  return (
    <ComingSoonPortalPage
      role="ADMIN"
      callbackPath="/admin/notifications"
      title="Notifications"
      description="The updates that keep your residences running smoothly."
      feature="Notifications"
      blurb="Cross-hostel alerts for applications, payments, and maintenance — coming in a later release."
    />
  );
}
