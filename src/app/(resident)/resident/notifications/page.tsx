import { ComingSoonPortalPage } from "@/components/portal/coming-soon-page";

export const instant = false;

export default function ResidentNotificationsPage() {
  return (
    <ComingSoonPortalPage
      role="RESIDENT"
      callbackPath="/resident/notifications"
      title="Notifications"
      description="Updates on bookings, payments, and residence notices."
      feature="Notifications"
      blurb="An in-app feed for booking, payment, and request updates — coming in a later release."
    />
  );
}
