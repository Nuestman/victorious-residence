"use client";

import { useMemo, useState } from "react";

import { PortalIconLink, StatusPill } from "@/components/portal";
import { UserAvatar } from "@/components/site/user-avatar";
import {
  formatPublicPrice,
  getBookingStatusDisplay,
  getPaymentBalance,
  type BookingClosedReason,
} from "@/lib/booking";

type TransactionRow = {
  id: string;
  amount: string;
  amountPaid: string | null;
  paymentStatus: "PENDING" | "SUCCESS" | "FAILED";
  paymentReference: string | null;
  receiptUrl: string | null;
  closedReason?: BookingClosedReason | null;
  reviewNote?: string | null;
  reviewedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  residentName: string;
  residentEmail: string;
  residentAvatarUrl?: string | null;
  bedLabel: string;
  roomLabel: string;
  roomTypeName: string;
};

type PaymentsTransactionsTableProps = {
  rows: TransactionRow[];
  reviewBasePath: string;
};

function formatDate(value: Date) {
  return value.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function shortRef(id: string, paymentReference: string | null) {
  if (paymentReference) {
    return paymentReference.length > 14
      ? `${paymentReference.slice(0, 12)}…`
      : paymentReference;
  }
  return `BK-${id.slice(0, 8).toUpperCase()}`;
}

export function PaymentsTransactionsTable({
  rows,
  reviewBasePath,
}: PaymentsTransactionsTableProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "PENDING" | "SUCCESS">(
    "all",
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (statusFilter !== "all" && row.paymentStatus !== statusFilter) {
        return false;
      }
      if (!needle) {
        return true;
      }
      const haystack = [
        row.residentName,
        row.residentEmail,
        row.paymentReference ?? "",
        row.roomLabel,
        row.bedLabel,
        row.roomTypeName,
        row.id,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [query, rows, statusFilter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search transactions"
          className="min-w-[14rem] flex-1 rounded-md border border-ink/15 bg-cream/40 px-3 py-2 text-sm text-ink placeholder:text-ink/40"
        />
        <select
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value as "all" | "PENDING" | "SUCCESS")
          }
          className="rounded-md border border-ink/15 bg-white px-3 py-2 text-sm text-ink"
        >
          <option value="all">All statuses</option>
          <option value="SUCCESS">Approved</option>
          <option value="PENDING">Pending review</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-xl border border-dashed border-ink/15 px-4 py-8 text-sm text-ink/60">
          No transactions match this filter.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-ink/10 text-xs tracking-[0.12em] text-ink/45 uppercase">
              <tr>
                <th className="px-2 py-3 font-semibold">Transaction</th>
                <th className="px-2 py-3 font-semibold">Date</th>
                <th className="px-2 py-3 font-semibold">Room</th>
                <th className="px-2 py-3 font-semibold">Amount</th>
                <th className="px-2 py-3 font-semibold">Status</th>
                <th className="px-2 py-3 font-semibold text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {filtered.map((row) => {
                const balance = getPaymentBalance(row.amount, row.amountPaid);
                const when = row.reviewedAt ?? row.updatedAt ?? row.createdAt;
                return (
                  <tr key={row.id} className="align-top">
                    <td className="px-2 py-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <UserAvatar
                          name={row.residentName}
                          imageUrl={row.residentAvatarUrl}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="font-medium text-ink">
                            {shortRef(row.id, row.paymentReference)} ·{" "}
                            {row.residentName}
                          </p>
                          <p className="truncate text-xs text-ink/55">
                            {balance.label}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-2 py-3 text-ink/80">{formatDate(when)}</td>
                    <td className="px-2 py-3 text-ink/80">
                      {row.roomTypeName} · {row.roomLabel}-{row.bedLabel}
                    </td>
                    <td className="px-2 py-3 font-medium text-ink">
                      {formatPublicPrice(balance.paid || balance.full)}
                    </td>
                    <td className="px-2 py-3">
                      {(() => {
                        const status = getBookingStatusDisplay({
                          paymentStatus: row.paymentStatus,
                          closedReason: row.closedReason,
                          reviewNote: row.reviewNote,
                          hasDepositProof: Boolean(row.receiptUrl),
                        });
                        const label =
                          row.paymentStatus === "SUCCESS"
                            ? "Completed"
                            : status.label;
                        return (
                          <StatusPill tone={status.tone}>{label}</StatusPill>
                        );
                      })()}
                    </td>
                    <td className="px-2 py-3 text-right">
                      <div className="flex flex-col items-end gap-1">
                        <PortalIconLink
                          href={`${reviewBasePath}/${row.id}`}
                          label={`Open booking for ${row.residentName}`}
                          icon="view"
                        />
                        {row.receiptUrl?.startsWith("data:image/") ? (
                          <a
                            href={row.receiptUrl}
                            download={`receipt-${row.id.slice(0, 8)}.png`}
                            className="text-xs text-ink/55 underline-offset-2 hover:underline"
                          >
                            Download ↓
                          </a>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
