import type { BedSpaceStatus } from "@/server/db/schema";

type OccupancyBoardProps = {
  rooms: Array<{
    roomId: string;
    roomLabel: string;
    floor: number | null;
    roomTypeName: string;
    beds: Array<{
      id: string;
      label: string;
      status: BedSpaceStatus;
    }>;
  }>;
};

const statusStyles: Record<BedSpaceStatus, string> = {
  AVAILABLE: "border-emerald-200 bg-emerald-50 text-emerald-900",
  PENDING_PAYMENT: "border-amber-200 bg-amber-50 text-amber-950",
  OCCUPIED: "border-ink/15 bg-cream text-ink/80",
};

export function OccupancyBoard({ rooms }: OccupancyBoardProps) {
  if (rooms.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-ink/15 bg-white px-5 py-10 text-center text-sm text-ink/60">
        No rooms match these filters. Clear filters or provision rooms to
        populate this board.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 text-xs">
        <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-emerald-900">
          Available
        </span>
        <span className="rounded-md border border-amber-200 bg-amber-50 px-2 py-1 text-amber-950">
          Pending payment
        </span>
        <span className="rounded-md border border-ink/15 bg-cream px-2 py-1 text-ink/70">
          Occupied
        </span>
      </div>

      <ul className="grid gap-3 lg:grid-cols-2">
        {rooms.map((room) => (
          <li
            key={room.roomId}
            className="rounded-xl border border-ink/10 bg-white px-4 py-4"
          >
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p className="font-medium text-ink">{room.roomLabel}</p>
                <p className="text-sm text-ink/55">
                  {room.roomTypeName}
                  {room.floor != null ? ` · Floor ${room.floor}` : null}
                </p>
              </div>
              <p className="text-sm text-ink/55">
                {room.beds.length} bed
                {room.beds.length === 1 ? "" : "s"}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {room.beds.map((bed) => (
                <span
                  key={bed.id}
                  className={`rounded-md border px-2.5 py-1 text-sm font-medium ${statusStyles[bed.status]}`}
                  title={bed.status}
                >
                  {bed.label}
                </span>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
