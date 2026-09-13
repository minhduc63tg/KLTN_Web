import { describe, expect, it } from 'vitest';

import { ApiError } from '@/lib/api/api-error';

import {
  getAnchorErrorPresentation,
  getBlockchainErrorPresentation,
} from './blockchain-error-message';

describe('blockchain error presentation', () => {
  it.each([
    ['CONTRACT_VERSION_ALREADY_ANCHORED', 'already-anchored'],
    ['APPENDIX_ANCHOR_IN_PROGRESS', 'in-progress'],
    ['CONTRACT_VERSION_ANCHOR_NOT_FOUND', 'not-anchored'],
    ['BLOCKCHAIN_VERIFICATION_UNAVAILABLE', 'unavailable'],
    ['ANCHOR_CONFIRMATION_PERSIST_FAILED', 'uncertain'],
    ['DOCUMENT_FILE_TYPE_UNSUPPORTED', 'invalid-file'],
  ] as const)('classifies %s as %s', (code, kind) => {
    expect(
      getBlockchainErrorPresentation(
        new ApiError('Backend message', { status: 409, code }),
      ).kind,
    ).toBe(kind);
  });

  it('does not describe RPC unavailability as an integrity failure', () => {
    const result = getBlockchainErrorPresentation(
      new ApiError('RPC failed', {
        status: 503,
        code: 'BLOCKCHAIN_VERIFICATION_UNAVAILABLE',
      }),
    );

    expect(result.message).toContain('không có nghĩa tài liệu không hợp lệ');
  });

  it('treats an interrupted anchor request as uncertain instead of retry-safe', () => {
    const result = getAnchorErrorPresentation(
      new ApiError('Request timed out', { status: 0 }),
    );

    expect(result.kind).toBe('uncertain');
    expect(result.message).toContain('không gửi lại ngay');
  });
});
