import { ComingSoonPortalPage } from "@/components/portal/coming-soon-page";

export const instant = false;

export default function AdminHelpPage() {
  return (
    <ComingSoonPortalPage
      role="ADMIN"
      callbackPath="/admin/help"
      title="Help center"
      description="Guides for operating Victorious Residence systems."
      feature="Help center"
      blurb="Admin documentation and FAQs — coming in a later release."
    />
  );
}
