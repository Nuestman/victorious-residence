import { CancelBookingForm } from "@/components/booking/cancel-booking-form";
import {
  UpgradeBookingForm,
  type UpgradeBedOption,
} from "@/components/booking/upgrade-booking-form";

type BookingManagePanelProps = {
  bookingId: string;
  mode: "resident" | "staff";
  paymentStatus: "PENDING" | "SUCCESS" | "FAILED";
  hasDeposit: boolean;
  isOccupied: boolean;
  currentAmount: string;
  amountPaid?: string | null;
  upgradeOptions: UpgradeBedOption[];
  /** When true, omit the panel heading (e.g. already wrapped in SectionCard). */
  hideHeading?: boolean;
};

export function BookingManagePanel({
  bookingId,
  mode,
  paymentStatus,
  hasDeposit,
  isOccupied,
  currentAmount,
  amountPaid,
  upgradeOptions,
  hideHeading = false,
}: BookingManagePanelProps) {
  if (paymentStatus === "FAILED") {
    return null;
  }

  return (
    <div className="space-y-4">
      {hideHeading ? null : (
        <div>
          <h2 className="font-display text-2xl text-ink">
            {mode === "staff" ? "Manage booking" : "Manage your booking"}
          </h2>
          <p className="mt-1 text-sm text-ink/65">
            Cancel to release the bed, or move to another available room on this
            hostel.
          </p>
        </div>
      )}
      {hideHeading ? (
        <p className="text-sm text-ink/65">
          Cancel to release the bed, or move to another available room on this
          hostel.
        </p>
      ) : null}
      <div className="grid gap-4 lg:grid-cols-2">
        <UpgradeBookingForm
          bookingId={bookingId}
          mode={mode}
          currentAmount={currentAmount}
          amountPaid={amountPaid}
          options={upgradeOptions}
        />
        <CancelBookingForm
          bookingId={bookingId}
          mode={mode}
          hasDeposit={hasDeposit}
          isOccupied={isOccupied}
        />
      </div>
    </div>
  );
}
