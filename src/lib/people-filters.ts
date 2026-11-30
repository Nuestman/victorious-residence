type ResidentRow = {
  fullName: string;
  email: string;
  phone: string | null;
  occupiedBed: string | null;
  bookingCount: number;
  pendingCount: number;
};

type StaffRow = {
  fullName: string;
  email: string;
  phone: string | null;
  role: string;
};

function matchesQuery(
  row: { fullName: string; email: string; phone: string | null },
  q: string,
) {
  if (!q) return true;
  const needle = q.toLowerCase();
  return (
    row.fullName.toLowerCase().includes(needle) ||
    row.email.toLowerCase().includes(needle) ||
    (row.phone ?? "").toLowerCase().includes(needle)
  );
}

export function filterResidents<T extends ResidentRow>(
  rows: T[],
  filters: { q?: string; allocation?: string; bookings?: string },
): T[] {
  const q = filters.q?.trim() ?? "";
  const allocation = filters.allocation?.trim() ?? "";
  const bookings = filters.bookings?.trim() ?? "";

  return rows.filter((row) => {
    if (!matchesQuery(row, q)) return false;
    if (allocation === "allocated" && !row.occupiedBed) return false;
    if (allocation === "none" && row.occupiedBed) return false;
    if (bookings === "pending" && row.pendingCount <= 0) return false;
    if (bookings === "any" && row.bookingCount <= 0) return false;
    if (bookings === "none" && row.bookingCount > 0) return false;
    return true;
  });
}

export function filterStaff<T extends StaffRow>(
  rows: T[],
  filters: { q?: string; role?: string },
): T[] {
  const q = filters.q?.trim() ?? "";
  const role = filters.role?.trim() ?? "";

  return rows.filter((row) => {
    if (!matchesQuery(row, q)) return false;
    if (role && row.role !== role) return false;
    return true;
  });
}
