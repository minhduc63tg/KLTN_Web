import { describe, expect, it } from 'vitest';

import type { Appendix } from '../types/appendix';
import {
  toCreateAppendixPayload,
  toUpdateAppendixPayload,
} from './appendix-mappers';

const appendix: Appendix = {
  id: 'appendix-id',
  contractId: 'contract-id',
  code: 'APP-001',
  title: 'Phụ lục hiện tại',
  status: 'DRAFT',
  fileUrl: 'https://example.com/appendix.pdf',
  fileHash: `0x${'a'.repeat(64)}`,
  effectiveDate: '2026-09-05T00:00:00.000Z',
  createdBy: 'user-id',
  createdAt: '2026-09-05T00:00:00.000Z',
  updatedAt: '2026-09-05T00:00:00.000Z',
};

describe('appendix payload mappers', () => {
  it('normalizes document fields and omits an empty effective date on create', () => {
    expect(
      toCreateAppendixPayload({
        code: ' app-002 ',
        title: ' Phụ lục mới ',
        fileUrl: ' https://example.com/new.pdf ',
        fileHash: `0x${'B'.repeat(64)}`,
        effectiveDate: '',
      }),
    ).toEqual({
      code: 'APP-002',
      title: 'Phụ lục mới',
      fileUrl: 'https://example.com/new.pdf',
      fileHash: `0x${'b'.repeat(64)}`,
    });
  });

  it('maps a cleared effective date to null on update', () => {
    expect(
      toUpdateAppendixPayload(
        {
          code: appendix.code,
          title: appendix.title,
          fileUrl: appendix.fileUrl,
          fileHash: appendix.fileHash,
          effectiveDate: '',
        },
        appendix,
      ),
    ).toEqual({ effectiveDate: null });
  });

  it('returns null when nothing changed', () => {
    expect(
      toUpdateAppendixPayload(
        {
          code: appendix.code,
          title: appendix.title,
          fileUrl: appendix.fileUrl,
          fileHash: appendix.fileHash,
          effectiveDate: '2026-09-05',
        },
        appendix,
      ),
    ).toBeNull();
  });
});
