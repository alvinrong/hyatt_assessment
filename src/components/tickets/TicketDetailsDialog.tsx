import type { Ticket } from "@shared/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDateTime } from "@/lib/format";

import { PriorityBadge, StatusBadge } from "./TicketBadges";

interface TicketDetailsDialogProps {
  ticket: Ticket | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TicketDetailsDialog({
  ticket,
  open,
  onOpenChange,
}: TicketDetailsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {ticket && (
          <>
            <DialogHeader>
              <p className="text-muted-foreground font-mono text-xs">
                {ticket.id}
              </p>
              <DialogTitle className="text-balance">
                {ticket.subject}
              </DialogTitle>
              <DialogDescription className="sr-only">
                Ticket details for {ticket.id}
              </DialogDescription>
            </DialogHeader>

            <dl className="grid grid-cols-2 gap-4 text-sm">
              <Field label="Requester">{ticket.requester}</Field>
              <Field label="Created">
                {formatDateTime(ticket.createdDate)}
              </Field>
              <Field label="Status">
                <StatusBadge status={ticket.status} />
              </Field>
              <Field label="Priority">
                <PriorityBadge priority={ticket.priority} />
              </Field>
            </dl>

            <div className="space-y-1.5">
              <p className="text-muted-foreground text-sm font-medium">
                Description
              </p>
              <p className="text-sm leading-relaxed">{ticket.description}</p>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <dt className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
        {label}
      </dt>
      <dd className="flex items-center">{children}</dd>
    </div>
  );
}
