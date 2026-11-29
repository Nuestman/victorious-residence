import { redirect } from "next/navigation";

export const instant = false;

export default function ManagerResidentsRedirectPage() {
  redirect("/manager/people?tab=residents");
}