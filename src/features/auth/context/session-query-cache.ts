import type { QueryClient } from '@tanstack/react-query';

/**
 * Query data belongs to the authenticated identity that fetched it.
 * Destroying every query also cancels in-flight requests before a new
 * identity can reuse the same process-level QueryClient.
 */
export function clearSessionQueryCache(queryClient: QueryClient): void {
  queryClient.getQueryCache().clear();
}
