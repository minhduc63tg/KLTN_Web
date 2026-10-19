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
  it('does not claim the root or correct file failed when the transaction disappeared', () => {
    const markup = renderToStaticMarkup(
      <VerificationResultCard
        result={{
          ...result,
          blockchainStatus: 'TRANSACTION_NOT_FOUND',
          uploadedFileHash: result.fileHash,
          checks: {
            ...result.checks,
            uploadedFileMatchesDocument: true,
            merkleProofValid: true,
            transactionConfirmed: false,
            onChainRootMatches: null,
          },
        }}
      />,
    );
    expect(markup).toContain(
      'File khớp tài liệu gốc, nhưng chưa xác minh được blockchain',
    );
    expect(markup).toContain('Không tìm thấy giao dịch');
    expect(markup).toContain('không kết luận root bị sai');
    expect(markup).not.toContain('Không đạt');
  });

  it('explains a local chain versus Amoy mismatch', () => {
    const markup = renderToStaticMarkup(
      <VerificationResultCard
        result={{
          ...result,
          blockchainStatus: 'NETWORK_MISMATCH',
          chainId: '31337',
          configuredChainId: '80002',
          checks: {
            ...result.checks,
            merkleProofValid: true,
            transactionConfirmed: false,
            onChainRootMatches: null,
          },
        }}
      />,
    );
    expect(markup).toContain('Bằng chứng thuộc mạng khác');
    expect(markup).toContain('31337');
    expect(markup).toContain('80002');
    expect(markup).not.toContain('Không đạt');
  });
  it('separates an untested file from failed checks on the stored record', () => {
    const markup = renderToStaticMarkup(
      <VerificationResultCard result={result} />,
    );

    expect(markup).toContain('Bản ghi chưa xác minh');
    expect(markup).toContain('File bạn tải lên');
    expect(markup).toContain('Bản ghi gốc và blockchain');
    expect(markup).toContain('Chưa kiểm tra');
    expect(markup).toContain('Merkle proof của bản ghi gốc hợp lệ');
    expect(markup).toContain('Không đạt');
  });

  it('makes a mismatched uploaded file the reason for failure without blaming the stored record', () => {
    const markup = renderToStaticMarkup(
      <VerificationResultCard
        result={{
          ...result,
          uploadedFileHash: `0x${'d'.repeat(64)}`,
          checks: {
            ...result.checks,
            uploadedFileMatchesDocument: false,
          },
        }}
      />,
    );

    expect(markup).toContain('File không khớp');
    expect(markup).toContain('File tải lên không khớp tài liệu gốc');
    expect(markup).toContain('File tải lên khớp Merkle proof');
    expect(markup).toContain('Bản ghi gốc và blockchain');
    expect(markup).toContain('chúng không có nghĩa file tải lên đã khớp');
    expect(markup).not.toContain('Merkle proof của bản ghi gốc hợp lệ');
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

    expect(markup).toContain('Bản ghi đã xác minh');
    expect(markup).toContain('Bản ghi gốc đã được xác minh');
  });
});
