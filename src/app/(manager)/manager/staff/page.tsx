import { redirect } from "next/navigation";

export const instant = false;

export default function ManagerStaffRedirectPage() {
  redirect("/manager/people?tab=staff");
}
