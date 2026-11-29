import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";

import { ResidenceForm } from "@/components/admin/residence-form";
import { ShowcaseMediaForm } from "@/components/admin/showcase-media-form";
import { SectionCard } from "@/components/portal";
import { PortalShell } from "@/components/portal-shell";
import { getResidenceById } from "@/server/admin-residence";
import { requireAdmin } from "@/server/auth/guards";
import { db } from "@/server/db";
import { residenceMedia } from "@/server/db/schema";

export const instant = false;

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminResidenceEditPage({ params }: PageProps) {
  const { id } = await params;
  const session = await requireAdmin(`/admin/residences/${id}`);
  const residence = await getResidenceById(id);

  if (!residence) {
    notFound();
  }

  const media = await db
    .select({
      id: residenceMedia.id,
      kind: residenceMedia.kind,
      title: residenceMedia.title,
      description: residenceMedia.description,
      url: residenceMedia.url,
      caption: residenceMedia.caption,
    })
    .from(residenceMedia)
    .where(eq(residenceMedia.residenceId, residence.id))
    .orderBy(asc(residenceMedia.sortOrder));

  return (
    <PortalShell
      title={residence.name}
      description="Update campus details, contact lines, and showcase photos."
      userId={session.user.id}
      userName={session.user.name}
      userEmail={session.user.email}
      role={session.user.role}
    >
      <Link
        href="/admin/residences"
        className="text-sm font-medium text-forest underline-offset-2 hover:underline"
      >
        Back to residences
      </Link>

      <div className="grid gap-8 lg:grid-cols-2">
        <SectionCard title="Campus details">
          <ResidenceForm mode="edit" residence={residence} />
        </SectionCard>
        <SectionCard
          title="Showcase photos"
          description="Gallery and facility images shown on the public site."
        >
          <ShowcaseMediaForm residenceId={residence.id} rows={media} />
        </SectionCard>
      </div>
    </PortalShell>
  );
}
