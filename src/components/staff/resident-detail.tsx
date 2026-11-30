import { BookingManagePanel } from "@/components/booking/booking-manage-panel";
import type { UpgradeBedOption } from "@/components/booking/upgrade-booking-form";
import {
  CreateModal,
  DetailGrid,
  type DetailField,
  PortalIconLink,
  PortalTable,
  SectionCard,
  StatusPill,
} from "@/components/portal";
import { UserAvatar } from "@/components/site/user-avatar";
import { DeletePersonButton } from "@/components/staff/delete-person-button";
import { PaymentBalanceSummary } from "@/components/staff/payment-balance-summary";
import { PaymentReminderButton } from "@/components/staff/payment-reminder-button";
import { ResidentForm } from "@/components/staff/resident-form";
import {
  getBookingStatusDisplay,
  getPaymentBalance,
  type BookingClosedReason,
} from "@/lib/booking";
import { formatDateTime } from "@/lib/dates";
import type { DatePrefs } from "@/lib/settings";
import type { UniversityOption } from "@/server/queries/universities";

type ResidenceOption = { id: string; name: string };

type ResidentDetailProps = {
  bookingBasePath?: string;
  residences: ResidenceOption[];
  universities: UniversityOption[];
  lockedResidenceId?: string | null;
  resident: {
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
    residenceId: string | null;
    residenceName?: string | null;
    universityId?: string | null;
    universityName?: string | null;
    universityShortName?: string | null;
    universityCampusId?: string | null;
    universityCampusName?: string | null;
    universityCampusTown?: string | null;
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
    receiptUrl?: string | null;
    closedReason?: BookingClosedReason | null;
    expiresAt: Date;
    createdAt: Date;
    reviewedAt: Date | null;
    reviewNote: string | null;
    bedSpaceId?: string;
    residenceId?: string;
    bedLabel: string;
    bedStatus: string;
    roomLabel: string;
    roomTypeName: string;
  }>;
  datePrefs: DatePrefs;
};

