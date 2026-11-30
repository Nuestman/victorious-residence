import { eq } from "drizzle-orm";

import { AppChrome } from "@/components/app-chrome";
import { portalLinksForRole } from "@/components/portal-nav";
import { getAdminHostelContext } from "@/server/admin-residence";
import { db } from "@/server/db";
import { residences, users, type UserRole } from "@/server/db/schema";
import { getUserAvatarUrl } from "@/server/queries/profile";

type PortalShellProps = {
  title: string;
  description: string;
  userId: string;
  userName: string;
  userEmail: string;
  role: UserRole;
  children?: React.ReactNode;
};

async function resolveManagerHostelName(userId: string) {
  const [row] = await db
    .select({ name: residences.name })
    .from(users)
    .innerJoin(residences, eq(users.residenceId, residences.id))
    .where(eq(users.id, userId))
    .limit(1);
  return row?.name ?? null;
}

export async function PortalShell({
  title,
  description,
  userId,
  userName,
  userEmail,
  role,
  children,
}: PortalShellProps) {
  const userImageUrl = await getUserAvatarUrl(userId);

  let hostel:
    | {
        mode: "switch";
        residences: { id: string; name: string }[];
        selectedId: string | null;
      }
    | { mode: "badge"; name: string }
    | null = null;

  if (role === "ADMIN") {
    const context = await getAdminHostelContext();
    hostel = {
      mode: "switch",
      residences: context.residences.map((row) => ({
        id: row.id,
        name: row.name,
      })),
      selectedId: context.residenceId,
    };
  } else if (role === "MANAGER") {
    const name = await resolveManagerHostelName(userId);
    if (name) {
      hostel = { mode: "badge", name };
    }
  }

  return (
    <AppChrome
      title={title}
      description={description}
      userName={userName}
      userEmail={userEmail}
      userImageUrl={userImageUrl}
      role={role}
      links={portalLinksForRole(role)}
      hostel={hostel}
    >
      {children}
    </AppChrome>
  );
}