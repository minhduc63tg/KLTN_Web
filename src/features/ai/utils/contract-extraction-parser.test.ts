import { describe, expect, it } from 'vitest';

import {
  contractExtractionDisclaimer,
  readStoredContractExtraction,
} from './contract-extraction-parser';

const hash = `0x${'b'.repeat(64)}`;
const stored = {
  schemaVersion: 'CONTRACT_EXTRACTION_V2',
  sourceVersionId: 'version-id',
  sourceFileHash: hash,
  provider: 'gemini',
  model: 'gemini-2.5-flash',
  extractedAt: '2026-09-16T00:00:00.000Z',
  data: {
    documentTitle: null,
    contractNumber: null,
    contractType: null,
    summary: null,
    parties: [],
    effectiveDate: null,
    expiryDate: null,
    signedDate: null,
    currency: null,
    totalValue: null,
    paymentTerms: [],
    keyTerms: [],
    obligations: [],
    terminationTerms: [],
    governingLaw: null,
    warnings: [],
    sourceReferences: [],
  },
};

describe('stored AI extraction parser', () => {
  it('restores only data belonging to the displayed version and hash', () => {
    expect(
      readStoredContractExtraction(stored, 'contract-id', 'version-id', hash),
    ).toMatchObject({
      contractId: 'contract-id',
      cached: true,
      disclaimer: contractExtractionDisclaimer,
    });
    expect(
      readStoredContractExtraction(
        stored,
        'contract-id',
        'other-version',
        hash,
      ),
    ).toBeNull();
    expect(
      readStoredContractExtraction(
        stored,
        'contract-id',
        'version-id',
        `0x${'c'.repeat(64)}`,
      ),
    ).toBeNull();
  });

  it('rejects malformed stored JSON', () => {
    expect(
      readStoredContractExtraction(
        { ...stored, data: { summary: 'incomplete' } },
        'contract-id',
        'version-id',
        hash,
      ),
    ).toBeNull();
  });
});
