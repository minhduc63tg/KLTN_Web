import { updateListFilter } from '@/lib/url-search-params';
import type { AnchorOperationsParams } from '../api/anchor-operations-api';

export function readAnchorOperationsView(
  params: URLSearchParams,
): AnchorOperationsParams['view'] {
  return params.get('view') === 'ATTENTION' ? 'ATTENTION' : 'ALL';
}

export function updateAnchorOperationsFilter(
  current: URLSearchParams,
  key: string,
  value: string,
): URLSearchParams {
  const next = updateListFilter(current, key, value);
  // Choosing a concrete status means all batches in that status. Attention can
  // still be deliberately selected afterwards; it is never silently inherited.
  if (key === 'status' && value) next.set('view', 'ALL');
  return next;
}
