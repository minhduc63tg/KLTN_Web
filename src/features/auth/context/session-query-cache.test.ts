import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';

import { clearSessionQueryCache } from './session-query-cache';

function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        staleTime: Number.POSITIVE_INFINITY,
      },
    },
  });
}

describe('clearSessionQueryCache', () => {
  it('removes auth and user-scoped data synchronously', () => {
    const queryClient = createQueryClient();
    queryClient.setQueryData(['auth', 'session'], { id: 'user-a' });
    queryClient.setQueryData(['contracts', 'list'], [{ id: 'contract-a' }]);
    queryClient.setQueryData(['signers', 'me'], [{ id: 'signer-a' }]);

    clearSessionQueryCache(queryClient);

    expect(queryClient.getQueryCache().getAll()).toHaveLength(0);
    expect(queryClient.getQueryData(['contracts', 'list'])).toBeUndefined();
  });

  it('forces the same query key to fetch again for the next account', async () => {
    const queryClient = createQueryClient();
    const fetchForA = vi.fn(async () => [{ id: 'contract-a' }]);
    const fetchForB = vi.fn(async () => [{ id: 'contract-b' }]);
    const queryKey = ['contracts', 'list'] as const;

    await queryClient.fetchQuery({ queryKey, queryFn: fetchForA });
    clearSessionQueryCache(queryClient);
    const contractsForB = await queryClient.fetchQuery({
      queryKey,
      queryFn: fetchForB,
    });

    expect(fetchForA).toHaveBeenCalledOnce();
    expect(fetchForB).toHaveBeenCalledOnce();
    expect(contractsForB).toEqual([{ id: 'contract-b' }]);
  });

  it('aborts an in-flight request from the previous session', async () => {
    const queryClient = createQueryClient();
    let aborted = false;
    const pendingRequest = queryClient.fetchQuery({
      queryKey: ['contracts', 'slow-list'],
      queryFn: ({ signal }) =>
        new Promise<never>((_resolve, reject) => {
          signal.addEventListener('abort', () => {
            aborted = true;
            reject(new Error('request aborted'));
          });
        }),
    });
    const handledRequest = pendingRequest.catch(() => undefined);

    await Promise.resolve();
    clearSessionQueryCache(queryClient);

    expect(aborted).toBe(true);
    await handledRequest;
  });
});
