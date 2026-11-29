import Link from "next/link";

import { BookingManagePanel } from "@/components/booking/booking-manage-panel";
import type { UpgradeBedOption } from "@/components/booking/upgrade-booking-form";
import {
  CreateModal,
  DetailGrid,
  type DetailField,
  PortalTable,
  SectionCard,
  StatusPill,
} from "@/components/portal";
import { UserAvatar } from "@/components/site/user-avatar";
import { DeletePersonButton } from "@/components/staff/delete-person-button";
import { PaymentBalanceSummary } from "@/components/staff/payment-balance-summary";
import { PaymentReminderButton } from "@/components/staff/payment-reminder-button";
import { ResidentForm } from "@/components/staff/resident-form";
import { getPaymentBalance } from "@/lib/booking";

type ResidenceOption = { id: string; name: string };

type ResidentDetailProps = {
  listHref: string;
  reviewBasePath?: string;
  residences: ResidenceOption[];
  lockedResidenceId?: string | null;
  resident: {
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
    residenceId: string | null;
    nationalId?: string | null;
    nationalIdImageUrl?: string | null;
    studentId?: string | null;
    studentIdImageUrl?: string | null;
    hometown?: string | null;
    emergencyContactName?: string | null;
    emergencyContactPhone?: string | null;
    avatarUrl?: string | null;
    createdAt: Date;
    updatedAt: Date;
  };
  activeAllocation: {
    bookingId: string;
    amount: string;
    amountPaid?: string | null;
    paymentStatus?: "PENDING" | "SUCCESS" | "FAILED";
    residenceId?: string;
    bedSpaceId?: string;
    roomLabel: string;
    bedLabel: string;
    roomTypeName: string;
    reviewedAt: Date | null;
  } | null;
  upgradeOptions?: UpgradeBedOption[];
  bookingHistory: Array<{
    id: string;
    amount: string;
    amountPaid?: string | null;
    paymentStatus: "PENDING" | "SUCCESS" | "FAILED";
    paymentReference: string | null;
    expiresAt: Date;
    createdAt: Date;
    reviewedAt: Date | null;
    reviewNote: string | null;
    bedLabel: string;
    bedStatus: string;
    roomLabel: string;
    roomTypeName: string;
  }>;
};

const statusTone = {
  PENDING: "warn",
  SUCCESS: "ok",
  FAILED: "danger",
} as const;

const statusLabel = {
  PENDING: "Pending",
  SUCCESS: "Approved",
  FAILED: "Failed / rejected",
} as const;

