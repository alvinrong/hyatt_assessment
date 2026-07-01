import type { TicketPriority, TicketStatus } from "@shared/types";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<TicketStatus, string> = {
  Open: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  "In Progress":
    "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  Resolved:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  Closed: "bg-neutral-200 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300",
};

const PRIORITY_STYLES: Record<TicketPriority, string> = {
  Low: "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300",
  Medium: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  High: "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
  Urgent: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
};

export function StatusBadge({ status }: { status: TicketStatus }) {
  return (
    <Badge
      variant="secondary"
      className={cn("border-transparent", STATUS_STYLES[status])}
    >
      {status}
    </Badge>
  );
}

export function PriorityBadge({ priority }: { priority: TicketPriority }) {
  return (
    <Badge
      variant="secondary"
      className={cn("border-transparent", PRIORITY_STYLES[priority])}
    >
      {priority}
    </Badge>
  );
}
