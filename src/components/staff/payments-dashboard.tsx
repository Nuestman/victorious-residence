import Link from "next/link";

import { SectionCard, StatusPill } from "@/components/portal";
import { PortalIcon } from "@/components/portal-icons";
import { UserAvatar } from "@/components/site/user-avatar";
import { BalancesList } from "@/components/staff/balances-list";
import { PaymentsTransactionsTable } from "@/components/staff/payments-transactions-table";
import {
  formatPublicPrice,
  getPaymentBalance,
} from "@/lib/booking";
import type { DatePrefs } from "@/lib/settings";

type OutstandingRow = {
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

type TransactionRow = {
  id: string;
  amount: string;
  amountPaid: string | null;
  paymentStatus: "PENDING" | "SUCCESS" | "FAILED";
  paymentReference: string | null;
  receiptUrl: string | null;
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

type WeeklyCollection = {
  label: string;
  total: number;
  isLatest: boolean;
};

type PaymentsDashboardProps = {
  bookingBasePath: string;
  stats: {
    expectedRevenue: number;
    totalCollected: number;
    outstandingBalance: number;
    residentsWithBalance: number;
    collectionRate: number;
    activeBookings: number;
  };
  weeklyCollections: WeeklyCollection[];
  outstandingPreview: OutstandingRow[];
  outstanding: OutstandingRow[];
  recentTransactions: TransactionRow[];
  datePrefs: DatePrefs;
};

function CollectionsChart({ weeks }: { weeks: WeeklyCollection[] }) {
  const max = Math.max(...weeks.map((week) => week.total), 1);

  return (
    <div className="flex h-56 items-end gap-3 px-1 pt-4">
      {weeks.map((week) => {
        const height = Math.max(8, Math.round((week.total / max) * 100));
        return (
          <div key={week.label} className="flex min-w-0 flex-1 flex-col items-center gap-2">
            <p className="text-[11px] font-medium text-ink/55">
              {week.total > 0 ? formatPublicPrice(week.total) : "—"}
            </p>
            <div className="flex h-40 w-full items-end justify-center">
              <div
                className={`w-full max-w-12 rounded-t-md ${
                  week.isLatest ? "bg-forest" : "bg-forest/25"
                }`}
                style={{ height: `${height}%` }}
                title={formatPublicPrice(week.total)}
              />
            </div>
            <p className="text-xs font-medium text-ink/65">{week.label}</p>
          </div>
        );
      })}
    </div>
  );
}

export function PaymentsDashboard({
  bookingBasePath,
  stats,
  weeklyCollections,
  outstandingPreview,
  outstanding,
  recentTransactions,
  datePrefs,
}: PaymentsDashboardProps) {
  const metricCards = [
    {
      label: "Expected revenue",
      value: formatPublicPrice(stats.expectedRevenue),
      hint: `${stats.activeBookings} active booking${stats.activeBookings === 1 ? "" : "s"}`,
      hintClass: "text-ink/55",
    },
    {
      label: "Total collected",
      value: formatPublicPrice(stats.totalCollected),
      hint:
        stats.totalCollected > 0
          ? "Deposits and payments on file"
          : "No payments recorded yet",
      hintClass: "text-forest",
    },
    {
      label: "Outstanding balance",
      value: formatPublicPrice(stats.outstandingBalance),
      hint:
        stats.residentsWithBalance > 0
          ? `${stats.residentsWithBalance} resident${stats.residentsWithBalance === 1 ? "" : "s"} with a balance`
          : "All balances cleared",
      hintClass:
        stats.residentsWithBalance > 0 ? "text-amber-800" : "text-ink/55",
    },
    {
      label: "Collection rate",
      value: `${stats.collectionRate.toFixed(1)}%`,
      hint: "Target: 100% of booked room fees",
      hintClass: "text-ink/55",
    },
  ] as const;

  return (
    <div className="space-y-8">
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {metricCards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-ink/10 bg-white px-4 py-4"
          >
            <p className="text-xs font-semibold tracking-[0.14em] text-ink/45 uppercase">
              {card.label}
            </p>
            <p className="mt-2 font-display text-3xl text-ink">{card.value}</p>
            <p className={`mt-1 text-xs ${card.hintClass}`}>{card.hint}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="rounded-2xl border border-ink/10 bg-white p-5 lg:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl text-ink">Collections</h2>
              <p className="text-sm text-ink/60">Paid amounts by week</p>
            </div>
            <span className="rounded-md border border-ink/10 bg-cream px-2.5 py-1 text-xs font-medium text-ink/70">
              Last 5 weeks
            </span>
          </div>
          <CollectionsChart weeks={weeklyCollections} />
        </div>

        <div className="flex flex-col rounded-2xl border border-ink/10 bg-white p-5 lg:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl text-ink">Outstanding</h2>
              <p className="text-sm text-ink/60">Balances still due</p>
            </div>
            <a
              href="#outstanding-balances"
              className="text-sm font-medium text-forest underline-offset-2 hover:underline"
            >
              View all →
            </a>
          </div>

          <ul className="mt-4 flex-1 divide-y divide-ink/10">
            {outstandingPreview.length === 0 ? (
              <li className="py-8 text-sm text-ink/60">
                No outstanding balances right now.
              </li>
            ) : (
              outstandingPreview.map((row) => {
                const balance = getPaymentBalance(row.amount, row.amountPaid);
                return (
                  <li key={row.id} className="flex items-start justify-between gap-3 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <UserAvatar
                        name={row.residentName}
                        imageUrl={row.residentAvatarUrl}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-ink">
                          {row.residentName}
                        </p>
                        <p className="truncate text-xs text-ink/55">
                          {row.roomLabel}-{row.bedLabel} · {balance.label}
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-medium text-ink">
                        {formatPublicPrice(balance.remaining)}
                      </p>
                      <StatusPill
                        tone={
                          balance.coverage === "partial" ? "warn" : "danger"
                        }
                      >
                        Due
                      </StatusPill>
                    </div>
                  </li>
                );
              })
            )}
          </ul>

          <Link
            href="#outstanding-balances"
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-md border border-ink/15 bg-cream px-4 py-2.5 text-sm font-medium text-ink hover:bg-cream/80"
          >
            Review balances
            <PortalIcon name="chevronRight" className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <SectionCard
        title="Recent transactions"
        description="Bookings with a recorded payment or payment reference."
      >
        <div className="rounded-2xl border border-ink/10 bg-white p-4 sm:p-5">
          <PaymentsTransactionsTable
            rows={recentTransactions}
            bookingBasePath={bookingBasePath}
            datePrefs={datePrefs}
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Outstanding balances"
        description="Partial payments and unpaid applications still owing a balance."
      >
        <div id="outstanding-balances" className="scroll-mt-28">
          <BalancesList rows={outstanding} bookingBasePath={bookingBasePath} />
        </div>
      </SectionCard>
    </div>
  );
}
