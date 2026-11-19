import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { VerificationResultCard } from '@/features/blockchain/components/verification-result-card';
import type { PdfSignatureVerification } from '@/features/blockchain/types/blockchain';
import {
  getVerificationCheckItems,
  getVerificationPresentation,
} from '@/features/blockchain/utils/verification-result';

import type { FinalArtifactVerification } from '../types/final-artifact';
import { normalizeFinalArtifactVerification } from './final-artifact-verification';

const fileHash = `0x${'a'.repeat(64)}`;
const signature = {
  fieldName: 'Signature_a',
  signerName: 'Nguyễn Văn An',
  certificateSubject: 'C=VN, O=KLTN Electronic Contract Demo, CN=Nguyễn Văn An',
  certificateSerial: '7f01',
  claimedSigningTime: '2026-11-12T03:00:00.000Z',
  timestampTime: '2026-11-12T03:00:01.000Z',
  timestampValid: true,
  integrityValid: true,
  chainTrusted: true,
  coversWholeDocument: false,
  error: null,
};
const validReport: PdfSignatureVerification = {
  parsable: true,
  signatureCount: 2,
  allSignaturesValid: true,
  modifiedAfterLastSignature: false,
  error: null,
  signatures: [
    signature,
    {
      ...signature,
      fieldName: 'Signature_b',
      signerName: 'Trần Thị Bình',
      certificateSubject: 'CN=Trần Thị Bình',
      coversWholeDocument: true,
    },
  ],
};
const uploaded = (
  overrides: Partial<FinalArtifactVerification>,
  checks: Partial<FinalArtifactVerification['checks']> = {},
): FinalArtifactVerification => ({
  verified: true,
  finalArtifactId: 'artifact-id',
  targetType: 'CONTRACT',
  documentId: 'contract-id',
  anchorBatchId: 'batch-id',
  fileHash,
  uploadedFileHash: fileHash,
  merkleRoot: `0x${'b'.repeat(64)}`,
  txHash: `0x${'c'.repeat(64)}`,
  chainBatchId: '7',
  chainTimestamp: '1789142400',
  executor: '0x0000000000000000000000000000000000000001',
  checks: {
    uploadedFileMatchesArtifact: true,
    fileHashMatchesAnchor: true,
    merkleProofValid: true,
    transactionConfirmed: true,
    onChainRootMatches: true,
    pdfSignaturesValid: true,
    ...checks,
  },
  pdfSignatures: validReport,
  ...overrides,
});

describe('PAdES signatures in final-PDF verification', () => {
  it('reports every valid signature of an untouched signed PDF', () => {
    const result = normalizeFinalArtifactVerification(uploaded({}));
    expect(result.pdfSignatures?.signatureCount).toBe(2);
    const item = getVerificationCheckItems(result).find(
      (check) => check.key === 'pdfSignaturesValid',
    );
    expect(item?.value).toBe(true);
    expect(getVerificationPresentation(result).alertDescription).toContain(
      'mọi chữ ký số trong PDF đều hợp lệ',
    );

    const markup = renderToStaticMarkup(
      <VerificationResultCard result={result} />,
    );
    expect(markup).toContain('Chữ ký số trong PDF');
    expect(markup).toContain('Chữ ký 1: Nguyễn Văn An');
    expect(markup).toContain('Chữ ký 2: Trần Thị Bình');
    expect(markup).toContain('2 chữ ký · Hợp lệ');
    expect(markup).toContain('các chữ ký sau được nối thêm');
    expect(markup).not.toContain('chữ ký số công cộng');
  });

  it('flags a hash-matching file whose signatures are no longer trusted', () => {
    const result = normalizeFinalArtifactVerification(
      uploaded(
        {
          verified: false,
          pdfSignatures: {
            ...validReport,
            allSignaturesValid: false,
            signatures: validReport.signatures.map((s) => ({
              ...s,
              chainTrusted: false,
            })),
          },
        },
        { pdfSignaturesValid: false },
      ),
    );
    const presentation = getVerificationPresentation(result);
    expect(presentation.badgeLabel).toBe('Chữ ký số không đạt');
    expect(presentation.alertTitle).toContain('chữ ký số trong PDF không đạt');
  });

  it('points to the affected signatures when an edited file no longer matches', () => {
    const result = normalizeFinalArtifactVerification(
      uploaded(
        {
          verified: false,
          uploadedFileHash: `0x${'d'.repeat(64)}`,
          pdfSignatures: {
            ...validReport,
            allSignaturesValid: false,
            modifiedAfterLastSignature: true,
            signatures: validReport.signatures.map((s) => ({
              ...s,
              integrityValid: false,
              error: "Message digest doesn't match",
            })),
          },
        },
        {
          uploadedFileMatchesArtifact: false,
          merkleProofValid: false,
          pdfSignaturesValid: false,
        },
      ),
    );
    expect(getVerificationPresentation(result).alertDescription).toContain(
      'chữ ký nào bị ảnh hưởng',
    );
    const markup = renderToStaticMarkup(
      <VerificationResultCard result={result} />,
    );
    expect(markup).toContain('Có thay đổi sau chữ ký cuối cùng');
    expect(markup).toContain('Không hợp lệ');
    expect(markup).toContain('Message digest');
  });

  it('treats a legacy evidence PDF as having no digital signature to check', () => {
    const result = normalizeFinalArtifactVerification(
      uploaded(
        {
          pdfSignatures: {
            ...validReport,
            signatureCount: 0,
            allSignaturesValid: false,
            signatures: [],
          },
        },
        { pdfSignaturesValid: null },
      ),
    );
    const item = getVerificationCheckItems(result).find(
      (check) => check.key === 'pdfSignaturesValid',
    );
    expect(item?.value).toBeNull();
    const markup = renderToStaticMarkup(
      <VerificationResultCard result={result} />,
    );
    expect(markup).toContain('File không chứa chữ ký số');
  });

  it('omits the signature check for responses from an older backend', () => {
    const result = normalizeFinalArtifactVerification({
      ...uploaded({}),
      pdfSignatures: undefined,
      checks: {
        uploadedFileMatchesArtifact: true,
        fileHashMatchesAnchor: true,
        merkleProofValid: true,
        transactionConfirmed: true,
        onChainRootMatches: true,
      },
    });
    expect(result.checks.pdfSignaturesValid).toBeUndefined();
    expect(result.pdfSignatures).toBeNull();
    expect(
      getVerificationCheckItems(result).some(
        (check) => check.key === 'pdfSignaturesValid',
      ),
    ).toBe(false);
  });
});

describe('verification server without the internal demo CA root', () => {
  it('blames the server configuration, not the uploaded file', () => {
    const result = normalizeFinalArtifactVerification(
      uploaded(
        {
          pdfSignatures: {
            ...validReport,
            trustAnchorAvailable: false,
            allSignaturesValid: false,
            signatures: validReport.signatures.map((s) => ({
              ...s,
              chainTrusted: false,
            })),
          },
        },
        { pdfSignaturesValid: null },
      ),
    );
    const item = getVerificationCheckItems(result).find(
      (check) => check.key === 'pdfSignaturesValid',
    );
    expect(item?.value).toBeNull();
    expect(item?.description).toContain('chưa nạp chứng thư gốc');
    const markup = renderToStaticMarkup(
      <VerificationResultCard result={result} />,
    );
    expect(markup).toContain('Máy chủ chưa nạp chứng thư gốc CA nội bộ');
    expect(markup).toContain('không phải lỗi của file');
  });
});
