import { SectionCard } from "@/components/portal";
import { PortalShell } from "@/components/portal-shell";
import {
  ProfileAvatarForm,
  ProfileDetailsForm,
  ProfilePasswordForm,
} from "@/components/profile/profile-forms";
import { requireSession } from "@/server/auth/guards";
import { getUserProfile } from "@/server/queries/profile";
import { listUniversitiesWithCampuses } from "@/server/queries/universities";

export const instant = false;

export default async function ProfilePage() {
  const session = await requireSession("/profile");
  const [profile, universities] = await Promise.all([
    getUserProfile(session.user.id),
    listUniversitiesWithCampuses(),
  ]);

  if (!profile) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-12">
        <p className="text-ink/70">Account not found.</p>
      </main>
    );
  }

  return (
    <PortalShell
      title="Your profile"
      description={
        profile.role === "RESIDENT"
          ? "Update your details, school, ID card photos, profile photo, and password. Managers use these when verifying residents."
          : "Update your details, profile photo, and password."
      }
      userId={session.user.id}
      userName={profile.fullName}
      userEmail={profile.email}
      role={profile.role}
    >
      <div className="space-y-8">
        <SectionCard>
          <ProfileAvatarForm user={profile} />
        </SectionCard>

        <div className="grid items-start gap-6 lg:grid-cols-2">
          <section className="space-y-4 rounded-2xl border border-ink/10 bg-white p-5">
            <h2 className="font-display text-2xl text-ink">Personal details</h2>
            <ProfileDetailsForm user={profile} universities={universities} />
          </section>

          <section className="space-y-4 rounded-2xl border border-ink/10 bg-white p-5">
            <h2 className="font-display text-2xl text-ink">Password</h2>
            <ProfilePasswordForm />
          </section>
        </div>
      </div>
    </PortalShell>
  );
}
