import type { Ticket } from "@shared/types";
import { TICKETS } from "@shared/fixtures";
import { searchTickets } from "@shared/search";

/**
 * API abstraction for ticket data.
 *
 * The UI only ever talks to `getTickets()` — it never imports the fixture or
 * touches `fetch` directly. That keeps the data source swappable:
 *
 *  - If `VITE_API_URL` is configured, we call the real backend
 *    (`GET {VITE_API_URL}/tickets?search=<term>`), which is served by the
 *    Lambda handler in `backend/handler.ts`.
 *  - Otherwise we fall back to an in-browser mock that mimics the same endpoint
 *    (latency + identical search semantics) so the app runs standalone for this
 *    exercise.
 */

const API_URL = import.meta.env.VITE_API_URL as string | undefined;

/** Shape returned by the backend endpoint. */
interface TicketsResponse {
  data: Ticket[];
  meta: { total: number; search: string | null };
}

/**
 * Dev-only switch used by the "Simulate error" toggle so reviewers can see the
 * error state without a real backend. No effect when a real API is configured.
 */
let forceMockError = false;
export function setSimulatedError(value: boolean) {
  forceMockError = value;
}
export const isUsingMock = !API_URL;

const MOCK_LATENCY_MS = 600;

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function getTicketsFromMock(search?: string): Promise<Ticket[]> {
  await delay(MOCK_LATENCY_MS);
  if (forceMockError) {
    throw new Error("Simulated network error — failed to load tickets.");
  }
  return searchTickets(TICKETS, search);
}

async function getTicketsFromApi(search?: string): Promise<Ticket[]> {
  const url = new URL(`${API_URL}/tickets`);
  if (search?.trim()) {
    url.searchParams.set("search", search.trim());
  }

  const response = await fetch(url, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(
      `Request failed with status ${response.status} ${response.statusText}`,
    );
  }

  const payload = (await response.json()) as TicketsResponse;
  return payload.data;
}

/**
 * Fetches tickets, optionally filtered by a free-text search term that matches
 * Subject or Requester. This is the only entry point the UI uses.
 */
export function getTickets(search?: string): Promise<Ticket[]> {
  return API_URL ? getTicketsFromApi(search) : getTicketsFromMock(search);
}
