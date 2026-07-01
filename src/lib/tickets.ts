import type { Ticket, TicketPriority, TicketStatus } from "@shared/types";

export type StatusFilter = TicketStatus | "all";

export type SortField = "createdDate" | "priority";
export type SortDirection = "asc" | "desc";

export interface SortState {
  field: SortField;
  direction: SortDirection;
}

/** Rank used to sort by priority severity (higher = more severe). */
const PRIORITY_RANK: Record<TicketPriority, number> = {
  Low: 0,
  Medium: 1,
  High: 2,
  Urgent: 3,
};

/**
 * Applies the client-side status filter and sort.
 *
 * Search is handled server-side via `getTickets(search)`; status filtering and
 * sorting operate on the already-fetched result set, which keeps the UI snappy
 * and avoids extra round-trips for purely presentational changes.
 */
export function applyStatusAndSort(
  tickets: Ticket[],
  statusFilter: StatusFilter,
  sort: SortState,
): Ticket[] {
  const filtered =
    statusFilter === "all"
      ? tickets
      : tickets.filter((t) => t.status === statusFilter);

  const sorted = [...filtered].sort((a, b) => {
    let comparison: number;
    if (sort.field === "priority") {
      comparison = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
    } else {
      comparison =
        new Date(a.createdDate).getTime() - new Date(b.createdDate).getTime();
    }
    return sort.direction === "asc" ? comparison : -comparison;
  });

  return sorted;
}
