import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import type { PublicVerificationResponse } from '../types/qr';
import { PublicDocumentMetadataCard } from './public-document-metadata-card';

const result: PublicVerificationResponse = {
  verified: false,
  targetType: 'CONTRACT_VERSION',
  contractCode: 'CTR-2026-008',
  documentCode: 'CTR-2026-008',
  title: 'Hợp đồng thử nghiệm',
  versionNumber: 1,
  fileHash: `0x${'a'.repeat(64)}`,
  uploadedFileHash: `0x${'b'.repeat(64)}`,
  merkleRoot: `0x${'c'.repeat(64)}`,
  txHash: `0x${'d'.repeat(64)}`,
  chainBatchId: '1',
  chainTimestamp: '1789142400',
  executor: '0x0000000000000000000000000000000000000001',
  checks: {
    uploadedFileMatchesDocument: false,
    fileHashMatchesAnchor: true,
    merkleProofValid: false,
    transactionConfirmed: true,
    onChainRootMatches: true,
  },
};

describe('public document metadata card', () => {
  it('identifies the final PDF and its hash without presenting it as the unsigned source', () => {
    const markup = renderToStaticMarkup(
      <PublicDocumentMetadataCard
        code="final-code"
        result={{ ...result, targetType: 'FINAL_ARTIFACT' }}
      />,
    );
    expect(markup).toContain('PDF ký cuối');
    expect(markup).toContain('SHA-256 PDF cuối đã lưu');
    expect(markup).not.toContain('SHA-256 tài liệu gốc đã lưu');
    expect(markup).toContain('File không khớp');
  });
  it('labels a failed uploaded-file comparison without marking the original document invalid', () => {
    const markup = renderToStaticMarkup(
      <PublicDocumentMetadataCard code="verification-code" result={result} />,
    );

    expect(markup).toContain('File không khớp');
    expect(markup).toContain('SHA-256 tài liệu gốc đã lưu');
    expect(markup).not.toContain('Chưa đạt xác minh');
  });
});
