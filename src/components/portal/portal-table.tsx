import type { ReactNode } from "react";

export type PortalTableColumn<T> = {
  key: string;
  header: string;
  className?: string;
  cell: (row: T) => ReactNode;
};

type PortalTableProps<T> = {
  columns: PortalTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  empty: string;
};

export function PortalTable<T>({
  columns,
  rows,
  rowKey,
  empty,
}: PortalTableProps<T>) {
  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-ink/15 bg-white px-5 py-12 text-center text-sm text-ink/60">
        {empty}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-ink/10 bg-white">
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-ink/10 bg-cream/70 text-xs tracking-wide text-ink/55 uppercase">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={`px-4 py-3 font-semibold ${column.className ?? ""}`}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/8">
            {rows.map((row) => (
              <tr key={rowKey(row)} className="hover:bg-cream/40">
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={`px-4 py-3 align-middle text-ink ${column.className ?? ""}`}
                  >
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
