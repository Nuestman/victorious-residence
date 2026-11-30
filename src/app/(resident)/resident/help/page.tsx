import { ComingSoonPortalPage } from "@/components/portal/coming-soon-page";

export const instant = false;

export default function ResidentHelpPage() {
  return (
    <ComingSoonPortalPage
      role="RESIDENT"
      callbackPath="/resident/help"
      title="Help center"
      description="Guides and answers for living at Victorious Residence."
      feature="Help center"
      blurb="Self-serve guides and FAQs for residents — coming in a later release. For now, use Messages / contact or your house rules page."
    />
  );
}
