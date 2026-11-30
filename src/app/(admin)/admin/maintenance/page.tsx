import { ComingSoonPortalPage } from "@/components/portal/coming-soon-page";

export const instant = false;

export default function AdminMaintenancePage() {
  return (
    <ComingSoonPortalPage
      role="ADMIN"
      callbackPath="/admin/maintenance"
      title="Maintenance"
      description="Prioritize resident support tickets across the working hostel."
      feature="Maintenance"
      blurb="Admin view of the ticket queue and assignments — coming in a later release."
    />
  );
}
