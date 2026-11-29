import { redirect } from "next/navigation";

export const instant = false;

export default function AdminStaffRedirectPage() {
  redirect("/admin/people?tab=staff");
}
