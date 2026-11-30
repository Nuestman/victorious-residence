type RoomTypeOption = { id: string; name: string };

type RoomInventoryFiltersProps = {
  tab: "types" | "provision" | "occupancy";
  roomTypes?: RoomTypeOption[];
  floors?: number[];
  capacities?: number[];
  typeId?: string;
  floor?: string;
  status?: string;
  bedStatus?: string;
  capacity?: string;
  q?: string;
};

export function RoomInventoryFilters({
  tab,
  roomTypes = [],
  floors = [],
  capacities = [],
  typeId,
  floor,
  status,
  bedStatus,
  capacity,
  q,
}: RoomInventoryFiltersProps) {
  const clearHref = `/admin/rooms?tab=${tab}`;

  return (
    <form
      method="get"
      className="flex flex-wrap items-end gap-3 rounded-xl border border-ink/10 bg-cream/40 p-4"
    >
      <input type="hidden" name="tab" value={tab} />

      <label className="min-w-[12rem] flex-[2_1_14rem] space-y-1.5">
        <span className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
          Search
        </span>
        <input
          name="q"
          defaultValue={q ?? ""}
          placeholder={tab === "types" ? "Type name…" : "Room label…"}
          className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-sm text-ink"
        />
      </label>

      {tab === "types" ? (
        <label className="min-w-[9rem] flex-[1_1_9rem] space-y-1.5">
          <span className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
            Layout
          </span>
          <select
            name="capacity"
            defaultValue={capacity ?? ""}
            className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-sm text-ink"
          >
            <option value="">All layouts</option>
            {capacities.map((value) => (
              <option key={value} value={String(value)}>
                {value}-in-1
              </option>
            ))}
          </select>
        </label>
      ) : (
        <label className="min-w-[9rem] flex-[1_1_9rem] space-y-1.5">
          <span className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
            Room type
          </span>
          <select
            name="type"
            defaultValue={typeId ?? ""}
            className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-sm text-ink"
          >
            <option value="">All types</option>
            {roomTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>
        </label>
      )}

      {tab === "types" ? null : (
        <label className="min-w-[8rem] flex-[1_1_8rem] space-y-1.5">
          <span className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
            Floor
          </span>
          <select
            name="floor"
            defaultValue={floor ?? ""}
            className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-sm text-ink"
          >
            <option value="">All floors</option>
            <option value="none">No floor set</option>
            {floors.map((value) => (
              <option key={value} value={String(value)}>
                Floor {value}
              </option>
            ))}
          </select>
        </label>
      )}

      {tab === "occupancy" ? (
        <label className="min-w-[9rem] flex-[1_1_9rem] space-y-1.5">
          <span className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
            Bed status
          </span>
          <select
            name="bedStatus"
            defaultValue={bedStatus ?? ""}
            className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-sm text-ink"
          >
            <option value="">Any</option>
            <option value="AVAILABLE">Available</option>
            <option value="PENDING_PAYMENT">Pending payment</option>
            <option value="OCCUPIED">Occupied</option>
          </select>
        </label>
      ) : (
        <label className="min-w-[8rem] flex-[1_1_8rem] space-y-1.5">
          <span className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
            Status
          </span>
          <select
            name="status"
            defaultValue={status ?? ""}
            className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-sm text-ink"
          >
            <option value="">All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          className="rounded-md bg-forest px-4 py-2 text-sm font-medium text-cream"
        >
          Filter
        </button>
        <a
          href={clearHref}
          className="rounded-md border border-ink/15 bg-white px-4 py-2 text-sm font-medium text-ink"
        >
          Clear
        </a>
      </div>
    </form>
  );
}
