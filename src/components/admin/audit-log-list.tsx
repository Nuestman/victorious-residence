import Link from "next/link";

import { PortalTable } from "@/components/portal";
import { formatDateTime } from "@/lib/dates";
import type { DatePrefs } from "@/lib/settings";
import { auditActionLabel } from "@/server/audit";

type AuditRow = {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata: Record<string, unknown> | null;
  createdAt: Date;
  actorId: string | null;
  actorName: string | null;
  actorEmail: string | null;
  actorRole: string | null;
};

type AuditLogListProps = {
  rows: AuditRow[];
  total: number;
  limit: number;
  offset: number;
  filters: {
    q?: string;
    entityType?: string;
    action?: string;
  };
  datePrefs: DatePrefs;
};

function metadataPreview(metadata: Record<string, unknown> | null): string {
  if (!metadata || Object.keys(metadata).length === 0) {
    return "—";
  }
  try {
    const json = JSON.stringify(metadata);
    return json.length > 80 ? `${json.slice(0, 77)}…` : json;
  } catch {
    return "—";
  }
}

function buildPageHref(
  filters: AuditLogListProps["filters"],
  nextOffset: number,
): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.entityType) params.set("entityType", filters.entityType);
  if (filters.action) params.set("action", filters.action);
  if (nextOffset > 0) params.set("offset", String(nextOffset));
  const qs = params.toString();
  return qs ? `/admin/audit?${qs}` : "/admin/audit";
}

export function AuditLogList({
  rows,
  total,
  limit,
  offset,
  filters,
  datePrefs,
}: AuditLogListProps) {
  const from = total === 0 ? 0 : offset + 1;
  const to = Math.min(offset + limit, total);
  const prevOffset = Math.max(offset - limit, 0);
  const nextOffset = offset + limit;
  const hasPrev = offset > 0;
  const hasNext = nextOffset < total;

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink/55">
        Showing {from}–{to} of {total}
      </p>
      <PortalTable
        rows={rows}
        rowKey={(row) => row.id}
        empty="No audit events match these filters."
        columns={[
          {
            key: "event",
            header: "Event",
            cell: (row) => (
              <div>
                <p className="font-medium text-ink">
                  {auditActionLabel(row.action)}
                </p>
                <p className="font-mono text-xs text-ink/45">{row.action}</p>
              </div>
            ),
          },
          {
            key: "actor",
            header: "Actor",
            cell: (row) => (
              <div>
                <p className="text-ink/80">
                  {row.actorName
                    ? `${row.actorName}${row.actorRole ? ` (${row.actorRole})` : ""}`
                    : "System"}
                </p>
                {row.actorEmail ? (
                  <p className="text-xs text-ink/55">{row.actorEmail}</p>
                ) : null}
              </div>
            ),
          },
          {
            key: "entity",
            header: "Entity",
            cell: (row) => (
              <div>
                <p className="text-ink/80">{row.entityType}</p>
                <code className="text-xs text-ink/45">{row.entityId}</code>
              </div>
            ),
          },
          {
            key: "when",
            header: "When",
            cell: (row) => (
              <time
                className="whitespace-nowrap text-ink/70"
                dateTime={row.createdAt.toISOString()}
              >
                {formatDateTime(row.createdAt, datePrefs)}
              </time>
            ),
          },
          {
            key: "meta",
            header: "Details",
            cell: (row) => (
              <p className="max-w-[14rem] truncate font-mono text-xs text-ink/45">
                {metadataPreview(row.metadata)}
              </p>
            ),
          },
        ]}
      />
      <div className="flex flex-wrap gap-2">
        {hasPrev ? (
          <Link
            href={buildPageHref(filters, prevOffset)}
            className="rounded-md border border-ink/15 px-3 py-1.5 text-sm font-medium text-ink hover:bg-cream"
          >
            Previous
          </Link>
        ) : null}
        {hasNext ? (
          <Link
            href={buildPageHref(filters, nextOffset)}
            className="rounded-md border border-ink/15 px-3 py-1.5 text-sm font-medium text-ink hover:bg-cream"
          >
            Next
          </Link>
        ) : null}
      </div>
    </div>
  );
}
