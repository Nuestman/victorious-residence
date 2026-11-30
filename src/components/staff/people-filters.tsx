type PeopleFiltersProps = {
  basePath: "/admin/people" | "/manager/people";
  tab: "residents" | "staff" | "admins";
  q?: string;
  allocation?: string;
  bookings?: string;
  role?: string;
  /** When false, hide role filter (manager staff tab is STAFF-only). */
  showRoleFilter?: boolean;
};

export function PeopleFilters({
  basePath,
  tab,
  q,
  allocation,
  bookings,
  role,
  showRoleFilter = true,
}: PeopleFiltersProps) {
  const clearHref = `${basePath}?tab=${tab}`;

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
          placeholder="Name, email, or phone…"
          className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-sm text-ink"
        />
      </label>

      {tab === "residents" ? (
        <>
          <label className="min-w-[9rem] flex-[1_1_9rem] space-y-1.5">
            <span className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
              Allocation
            </span>
            <select
              name="allocation"
              defaultValue={allocation ?? ""}
              className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-sm text-ink"
            >
              <option value="">All</option>
              <option value="allocated">Allocated</option>
              <option value="none">No bed</option>
            </select>
          </label>

          <label className="min-w-[9rem] flex-[1_1_9rem] space-y-1.5">
            <span className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
              Bookings
            </span>
            <select
              name="bookings"
              defaultValue={bookings ?? ""}
              className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-sm text-ink"
            >
              <option value="">All</option>
              <option value="pending">Has pending</option>
              <option value="any">Has bookings</option>
              <option value="none">No bookings</option>
            </select>
          </label>
        </>
      ) : showRoleFilter ? (
        <label className="min-w-[9rem] flex-[1_1_9rem] space-y-1.5">
          <span className="text-xs font-semibold tracking-[0.12em] text-ink/45 uppercase">
            Role
          </span>
          <select
            name="role"
            defaultValue={role ?? ""}
            className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-sm text-ink"
          >
            <option value="">All roles</option>
            <option value="MANAGER">Manager</option>
            <option value="STAFF">Staff</option>
          </select>
        </label>
      ) : null}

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
