import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiClient } from '@/lib/api/api-client';

import { extractContractVersion } from './ai-extraction-api';

vi.mock('@/lib/api/api-client', () => ({ apiClient: { post: vi.fn() } }));

const response = {
  contractId: 'contract-id',
  schemaVersion: 'CONTRACT_EXTRACTION_V2',
  sourceVersionId: 'version-id',
  sourceFileHash: `0x${'a'.repeat(64)}`,
  provider: 'gemini',
  model: 'gemini-2.5-flash',
  extractedAt: '2026-09-16T00:00:00.000Z',
  cached: false,
  disclaimer: 'Review against source.',
  data: {
    documentTitle: 'Service Agreement',
    contractNumber: 'HD-01',
    contractType: 'Service',
    summary: 'Summary',
    parties: [],
    effectiveDate: null,
    expiryDate: null,
    signedDate: null,
    currency: 'VND',
    totalValue: '1000000',
    paymentTerms: [],
    keyTerms: [],
    obligations: [],
    terminationTerms: [],
    governingLaw: null,
    warnings: [],
    sourceReferences: [],
  },
};

describe('AI extraction API', () => {
  beforeEach(() =>
    vi.mocked(apiClient.post).mockReset().mockResolvedValue({ data: response }),
  );

  it('requests a cached extraction by default', async () => {
    await expect(
      extractContractVersion('contract-id', 'version-id'),
    ).resolves.toMatchObject({ cached: false });
    expect(apiClient.post).toHaveBeenCalledWith(
      '/contracts/contract-id/versions/version-id/extraction',
      { refresh: false },
    );
  });

  it('forwards an explicit refresh request', async () => {
    await extractContractVersion('contract-id', 'version-id', true);
    expect(apiClient.post).toHaveBeenCalledWith(
      '/contracts/contract-id/versions/version-id/extraction',
      { refresh: true },
    );
  });
});
