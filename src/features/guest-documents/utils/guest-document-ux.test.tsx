import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ApiError } from '@/lib/api/api-error';
import { GuestDocumentsPage } from '@/pages/public/guest-documents-page';
import { GuestDocumentDeliveryButton } from '../components/guest-document-delivery-button';
import {
  readReceiptId,
  receiptErrorMessage,
  receiptFileName,
} from './guest-document-ux';
const id = 'c5ba98bd-0ab4-4658-af11-83dad186251b';
describe('Guest receipt UX and link separation', () => {
  it('gives downloaded contract/appendix PDFs identifiable safe filenames', () => {
    expect(receiptFileName('CTR-2026-001')).toBe('CTR-2026-001-signed.pdf');
    expect(receiptFileName('../PL/001')).not.toContain('/');
  });
  it('accepts only opaque receipt references, not invitations, public QR codes or JWTs', () => {
    expect(readReceiptId(`#delivery=${id}`)).toBe(id);
    for (const hash of [
      '#invitation=secret',
      '#token=jwt',
      '#delivery=not-a-uuid',
      '',
    ])
      expect(readReceiptId(hash)).toBeNull();
  });
  it('renders no document metadata or file link before email OTP verification', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={[`/guest-documents#delivery=${id}`]}>
        <GuestDocumentsPage />
      </MemoryRouter>,
    );
    expect(html).toContain('Gửi OTP đến email người ký');
    expect(html).not.toContain('Tải PDF ký cuối');
    expect(html).not.toContain('cloudinary');
  });
  it('explains incorrect links without requiring a ContractHub login', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/guest-documents']}>
        <GuestDocumentsPage />
      </MemoryRouter>,
    );
    expect(html).toContain('Thiếu liên kết nhận bản cuối');
    expect(html).toContain('Không dùng lại link mời ký');
  });
  it('offers manual receipt email queuing only in the owner final-PDF workspace', () => {
    const html = renderToStaticMarkup(
      <QueryClientProvider client={new QueryClient()}>
        <GuestDocumentDeliveryButton artifactId="artifact-id" />
      </QueryClientProvider>,
    );
    expect(html).toContain('Gửi bản cuối cho khách');
    expect(html).not.toContain('Email đã gửi thành công');
  });
  it('distinguishes missing anchoring and unavailable RPC from modified PDF bytes', () => {
    expect(
      receiptErrorMessage(
        new ApiError('', {
          status: 404,
          code: 'FINAL_ARTIFACT_ANCHOR_NOT_FOUND',
        }),
      ),
    ).toContain('vẫn có thể tải PDF');
    expect(
      receiptErrorMessage(
        new ApiError('', {
          status: 503,
          code: 'BLOCKCHAIN_VERIFICATION_UNAVAILABLE',
        }),
      ),
    ).toContain('không có nghĩa PDF bị sửa');
    expect(
      receiptErrorMessage(
        new ApiError('', { status: 409, code: 'FINAL_DOCUMENT_HASH_MISMATCH' }),
      ),
    ).toContain('chặn tải xuống');
  });
});
