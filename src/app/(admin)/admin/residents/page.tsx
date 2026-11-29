import { redirect } from "next/navigation";

export const instant = false;

export default function AdminResidentsRedirectPage() {
  redirect("/admin/people?tab=residents");
}
