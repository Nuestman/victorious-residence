import Link from "next/link";

import { PortalTable, StatusPill } from "@/components/portal";
import { UserAvatar } from "@/components/site/user-avatar";
import { PaymentBalanceSummary } from "@/components/staff/payment-balance-summary";
import { PaymentReminderButton } from "@/components/staff/payment-reminder-button";
import { getPaymentBalance } from "@/lib/booking";

type BalanceRow = {
  id: string;
  amount: string;
  amountPaid: string | null;
  paymentStatus: "PENDING" | "SUCCESS" | "FAILED";
  paymentReference: string | null;
  residentName: string;
  residentEmail: string;
  residentAvatarUrl?: string | null;
  roomLabel: string;
  bedLabel: string;
  roomTypeName: string;
  bedStatus: string;
};

type BalancesListProps = {
  rows: BalanceRow[];
  reviewBasePath: string;
};

export function BalancesList({ rows, reviewBasePath }: BalancesListProps) {
  return (
    <PortalTable
      rows={rows}
      rowKey={(row) => row.id}
      empty="No outstanding balances right now. Partial payments with remaining dues appear here."
      columns={[
        {
          key: "resident",
          header: "Resident",
          cell: (row) => (
            <div className="flex min-w-0 items-center gap-3">
              <UserAvatar
                name={row.residentName}
                imageUrl={row.residentAvatarUrl}
                size="sm"
              />
              <div className="min-w-0">
                <p className="font-medium text-ink">{row.residentName}</p>
                <p className="text-xs text-ink/55">
                  {row.roomTypeName} · {row.roomLabel}-{row.bedLabel}
                </p>
              </div>
            </div>
          ),
        },
        {
          key: "status",
          header: "Status",
          cell: (row) => (
            <div className="space-y-1">
              <StatusPill
                tone={
                  row.paymentStatus === "SUCCESS"
                    ? "ok"
                    : row.paymentStatus === "FAILED"
                      ? "danger"
                      : "warn"
                }
              >
                {row.paymentStatus}
              </StatusPill>
              <p className="text-xs text-ink/55">Bed {row.bedStatus}</p>
            </div>
          ),
        },
        {
          key: "balance",
          header: "Balance",
          cell: (row) => (
            <div className="max-w-xs space-y-2">
              <PaymentBalanceSummary
                amount={row.amount}
                amountPaid={row.amountPaid}
              />
              {row.paymentReference ? (
                <p className="text-xs text-ink/55">Ref {row.paymentReference}</p>
              ) : null}
            </div>
          ),
        },
        {
          key: "actions",
          header: "",
          className: "text-right",
          cell: (row) => {
            const balance = getPaymentBalance(row.amount, row.amountPaid);
            return (
              <div className="flex flex-col items-end gap-2">
                <Link
                  href={`${reviewBasePath}/${row.id}`}
                  className="text-sm font-medium text-forest underline-offset-2 hover:underline"
                >
                  Open booking
                </Link>
                <PaymentReminderButton
                  bookingId={row.id}
                  remaining={balance.remaining}
                />
              </div>
            );
          },
        },
      ]}
    />
  );
}
