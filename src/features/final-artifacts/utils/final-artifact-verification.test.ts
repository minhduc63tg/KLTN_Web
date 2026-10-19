import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { describe, expect, it } from 'vitest';

import { VerificationResultCard } from '@/features/blockchain/components/verification-result-card';
import { getVerificationPresentation } from '@/features/blockchain/utils/verification-result';

import type { FinalArtifactVerification } from '../types/final-artifact';
import { normalizeFinalArtifactVerification } from './final-artifact-verification';

const stored: FinalArtifactVerification = {
  verified: true,
  finalArtifactId: 'artifact-id',
  targetType: 'CONTRACT',
  documentId: 'contract-id',
  anchorBatchId: 'batch-id',
  fileHash: `0x${'a'.repeat(64)}`,
  uploadedFileHash: null,
  merkleRoot: `0x${'b'.repeat(64)}`,
  txHash: `0x${'c'.repeat(64)}`,
  chainBatchId: '7',
  chainTimestamp: '1789142400',
  executor: '0x0000000000000000000000000000000000000001',
  checks: {
    uploadedFileMatchesArtifact: null,
    fileHashMatchesAnchor: true,
    merkleProofValid: true,
    transactionConfirmed: true,
    onChainRootMatches: true,
  },
};

describe('final PDF verification presentation', () => {
  it('does not claim that the user-held file was verified when only the stored hash was checked', () => {
    const result = normalizeFinalArtifactVerification(stored);
    expect(result.targetType).toBe('FINAL_ARTIFACT');
    expect(result.checks.uploadedFileMatchesDocument).toBeNull();
    expect(getVerificationPresentation(result).alertTitle).toBe(
      'Bản ghi PDF cuối đã được xác minh',
    );
    expect(getVerificationPresentation(result).alertDescription).toContain(
      'Chưa có file riêng',
    );
  });

  it('shows a final-PDF mismatch even when the original blockchain record checks pass', () => {
    const result = normalizeFinalArtifactVerification({
      ...stored,
      targetType: 'APPENDIX',
      verified: false,
      uploadedFileHash: `0x${'d'.repeat(64)}`,
      checks: {
        ...stored.checks,
        uploadedFileMatchesArtifact: false,
        merkleProofValid: false,
      },
    });
    expect(result.verified).toBe(false);
    expect(result.checks.onChainRootMatches).toBe(true);
    expect(getVerificationPresentation(result).alertTitle).toContain(
      'không khớp PDF cuối',
    );
    const markup = renderToStaticMarkup(
      createElement(VerificationResultCard, { result }),
    );
    expect(markup).toContain('File không khớp');
    expect(markup).toContain('Hash PDF cuối khớp anchor');
    expect(markup).toContain('SHA-256 PDF cuối đã lưu');
  });

  it('keeps a matching file distinguishable from an RPC or blockchain integrity failure', () => {
    const result = normalizeFinalArtifactVerification({
      ...stored,
      verified: false,
      uploadedFileHash: stored.fileHash,
      checks: {
        ...stored.checks,
        uploadedFileMatchesArtifact: true,
        onChainRootMatches: false,
      },
    });
    expect(getVerificationPresentation(result).alertTitle).toContain(
      'File khớp PDF cuối',
    );
  });
});
