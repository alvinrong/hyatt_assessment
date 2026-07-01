import { useMemo, useState } from "react";

import type { Ticket } from "@shared/types";
import { isUsingMock, setSimulatedError } from "@/api/tickets";
import { useTickets } from "@/hooks/useTickets";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import {
  applyStatusAndSort,
  type SortField,
  type SortState,
  type StatusFilter,
} from "@/lib/tickets";

import { TicketDetailsDialog } from "./TicketDetailsDialog";
import { TicketsTable } from "./TicketsTable";
import { TicketsToolbar } from "./TicketsToolbar";
import {
  TicketsEmpty,
  TicketsError,
  TicketsTableSkeleton,
} from "./TicketsStates";

export function TicketsPage() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sort, setSort] = useState<SortState>({
    field: "createdDate",
    direction: "desc",
  });

  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const [simulateError, setSimulateErrorState] = useState(false);

  const query = useTickets(debouncedSearch);

  // Status filter + sort are applied client-side on the fetched result set.
  const visibleTickets = useMemo(
    () => applyStatusAndSort(query.data ?? [], statusFilter, sort),
    [query.data, statusFilter, sort],
  );

  function handleSortChange(field: SortField) {
    setSort((prev) =>
      prev.field === field
        ? { field, direction: prev.direction === "asc" ? "desc" : "asc" }
        : // New column: created date defaults to newest-first, priority to highest-first.
          { field, direction: "desc" },
    );
  }

  function handleSelectTicket(ticket: Ticket) {
    setSelectedTicket(ticket);
    setDetailsOpen(true);
  }

  function handleToggleSimulateError(next: boolean) {
    setSimulateErrorState(next);
    setSimulatedError(next);
    query.refetch();
  }

  const hasActiveFilters =
    debouncedSearch.trim() !== "" || statusFilter !== "all";

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <header className="mb-6 flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Support Tickets
        </h1>
        <p className="text-muted-foreground text-sm">
          Search, filter, and triage incoming customer support requests.
        </p>
      </header>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <TicketsToolbar
          search={search}
          onSearchChange={setSearch}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
        />

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          {!query.isPending && !query.isError && (
            <span className="text-muted-foreground text-sm whitespace-nowrap">
              {visibleTickets.length}{" "}
              {visibleTickets.length === 1 ? "ticket" : "tickets"}
            </span>
          )}
          {isUsingMock && (
            <label className="text-muted-foreground flex items-center gap-1.5 text-xs select-none">
              <input
                type="checkbox"
                checked={simulateError}
                onChange={(e) => handleToggleSimulateError(e.target.checked)}
                className="accent-destructive size-3.5"
              />
              Simulate error
            </label>
          )}
        </div>
      </div>

      {query.isPending ? (
        <TicketsTableSkeleton />
      ) : query.isError ? (
        <TicketsError
          message={
            query.error instanceof Error ? query.error.message : undefined
          }
          onRetry={() => query.refetch()}
        />
      ) : visibleTickets.length === 0 ? (
        <TicketsEmpty hasFilters={hasActiveFilters} />
      ) : (
        <TicketsTable
          tickets={visibleTickets}
          sort={sort}
          onSortChange={handleSortChange}
          onSelectTicket={handleSelectTicket}
          isFetching={query.isFetching}
        />
      )}

      <TicketDetailsDialog
        ticket={selectedTicket}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
      />
    </div>
  );
}
