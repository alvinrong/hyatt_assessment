import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { getTickets } from "@/api/tickets";

/**
 * TanStack Query hook wrapping the `getTickets` abstraction.
 *
 * The `search` term is part of the query key, so changing it triggers a refetch
 * and the result is cached per term. `keepPreviousData` keeps the previous rows
 * visible while a new search is in flight, avoiding a jarring loading flash on
 * every keystroke.
 */
export function useTickets(search: string) {
  const trimmed = search.trim();

  return useQuery({
    queryKey: ["tickets", trimmed],
    queryFn: () => getTickets(trimmed),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}
