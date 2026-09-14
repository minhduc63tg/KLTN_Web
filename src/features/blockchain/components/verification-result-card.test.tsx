import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import type {
  VerificationDisplayResult,
  VerificationResult,
} from '../types/blockchain';
import { VerificationResultCard } from './verification-result-card';

const result: VerificationResult = {
  verified: false,
  targetType: 'CONTRACT_VERSION',
  contractId: 'contract-id',
  documentId: 'version-id',
  anchorBatchId: 'anchor-id',
  fileHash: `0x${'a'.repeat(64)}`,
  uploadedFileHash: null,
  merkleRoot: `0x${'b'.repeat(64)}`,
  txHash: `0x${'c'.repeat(64)}`,
  chainBatchId: '1',
  chainTimestamp: '1789142400',
  executor: '0x0000000000000000000000000000000000000001',
  checks: {
    uploadedFileMatchesDocument: null,
    fileHashMatchesAnchor: true,
    merkleProofValid: false,
    transactionConfirmed: true,
    onChainRootMatches: true,
  },
};

describe('verification result card', () => {
  it('renders false and not-run checks independently', () => {
    const markup = renderToStaticMarkup(
      <VerificationResultCard result={result} />,
    );

    expect(markup).toContain('Không đạt xác minh');
    expect(markup).toContain('Chưa kiểm tra');
    expect(markup).toContain('Merkle proof hợp lệ');
    expect(markup).toContain('Không đạt');
  });

  it('renders a public result without requiring internal identifiers', () => {
    const publicResult: VerificationDisplayResult = {
      verified: true,
      targetType: result.targetType,
      fileHash: result.fileHash,
      uploadedFileHash: result.uploadedFileHash,
      merkleRoot: result.merkleRoot,
      txHash: result.txHash,
      chainBatchId: result.chainBatchId,
      chainTimestamp: result.chainTimestamp,
      executor: result.executor,
      checks: { ...result.checks, merkleProofValid: true },
    };

    const markup = renderToStaticMarkup(
      <VerificationResultCard result={publicResult} />,
    );

    expect(markup).toContain('Đã xác minh');
    expect(markup).toContain('Mọi kiểm tra bắt buộc đều đạt');
  });
});
