import { describe, expect, it } from 'vitest';

import type { Contract } from '../types/contract';
import {
  toCreateContractPayload,
  toCreateContractVersionPayload,
  toUpdateContractPayload,
} from './contract-mappers';

const contract: Contract = {
  id: 'contract-id',
  code: 'CTR-001',
  title: 'Hợp đồng hiện tại',
  status: 'DRAFT',
  finalizationStatus: 'NOT_STARTED',
  finalizationAttempts: 0,
  finalizationError: null,
  partnerId: 'partner-id',
  createdBy: 'user-id',
  signingVersionId: null,
  effectiveDate: '2026-09-05T00:00:00.000Z',
  expiryDate: '2027-09-05T00:00:00.000Z',
  extractedData: null,
  partner: { id: 'partner-id', name: 'Đối tác', email: null },
  versionCount: 0,
  appendixCount: 0,
  createdAt: '2026-09-05T00:00:00.000Z',
  updatedAt: '2026-09-05T00:00:00.000Z',
};

describe('contract payload mappers', () => {
  it('normalizes code and omits empty optional create fields', () => {
    expect(
      toCreateContractPayload({
        code: ' ctr-002 ',
        title: ' Hợp đồng mới ',
        partnerId: '',
        effectiveDate: '',
        expiryDate: '',
      }),
    ).toEqual({ code: 'CTR-002', title: 'Hợp đồng mới' });
  });

  it('maps cleared optional update fields to null', () => {
    expect(
      toUpdateContractPayload(
        {
          code: contract.code,
          title: contract.title,
          partnerId: '',
          effectiveDate: '',
          expiryDate: '',
        },
        contract,
      ),
    ).toEqual({ partnerId: null, effectiveDate: null, expiryDate: null });
  });

  it('never includes a version number in a create-version payload', () => {
    const file = new File(['%PDF-1.7'], 'contract.pdf', {
      type: 'application/pdf',
    });
    expect(
      toCreateContractVersionPayload({
        file,
        changeNote: ' First version ',
      }),
    ).toEqual({
      file,
      changeNote: 'First version',
    });
  });
});
