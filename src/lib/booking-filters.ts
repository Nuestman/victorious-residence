import {
  getBookingStatusDisplay,
  type BookingClosedReason,
  type BookingPaymentStatus,
} from "@/lib/booking";

export type BookingFilterStatus =
  | ""
  | "pending"
  | "awaiting_review"
  | "approved"
  | "cancelled"
  | "expired"
  | "rejected";

export const BOOKING_STATUS_FILTER_OPTIONS: {
  value: BookingFilterStatus;
  label: string;
}[] = [
  { value: "", label: "All statuses" },
  { value: "pending", label: "Pending payment" },
  { value: "awaiting_review", label: "Awaiting review" },
  { value: "approved", label: "Approved" },
  { value: "cancelled", label: "Cancelled" },
  { value: "expired", label: "Expired" },
  { value: "rejected", label: "Rejected" },
];

export type BookingFilterRow = {
  paymentStatus: BookingPaymentStatus;
  closedReason?: BookingClosedReason | null;
  reviewNote?: string | null;
  receiptUrl?: string | null;
  roomTypeName?: string | null;
  roomLabel?: string | null;
  bedLabel?: string | null;
  residentName?: string | null;
  residentEmail?: string | null;
  residentPhone?: string | null;
  paymentReference?: string | null;
};

function bookingStatusKey(row: BookingFilterRow): BookingFilterStatus | "closed" {
  const display = getBookingStatusDisplay({
    paymentStatus: row.paymentStatus,
    closedReason: row.closedReason,
    reviewNote: row.reviewNote,
    hasDepositProof: Boolean(row.receiptUrl),
  });

  switch (display.label) {
    case "Pending payment":
      return "pending";
    case "Deposit submitted — awaiting review":
      return "awaiting_review";
    case "Approved":
      return "approved";
    case "Cancelled":
      return "cancelled";
    case "Expired":
      return "expired";
    case "Rejected":
      return "rejected";
    default:
      return "closed";
  }
}

function matchesQuery(row: BookingFilterRow, q: string) {
  if (!q) return true;
  const needle = q.toLowerCase();
  const haystack = [
    row.residentName,
    row.residentEmail,
    row.residentPhone,
    row.roomTypeName,
    row.roomLabel,
    row.bedLabel,
    row.paymentReference,
    row.roomLabel && row.bedLabel
      ? `${row.roomLabel}-${row.bedLabel}`
      : null,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return haystack.includes(needle);
}

export function filterBookings<T extends BookingFilterRow>(
  rows: T[],
  filters: { q?: string; status?: string },
): T[] {
  const q = filters.q?.trim() ?? "";
  const status = (filters.status?.trim() ?? "") as BookingFilterStatus;

  return rows.filter((row) => {
    if (!matchesQuery(row, q)) return false;
    if (!status) return true;
    return bookingStatusKey(row) === status;
  });
}

export function parseBookingStatusFilter(
  raw: string | undefined,
): BookingFilterStatus {
  const value = raw?.trim() ?? "";
  const allowed = new Set(
    BOOKING_STATUS_FILTER_OPTIONS.map((option) => option.value),
  );
  return allowed.has(value as BookingFilterStatus)
    ? (value as BookingFilterStatus)
    : "";
}