export function ResidentDetail({
  bookingBasePath,
  residences,
  universities,
  lockedResidenceId,
  resident,
  activeAllocation,
  upgradeOptions = [],
  bookingHistory,
  datePrefs,
}: ResidentDetailProps) {
  const allocationBalance = activeAllocation
    ? getPaymentBalance(activeAllocation.amount, activeAllocation.amountPaid)
    : null;

  const schoolLabel = resident.universityShortName
    ? `${resident.universityShortName} — ${resident.universityName}`
    : (resident.universityName ?? null);
  const campusLabel = resident.universityCampusName
    ? resident.universityCampusTown
      ? `${resident.universityCampusName} (${resident.universityCampusTown})`
      : resident.universityCampusName
    : null;

  const pendingBooking = bookingHistory.find(
    (row) => row.paymentStatus === "PENDING",
  );
  const manageableBooking = activeAllocation
    ? {
        bookingId: activeAllocation.bookingId,
        amount: activeAllocation.amount,
        amountPaid: activeAllocation.amountPaid,
        paymentStatus: activeAllocation.paymentStatus ?? ("SUCCESS" as const),
        hasDeposit: Boolean(activeAllocation.amountPaid),
        isOccupied: true,
        roomSummary: `${activeAllocation.roomTypeName} · ${activeAllocation.roomLabel}-${activeAllocation.bedLabel}`,
      }
    : pendingBooking
      ? {
          bookingId: pendingBooking.id,
          amount: pendingBooking.amount,
          amountPaid: pendingBooking.amountPaid,
          paymentStatus: pendingBooking.paymentStatus,
          hasDeposit: Boolean(
            pendingBooking.receiptUrl || pendingBooking.amountPaid,
          ),
          isOccupied: pendingBooking.bedStatus === "OCCUPIED",
          roomSummary: `${pendingBooking.roomTypeName} · ${pendingBooking.roomLabel}-${pendingBooking.bedLabel}`,
        }
      : null;

  return (
    <div className="space-y-8">
      <SectionCard>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
          <div className="relative mx-auto aspect-square w-full max-w-md shrink-0 overflow-hidden rounded-2xl bg-cream sm:mx-0 lg:w-80 lg:max-w-none xl:w-96">
            <UserAvatar
              name={resident.fullName}
              imageUrl={resident.avatarUrl}
              fill="cover"
            />
          </div>
          <div className="relative min-w-0 flex-1 rounded-2xl border border-ink/10 bg-white px-5 py-5 sm:px-6">
            <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
              <CreateModal
                iconOnly
                icon="edit"
                label="Edit resident"
                title="Edit resident"
                description="Update contact details, school, hostel, or password."
                size="lg"
              >
                <ResidentForm
                  mode="edit"
                  residences={residences}
                  universities={universities}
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
              <h2 className="font-display text-3xl leading-tight break-words text-ink sm:text-4xl lg:text-5xl">
                {resident.fullName}
              </h2>
              <p className="text-base break-words text-ink/60 sm:text-lg lg:text-xl">
                {resident.email}
                {resident.phone ? ` · ${resident.phone}` : ""}
              </p>
            </div>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div className="space-y-1">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  Hostel
                </dt>
                <dd className="font-medium break-words text-ink">
                  {resident.residenceName ?? "—"}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  Phone
                </dt>
                <dd className="font-medium text-ink">{resident.phone ?? "—"}</dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  School / university
                </dt>
                <dd className="font-medium break-words text-ink">
                  {schoolLabel ?? "—"}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  University campus
                </dt>
                <dd className="font-medium break-words text-ink">
                  {campusLabel ?? "—"}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  Hometown
                </dt>
                <dd className="font-medium break-words text-ink">
                  {resident.hometown ?? "—"}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  National ID
                </dt>
                <dd className="font-medium break-words text-ink">
                  {resident.nationalId ?? "—"}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  Student ID
                </dt>
                <dd className="font-medium break-words text-ink">
                  {resident.studentId ?? "—"}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  Emergency contact
                </dt>
                <dd className="font-medium break-words text-ink">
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
              <div className="space-y-1 sm:col-span-2">
                <dt className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                  Registered
                </dt>
                <dd className="font-medium text-ink">
                  {formatDateTime(resident.createdAt, datePrefs)}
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
                  ? `Approved ${formatDateTime(activeAllocation.reviewedAt, datePrefs)}`
                  : "Approved"}
              </p>
            </div>
            <PaymentBalanceSummary
              amount={activeAllocation.amount}
              amountPaid={activeAllocation.amountPaid}
            />
            {bookingBasePath ? (
              <div className="flex flex-wrap items-center gap-3">
                <PortalIconLink
                  href={`${bookingBasePath}/${activeAllocation.bookingId}`}
                  label="Open booking"
                  icon="view"
                />
                <PaymentReminderButton
                  bookingId={activeAllocation.bookingId}
                  remaining={allocationBalance.remaining}
                />
              </div>
            ) : null}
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
                    {formatDateTime(row.createdAt, datePrefs)}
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
              cell: (row) => {
                const status = getBookingStatusDisplay({
                  paymentStatus: row.paymentStatus,
                  closedReason: row.closedReason,
                  reviewNote: row.reviewNote,
                  hasDepositProof: Boolean(row.receiptUrl),
                });
                return (
                  <StatusPill tone={status.tone}>{status.label}</StatusPill>
                );
              },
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
                    {bookingBasePath &&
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
                bookingBasePath ? (
                  <PortalIconLink
                    href={`${bookingBasePath}/${row.id}`}
                    label={`Open booking ${row.roomLabel}-${row.bedLabel}`}
                    icon="view"
                  />
                ) : null,
            },
          ]}
        />
      </SectionCard>

      {manageableBooking && bookingBasePath ? (
        <SectionCard
          title="Manage booking"
          description={manageableBooking.roomSummary}
        >
          <BookingManagePanel
            bookingId={manageableBooking.bookingId}
            mode="staff"
            paymentStatus={manageableBooking.paymentStatus}
            hasDeposit={manageableBooking.hasDeposit}
            isOccupied={manageableBooking.isOccupied}
            currentAmount={manageableBooking.amount}
            amountPaid={manageableBooking.amountPaid}
            upgradeOptions={upgradeOptions}
            hideHeading
          />
        </SectionCard>
      ) : null}
    </div>
  );
}
