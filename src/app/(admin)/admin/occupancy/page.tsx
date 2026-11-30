import { redirect } from "next/navigation";

export default function AdminOccupancyRedirectPage() {
  redirect("/admin/rooms?tab=occupancy");
}
