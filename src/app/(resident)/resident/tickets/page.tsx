import { ComingSoonPortalPage } from "@/components/portal/coming-soon-page";

export const instant = false;

export default function ResidentTicketsPage() {
  return (
    <ComingSoonPortalPage
      role="RESIDENT"
      callbackPath="/resident/tickets"
      title="Support tickets"
      description="Report issues and follow repairs with your residence team."
      feature="Support tickets"
      blurb="Submit and track maintenance or support requests from your room — coming in a later release."
    />
  );
}
