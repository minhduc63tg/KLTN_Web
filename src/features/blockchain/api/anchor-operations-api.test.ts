import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/lib/api/api-client';
import { actOnAnchor, listAnchorOperations } from './anchor-operations-api';
vi.mock('@/lib/api/api-client', () => ({
  apiClient: { get: vi.fn(), post: vi.fn() },
}));
describe('anchor operations API', () => {
  beforeEach(() => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: {} });
    vi.mocked(apiClient.post).mockResolvedValue({ data: {} });
  });
  it('sends validated filter shapes through the authenticated backend, not RPC', async () => {
    const params = {
      page: 2,
      limit: 20,
      view: 'ATTENTION',
      deployment: 'CURRENT',
    } as const;
    await listAnchorOperations(params);
    expect(apiClient.get).toHaveBeenCalledWith('/blockchain/operations', {
      params,
    });
  });
  it.each(['check', 'rebroadcast'] as const)(
    'calls the explicit %s endpoint without nonce or fee inputs',
    async (action) => {
      await actOnAnchor('batch', action);
      expect(apiClient.post).toHaveBeenCalledWith(
        `/blockchain/operations/batch/${action}`,
        {},
        { timeout: 120_000 },
      );
    },
  );
});
