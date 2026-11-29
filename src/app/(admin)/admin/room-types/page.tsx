import { redirect } from "next/navigation";

export const instant = false;

export default function AdminRoomTypesRedirectPage() {
  redirect("/admin/rooms?tab=types");
}
