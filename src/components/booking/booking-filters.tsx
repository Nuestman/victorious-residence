import { BOOKING_STATUS_FILTER_OPTIONS } from "@/lib/booking-filters";

type BookingFiltersProps = {
  basePath: "/admin/bookings" | "/manager/bookings" | "/resident/bookings";
  q?: string;
  status?: string;
  /** Staff portals search residents; resident portal searches rooms. */
  searchPlaceholder?: string;
};

export function BookingFilters({
  basePath,
  q,
  status,
  searchPlaceholder = "Name, email, room, or reference…",
}: BookingFiltersProps) {
  return (
    <form
      method="get"
      className="flex flex-wrap items-end gap-3 rounded-xl border border-ink/10 bg-cream/40 p-4"
    >
      <label className="min-w-[12rem] flex-[2_1_14rem] space-y-1.5">
        <span className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
          Search
        </span>
        <input
          name="q"
          defaultValue={q ?? ""}
          placeholder={searchPlaceholder}
          className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-sm text-ink"
        />
      </label>

      <label className="min-w-[10rem] flex-[1_1_10rem] space-y-1.5">
        <span className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
          Status
        </span>
        <select
          name="status"
          defaultValue={status ?? ""}
          className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-sm text-ink"
        >
          {BOOKING_STATUS_FILTER_OPTIONS.map((option) => (
            <option key={option.value || "all"} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          className="rounded-md bg-forest px-4 py-2 text-sm font-medium text-cream"
        >
          Filter
        </button>
        <a
          href={basePath}
          className="rounded-md border border-ink/15 bg-white px-4 py-2 text-sm font-medium text-ink"
        >
          Clear
        </a>
      </div>
    </form>
  );
}
