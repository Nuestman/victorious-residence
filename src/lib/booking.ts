export type BookingPaymentStatus = "PENDING" | "SUCCESS" | "FAILED";
export type BookingClosedReason = "CANCELLED" | "EXPIRED" | "REJECTED";

export type BookingStatusDisplay = {
  label: string;
  tone: "ok" | "warn" | "danger" | "muted";
};

/**
 * Human-readable booking outcome for portal pills.
 * Prefer `closedReason` when status is FAILED; fall back to note heuristics for legacy rows.
 */
export function getBookingStatusDisplay(input: {
  paymentStatus: BookingPaymentStatus;
  closedReason?: BookingClosedReason | null;
  reviewNote?: string | null;
  hasDepositProof?: boolean;
}): BookingStatusDisplay {
  if (input.paymentStatus === "SUCCESS") {
    return { label: "Approved", tone: "ok" };
  }

  if (input.paymentStatus === "PENDING") {
    if (input.hasDepositProof) {
      return { label: "Deposit submitted — awaiting review", tone: "warn" };
    }
    return { label: "Pending payment", tone: "warn" };
  }

  const reason =
    input.closedReason ?? inferClosedReasonFromNote(input.reviewNote);

  switch (reason) {
    case "CANCELLED":
      return { label: "Cancelled", tone: "muted" };
    case "EXPIRED":
      return { label: "Expired", tone: "muted" };
    case "REJECTED":
      return { label: "Rejected", tone: "danger" };
    default:
      return { label: "Closed", tone: "danger" };
  }
}

function inferClosedReasonFromNote(
  reviewNote: string | null | undefined,
): BookingClosedReason | null {
  if (!reviewNote) {
    return null;
  }
  const note = reviewNote.toLowerCase();
  if (
    note.includes("application closed before a reservation deposit")
  ) {
    return "EXPIRED";
  }
  if (
    note.includes("cancelled") ||
    note.includes("withdrawn") ||
    note.includes("cancel residence")
  ) {
    return "CANCELLED";
  }
  return null;
}

/**
 * Deadline for an unpaid application (no bed lock yet), from the admin
 * "pay deposit within" setting. Deposit-backed reservations never auto-release.
 */
export function applicationAbandonsAt(
  depositWindowDays: number,
  from = new Date(),
): Date {
  const expires = new Date(from);
  expires.setDate(expires.getDate() + depositWindowDays);
  return expires;
}

export function formatMoneyGhs(amount: string | number): string {
  const value = typeof amount === "number" ? amount.toFixed(2) : amount;
  return `GHS ${value}`;
}

export function formatPublicPrice(amount: string | number): string {
  const value = typeof amount === "number" ? amount : Number(amount);
  if (!Number.isFinite(value)) {
    return formatMoneyGhs(amount);
  }

  const whole = Math.round(value * 100) % 100 === 0;
  return `GHS ${value.toLocaleString("en-GH", {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  })}`;
}

export function parseMoneyAmount(raw: string | number): number | null {
  const value = typeof raw === "number" ? raw : Number(String(raw).trim());
  if (!Number.isFinite(value) || value < 0) {
    return null;
  }
  return Math.round(value * 100) / 100;
}

export function meetsReservationDeposit(
  amountPaid: number,
  minDepositGhs: number,
): boolean {
  return amountPaid >= minDepositGhs;
}

export type PaymentBalance = {
  full: number;
  paid: number;
  remaining: number;
  /** unpaid = nothing recorded · partial = some paid · full = balance cleared */
  coverage: "unpaid" | "partial" | "full";
  label: string;
};

export function getPaymentBalance(
  amount: string | number,
  amountPaid: string | number | null | undefined,
): PaymentBalance {
  const full = parseMoneyAmount(amount) ?? 0;
  const paid = amountPaid == null || amountPaid === ""
    ? 0
    : (parseMoneyAmount(amountPaid) ?? 0);
  const remaining = Math.max(0, Math.round((full - paid) * 100) / 100);

  let coverage: PaymentBalance["coverage"] = "unpaid";
  if (paid > 0 && remaining > 0) {
    coverage = "partial";
  } else if (paid > 0 && remaining === 0) {
    coverage = "full";
  }

  const label =
    coverage === "full"
      ? "Paid in full"
      : coverage === "partial"
        ? "Partial payment"
        : "No payment recorded";

  return { full, paid, remaining, coverage, label };
}

type ApplicationTiming = {
  paymentStatus: string;
  receiptUrl: string | null;
  expiresAt: Date;
};

export function isPast(date: Date) {
  return date.getTime() < Date.now();
}

/** Unpaid application whose deposit window has closed. */
export function isUnpaidApplicationExpired(booking: ApplicationTiming) {
  return (
    booking.paymentStatus === "PENDING" &&
    !booking.receiptUrl &&
    isPast(booking.expiresAt)
  );
}

/** Unpaid application still inside its deposit window. */
export function isUnpaidApplicationOpen(booking: ApplicationTiming) {
  return (
    booking.paymentStatus === "PENDING" &&
    !booking.receiptUrl &&
    !isPast(booking.expiresAt)
  );
}

export function floorLabel(floor: number | null) {
  if (floor === null) return "Floor n/a";
  return floor === 0 ? "Ground floor" : `Floor ${floor}`;
}