export function ResidentDetail({
  listHref,
  reviewBasePath,
  residences,
  lockedResidenceId,
  resident,
  activeAllocation,
  upgradeOptions = [],
  bookingHistory,
}: ResidentDetailProps) {
  const allocationBalance = activeAllocation
    ? getPaymentBalance(activeAllocation.amount, activeAllocation.amountPaid)
    : null;

  return (
    <div className="space-y-8">
      <Link
        href={listHref}
        className="text-sm font-medium text-forest underline-offset-2 hover:underline"
      >
        Back to residents
      </Link>

      <SectionCard title="Profile">
        <div className="grid items-stretch gap-4 md:grid-cols-3">
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-cream md:col-span-1">
            <UserAvatar
              name={resident.fullName}
              imageUrl={resident.avatarUrl}
              fill="cover"
            />
          </div>
          <div className="relative flex flex-col justify-center rounded-2xl border border-ink/10 bg-white px-5 py-5 sm:px-6 md:col-span-2">
            <div className="absolute top-4 right-4 flex items-center gap-2">
              <CreateModal
                iconOnly
                icon="edit"
                label="Edit resident"
                title="Edit resident"
                description="Update contact details, IDs, campus, or password."
                size="lg"
              >
                <ResidentForm
                  mode="edit"
                  residences={residences}
                  lockedResidenceId={lockedResidenceId}
                  resident={resident}
                />
              </CreateModal>
              <DeletePersonButton
                kind="resident"
                id={resident.id}
                name={resident.fullName}
              />
            </div>
            <div className="space-y-2 border-b border-ink/10 pr-20 pb-5">
              <p className="font-display text-4xl leading-tight text-ink sm:text-5xl">
                {resident.fullName}
              </p>
              <p className="text-lg text-ink/60 sm:text-xl">
                {resident.email}
                {resident.phone ? ` · ${resident.phone}` : ""}
              </p>
            </div>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div className="space-y-1">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  Phone
                </dt>
                <dd className="font-medium text-ink">{resident.phone ?? "—"}</dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  Hometown
                </dt>
                <dd className="font-medium text-ink">
                  {resident.hometown ?? "—"}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  National ID
                </dt>
                <dd className="font-medium text-ink">
                  {resident.nationalId ?? "—"}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  Student ID
                </dt>
                <dd className="font-medium text-ink">
                  {resident.studentId ?? "—"}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  Emergency contact
                </dt>
                <dd className="font-medium text-ink">
                  {resident.emergencyContactName ||
                  resident.emergencyContactPhone
                    ? [
                        resident.emergencyContactName,
                        resident.emergencyContactPhone,
                      ]
                        .filter(Boolean)
                        .join(" · ")
                    : "—"}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  Registered
                </dt>
                <dd className="font-medium text-ink">
                  {resident.createdAt.toLocaleString()}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </SectionCard>

      {resident.nationalIdImageUrl || resident.studentIdImageUrl ? (
        <SectionCard title="ID documents">
          <DetailGrid
            fields={
              [
                ...(resident.nationalIdImageUrl
                  ? [
                      {
                        label: "National ID card",
                        value: (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={resident.nationalIdImageUrl}
                            alt="National ID card"
                            className="max-h-48 rounded-lg border border-ink/10 object-contain"
                          />
                        ),
                      } satisfies DetailField,
                    ]
                  : []),
                ...(resident.studentIdImageUrl
                  ? [
                      {
                        label: "Student ID card",
                        value: (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={resident.studentIdImageUrl}
                            alt="Student ID card"
                            className="max-h-48 rounded-lg border border-ink/10 object-contain"
                          />
                        ),
                      } satisfies DetailField,
                    ]
                  : []),
              ]
            }
          />
        </SectionCard>
      ) : null}

      <SectionCard title="Current allocation">
        {activeAllocation && allocationBalance ? (
          <div className="space-y-4">
            <div>
              <p className="font-medium text-ink">
                {activeAllocation.roomTypeName} · {activeAllocation.roomLabel}-
                {activeAllocation.bedLabel}
              </p>
              <p className="text-sm text-ink/55">
                {activeAllocation.reviewedAt
                  ? `Approved ${activeAllocation.reviewedAt.toLocaleString()}`
                  : "Approved"}
              </p>
            </div>
            <PaymentBalanceSummary
              amount={activeAllocation.amount}
              amountPaid={activeAllocation.amountPaid}
            />
            {reviewBasePath ? (
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={`${reviewBasePath}/${activeAllocation.bookingId}`}
                  className="text-sm font-medium text-forest underline-offset-2 hover:underline"
                >
                  Open booking
                </Link>
                <PaymentReminderButton
                  bookingId={activeAllocation.bookingId}
                  remaining={allocationBalance.remaining}
                />
              </div>
            ) : null}
            <BookingManagePanel
              bookingId={activeAllocation.bookingId}
              mode="staff"
              paymentStatus={activeAllocation.paymentStatus ?? "SUCCESS"}
              hasDeposit={Boolean(activeAllocation.amountPaid)}
              isOccupied
              currentAmount={activeAllocation.amount}
              amountPaid={activeAllocation.amountPaid}
              upgradeOptions={upgradeOptions}
              hideHeading
            />
          </div>
        ) : (
          <p className="text-sm text-ink/60">No occupied bed assigned.</p>
        )}
      </SectionCard>

      <SectionCard title="Booking history">
        <PortalTable
          rows={bookingHistory}
          rowKey={(row) => row.id}
          empty="No bookings yet."
          columns={[
            {
              key: "room",
              header: "Room",
              cell: (row) => (
                <div>
                  <p className="font-medium text-ink">
                    {row.roomTypeName} · {row.roomLabel}-{row.bedLabel}
                  </p>
                  <p className="text-xs text-ink/55">
                    {row.createdAt.toLocaleString()}
                    {row.paymentReference
                      ? ` · ref ${row.paymentReference}`
                      : ""}
                  </p>
                </div>
              ),
            },
            {
              key: "status",
              header: "Status",
              cell: (row) => (
                <StatusPill tone={statusTone[row.paymentStatus]}>
                  {statusLabel[row.paymentStatus]}
                </StatusPill>
              ),
            },
            {
              key: "balance",
              header: "Balance",
              cell: (row) => {
                const balance = getPaymentBalance(row.amount, row.amountPaid);
                return (
                  <div className="space-y-2">
                    <PaymentBalanceSummary
                      amount={row.amount}
                      amountPaid={row.amountPaid}
                      compact
                    />
                    {reviewBasePath &&
                    row.paymentStatus !== "FAILED" &&
                    balance.remaining > 0 ? (
                      <PaymentReminderButton
                        bookingId={row.id}
                        remaining={balance.remaining}
                      />
                    ) : null}
                  </div>
                );
              },
            },
            {
              key: "actions",
              header: "",
              className: "text-right",
              cell: (row) =>
                reviewBasePath ? (
                  <Link
                    href={`${reviewBasePath}/${row.id}`}
                    className="text-sm font-medium text-forest underline-offset-2 hover:underline"
                  >
                    Open
                  </Link>
                ) : null,
            },
          ]}
        />
      </SectionCard>
    </div>
  );
}
