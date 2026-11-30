import { ComingSoonPortalPage } from "@/components/portal/coming-soon-page";

export const instant = false;

export default function ManagerMaintenancePage() {
  return (
    <ComingSoonPortalPage
      role="MANAGER"
      callbackPath="/manager/maintenance"
      title="Maintenance"
      description="Prioritize resident support tickets and assign your team."
      feature="Maintenance"
      blurb="A ticket queue for plumbing, electrical, and other residence requests — coming in a later release."
    />
  );
}
