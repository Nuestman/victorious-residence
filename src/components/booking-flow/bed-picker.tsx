"use client";

import { useActionState, useMemo, useState } from "react";

import { ActionStatus } from "@/components/admin/action-status";
import { SummaryRow } from "@/components/booking-flow/summary-row";
import { PortalIcon } from "@/components/portal-icons";
import { floorLabel, formatPublicPrice } from "@/lib/booking";
import {
  billingPeriodLabel,
  billingPeriodSuffix,
  type BillingPeriod,
} from "@/lib/settings";
import { startBookingAction } from "@/server/actions/booking-flow";
import type { BookingActionState } from "@/server/actions/bookings";
import type { BookableRoom } from "@/server/queries/booking-flow";

const initialState: BookingActionState = {};

const selectClass =
  "rounded-md border border-ink/15 bg-white px-3 py-2 text-sm text-ink";

export function BedPicker({
  rooms,
  initialBedId,
  minDepositGhs,
  billingPeriod,
}: {
  rooms: BookableRoom[];
  initialBedId?: string | null;
  minDepositGhs: number;
  billingPeriod: BillingPeriod;
}) {
  const [state, formAction, pending] = useActionState(
    startBookingAction,
    initialState,
  );
  const [floor, setFloor] = useState("");
  const [roomTypeId, setRoomTypeId] = useState("");
  const [selectedBedId, setSelectedBedId] = useState<string | null>(
    initialBedId ?? null,
  );

  const floors = useMemo(
    () =>
      Array.from(new Set(rooms.map((room) => room.floor))).sort(
        (a, b) => (a ?? -1) - (b ?? -1),
      ),
    [rooms],
  );
  const roomTypes = useMemo(() => {
    const seen = new Map<string, string>();
    for (const room of rooms) seen.set(room.roomTypeId, room.roomTypeName);
    return Array.from(seen, ([id, name]) => ({ id, name }));
  }, [rooms]);

  const visible = rooms.filter(
    (room) =>
      (floor === "" || String(room.floor) === floor) &&
      (roomTypeId === "" || room.roomTypeId === roomTypeId),
  );

  const selectedRoom = rooms.find((room) =>
    room.beds.some((bed) => bed.id === selectedBedId),
  );
  const selectedBed = selectedRoom?.beds.find(
    (bed) => bed.id === selectedBedId,
  );

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl text-ink">Available rooms</h2>
            <p className="text-sm text-ink/60">
              Tap an available bed to select it.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Filter by floor"
              value={floor}
              onChange={(event) => setFloor(event.target.value)}
              className={selectClass}
            >
              <option value="">All floors</option>
              {floors.map((value) => (
                <option key={String(value)} value={String(value)}>
                  {floorLabel(value)}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by room type"
              value={roomTypeId}
              onChange={(event) => setRoomTypeId(event.target.value)}
              className={selectClass}
            >
              <option value="">All room types</option>
              {roomTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {visible.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-ink/15 bg-white px-5 py-10 text-center text-sm text-ink/60">
            No rooms match these filters.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {visible.map((room) => {
              const available = room.beds.filter(
                (bed) => bed.status === "AVAILABLE",
              ).length;
              const isSelectedRoom = room.roomId === selectedRoom?.roomId;
              return (
                <article
                  key={room.roomId}
                  className={`flex flex-col rounded-2xl border bg-white p-5 transition ${
                    isSelectedRoom
                      ? "border-forest ring-1 ring-forest"
                      : "border-ink/10"
                  }`}
                >
                  <p className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                    {room.residenceName} · {floorLabel(room.floor)}
                  </p>
                  <h3 className="mt-1 font-display text-2xl text-ink">
                    Room {room.roomLabel}
                  </h3>
                  <p className="text-sm text-ink/60">{room.roomTypeName}</p>
                  <p
                    className={`mt-2 text-xs font-medium ${
                      available > 0 ? "text-forest" : "text-ink/45"
                    }`}
                  >
                    {available > 0
                      ? `${available} bed${available === 1 ? "" : "s"} available`
                      : "Fully booked"}
                  </p>

                  <p className="mt-4 text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
                    Choose your bed
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {room.beds.map((bed) => {
                      const isAvailable = bed.status === "AVAILABLE";
                      const isSelected = bed.id === selectedBedId;
                      return (
                        <button
                          key={bed.id}
                          type="button"
                          disabled={!isAvailable}
                          aria-pressed={isSelected}
                          onClick={() => setSelectedBedId(bed.id)}
                          className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-sm transition ${
                            isSelected
                              ? "border-forest bg-forest text-cream"
                              : isAvailable
                                ? "border-forest/25 bg-forest/5 text-ink hover:border-forest"
                                : "cursor-not-allowed border-ink/10 bg-ink/5 text-ink/40"
                          }`}
                        >
                          <span className="font-semibold">{bed.label}</span>
                          <span className="text-xs">
                            {isSelected
                              ? "Selected"
                              : isAvailable
                                ? "Available"
                                : "Booked"}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-auto flex items-end justify-between gap-2 border-t border-ink/10 pt-4">
                    <p>
                      <span className="font-display text-2xl text-ink">
                        {formatPublicPrice(room.pricePerBed)}
                      </span>
                      <span className="ml-1 text-xs text-ink/55">
                        {billingPeriodSuffix(billingPeriod)}
                      </span>
                    </p>
                    <span className="text-xs text-ink/55">
                      {room.capacity}-in-1
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-ink/60">
          <li className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-forest" /> Selected bed
          </li>
          <li className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full border border-forest/40 bg-forest/5" />{" "}
            Available
          </li>
          <li className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-ink/15" /> Already booked
          </li>
        </ul>

        {selectedRoom && selectedRoom.amenities.length > 0 ? (
          <div className="rounded-2xl border border-ink/10 bg-white p-5">
            <h3 className="font-semibold text-ink">
              The essentials, already included.
            </h3>
            <ul className="mt-3 grid gap-2 text-sm text-ink/70 sm:grid-cols-3">
              {selectedRoom.amenities.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <PortalIcon name="check" className="h-4 w-4 text-forest" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>

      <aside className="space-y-4 rounded-2xl border border-ink/10 bg-white p-5 lg:sticky lg:top-24">
        <div>
          <h2 className="font-display text-2xl text-ink">Your booking summary</h2>
          <p className="text-sm text-ink/55">A home for the year ahead.</p>
        </div>

        {selectedRoom && selectedBed ? (
          <div className="rounded-xl bg-forest/5 px-4 py-3">
            <p className="font-display text-xl text-forest">
              Room {selectedRoom.roomLabel} · Bed {selectedBed.label}
            </p>
            <p className="text-xs text-ink/60">
              {selectedRoom.roomTypeName} · {floorLabel(selectedRoom.floor)}
            </p>
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-ink/15 px-4 py-3 text-sm text-ink/55">
            No bed selected yet.
          </p>
        )}

        <dl className="divide-y divide-ink/5">
          <SummaryRow
            label="Hostel"
            value={selectedRoom?.residenceName ?? "—"}
          />
          <SummaryRow
            label="Room type"
            value={selectedRoom?.roomTypeName ?? "—"}
          />
          <SummaryRow
            label="Bed price"
            value={
              selectedRoom
                ? `${formatPublicPrice(selectedRoom.pricePerBed)} ${billingPeriodLabel(billingPeriod)}`
                : "—"
            }
          />
          <SummaryRow
            label="Minimum deposit"
            value={formatPublicPrice(minDepositGhs)}
          />
        </dl>

        <div className="flex items-baseline justify-between border-t border-ink/10 pt-4">
          <span className="font-semibold text-ink">Total due</span>
          <span className="font-display text-3xl text-ink">
            {selectedRoom ? formatPublicPrice(selectedRoom.pricePerBed) : "—"}
          </span>
        </div>

        <form action={formAction} className="space-y-3">
          <input type="hidden" name="bedSpaceId" value={selectedBedId ?? ""} />
          <ActionStatus error={state.error} />
          <button
            type="submit"
            disabled={!selectedBed || pending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-forest px-4 py-3 text-sm font-medium text-cream disabled:opacity-50"
          >
            {pending ? "Starting…" : "Continue to review"}
            <PortalIcon name="chevronRight" className="h-4 w-4" />
          </button>
        </form>

        <p className="text-xs text-ink/55">
          Your bed is reserved once a deposit of at least{" "}
          {formatPublicPrice(minDepositGhs)} is submitted. No
          hidden charges.
        </p>
      </aside>
    </div>
  );
}
