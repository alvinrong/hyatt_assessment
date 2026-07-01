import type { Ticket } from "./types";

/**
 * Filters tickets by a free-text search term, matching against the Subject and
 * Requester fields (case-insensitive). An empty/undefined term returns all
 * tickets. This is the single matching rule shared by the Lambda handler and
 * the frontend mock so their behaviour stays identical.
 */
export function searchTickets(tickets: Ticket[], search?: string): Ticket[] {
  const term = search?.trim().toLowerCase();
  if (!term) return tickets;

  return tickets.filter(
    (ticket) =>
      ticket.subject.toLowerCase().includes(term) ||
      ticket.requester.toLowerCase().includes(term),
  );
}
