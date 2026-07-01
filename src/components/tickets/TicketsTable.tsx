import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";

import type { Ticket } from "@shared/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/format";
import type { SortField, SortState } from "@/lib/tickets";

import { PriorityBadge, StatusBadge } from "./TicketBadges";

interface TicketsTableProps {
  tickets: Ticket[];
  sort: SortState;
  onSortChange: (field: SortField) => void;
  onSelectTicket: (ticket: Ticket) => void;
  /** Dim the table slightly while a background refetch is in flight. */
  isFetching?: boolean;
}

export function TicketsTable({
  tickets,
  sort,
  onSortChange,
  onSelectTicket,
  isFetching,
}: TicketsTableProps) {
  return (
    <div
      className={cn(
        "rounded-lg border transition-opacity",
        isFetching && "opacity-60",
      )}
    >
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40 hover:bg-muted/40">
            <TableHead className="w-[110px]">ID</TableHead>
            <TableHead className="min-w-[220px]">Subject</TableHead>
            <TableHead>Requester</TableHead>
            <TableHead>Status</TableHead>
            <SortableHead
              label="Priority"
              field="priority"
              sort={sort}
              onSortChange={onSortChange}
            />
            <SortableHead
              label="Created"
              field="createdDate"
              sort={sort}
              onSortChange={onSortChange}
            />
          </TableRow>
        </TableHeader>
        <TableBody>
          {tickets.map((ticket) => (
            <TableRow
              key={ticket.id}
              onClick={() => onSelectTicket(ticket)}
              tabIndex={0}
              role="button"
              aria-label={`View details for ${ticket.id}: ${ticket.subject}`}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectTicket(ticket);
                }
              }}
              className="cursor-pointer focus-visible:outline-none focus-visible:ring-[2px] focus-visible:ring-ring/50"
            >
              <TableCell className="text-muted-foreground font-mono text-xs">
                {ticket.id}
              </TableCell>
              <TableCell className="max-w-[360px] truncate font-medium whitespace-normal">
                {ticket.subject}
              </TableCell>
              <TableCell>{ticket.requester}</TableCell>
              <TableCell>
                <StatusBadge status={ticket.status} />
              </TableCell>
              <TableCell>
                <PriorityBadge priority={ticket.priority} />
              </TableCell>
              <TableCell className="text-muted-foreground whitespace-nowrap">
                {formatDate(ticket.createdDate)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function SortableHead({
  label,
  field,
  sort,
  onSortChange,
}: {
  label: string;
  field: SortField;
  sort: SortState;
  onSortChange: (field: SortField) => void;
}) {
  const active = sort.field === field;
  return (
    <TableHead>
      <button
        type="button"
        onClick={() => onSortChange(field)}
        className="text-muted-foreground hover:text-foreground -ml-1 inline-flex items-center gap-1 rounded-sm px-1 font-medium"
        aria-label={`Sort by ${label}`}
      >
        {label}
        {!active ? (
          <ChevronsUpDown className="size-3.5 opacity-50" />
        ) : sort.direction === "asc" ? (
          <ArrowUp className="size-3.5" />
        ) : (
          <ArrowDown className="size-3.5" />
        )}
      </button>
    </TableHead>
  );
}
