import {
  PortalIconLink,
  PortalTable,
  StatusPill,
} from "@/components/portal";
import { getBookingStatusDisplay } from "@/lib/booking";
import { formatDateTime } from "@/lib/dates";
import type { DatePrefs } from "@/lib/settings";

export type StaffBookingRow = {
  id: string;
  amount: string;
  amountPaid: string | null;
  paymentStatus: "PENDING" | "SUCCESS" | "FAILED";
  paymentReference: string | null;
  receiptUrl: string | null;
  closedReason: "CANCELLED" | "EXPIRED" | "REJECTED" | null;
  expiresAt: Date;
  reviewNote: string | null;
  roomTypeName: string;
  roomLabel: string;
  bedLabel: string;
  residentName: string;
};

type StaffBookingsTableProps = {
  rows: StaffBookingRow[];
  basePath: "/admin/bookings" | "/manager/bookings";
  datePrefs: DatePrefs;
};

export function StaffBookingsTable({
  rows,
  basePath,
  datePrefs,
}: StaffBookingsTableProps) {
  return (
    <PortalTable
      rows={rows}
      rowKey={(row) => row.id}
      empty="No bookings match these filters."
      columns={[
        {
          key: "resident",
          header: "Resident",
          cell: (row) => (
            <div>
              <p className="font-medium text-ink">{row.residentName}</p>
              <p className="text-xs text-ink/55">
                {row.roomTypeName} · {row.roomLabel}-{row.bedLabel}
              </p>
            </div>
          ),
        },
        {
          key: "payment",
          header: "Payment",
          cell: (row) => {
            const hasProof = Boolean(
              row.receiptUrl && row.paymentReference && row.amountPaid,
            );
            return (
              <div>
                <p className="tabular-nums text-ink/80">Full GHS {row.amount}</p>
                {hasProof ? (
                  <p className="text-xs text-ink/55">
                    Paid GHS {row.amountPaid} · {row.paymentReference}
                  </p>
                ) : row.paymentStatus === "PENDING" ? (
                  <p className="text-xs text-amber-800">
                    Deposit due by {formatDateTime(row.expiresAt, datePrefs)}
                  </p>
                ) : null}
              </div>
            );
          },
        },
        {
          key: "status",
          header: "Status",
          cell: (row) => {
            const status = getBookingStatusDisplay({
              paymentStatus: row.paymentStatus,
              closedReason: row.closedReason,
              reviewNote: row.reviewNote,
              hasDepositProof: Boolean(row.receiptUrl),
            });
            return <StatusPill tone={status.tone}>{status.label}</StatusPill>;
          },
        },
        {
          key: "actions",
          header: "",
          className: "text-right",
          cell: (row) => {
            const needsReview =
              row.paymentStatus === "PENDING" && Boolean(row.receiptUrl);
            return (
              <PortalIconLink
                href={`${basePath}/${row.id}`}
                label={`Open booking for ${row.residentName}`}
                icon="view"
                tone={needsReview ? "primary" : "neutral"}
              />
            );
          },
        },
      ]}
    />
  );
}
