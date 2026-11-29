import { redirect } from "next/navigation";

export const instant = false;

export default function AdminProvisionRedirectPage() {
  redirect("/admin/rooms?tab=provision");
}
