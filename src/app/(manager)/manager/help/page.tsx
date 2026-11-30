import { ComingSoonPortalPage } from "@/components/portal/coming-soon-page";

export const instant = false;

export default function ManagerHelpPage() {
  return (
    <ComingSoonPortalPage
      role="MANAGER"
      callbackPath="/manager/help"
      title="Help center"
      description="Guides for running the hostel day to day."
      feature="Help center"
      blurb="Manager playbooks and FAQs — coming in a later release."
    />
  );
}
