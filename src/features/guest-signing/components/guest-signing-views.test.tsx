import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

import type { SigningDocument } from '@/features/signers/types/signer';

import type { GuestSigningResult } from '../types/guest-signing';
import { GuestSigningClosed } from './guest-signing-closed';
import { GuestSigningSuccess } from './guest-signing-success';

const document: SigningDocument = {
  type: 'CONTRACT',
  id: 'contract-id',
  contractId: 'contract-id',
  contractCode: 'CTR-2026-001',
  contractTitle: 'Hợp đồng dịch vụ',
  code: 'CTR-2026-001',
  title: 'Hợp đồng dịch vụ',
  versionId: 'version-id',
  versionNumber: 1,
  fileHash: `0x${'a'.repeat(64)}`,
};

const signed: GuestSigningResult = {
  id: 'signer-id',
  contractId: 'contract-id',
  appendixId: null,
  userId: null,
  fullName: 'Nguyễn Văn A',
  email: 'a@example.com',
  signerRole: 'Bên B',
  status: 'SIGNED',
  signatureImageUrl: null,
  invitationDeliveryStatus: 'SENT',
  invitationDeliveryAttempts: 1,
  invitationDeliveryError: null,
  invitationExpiresAt: null,
  documentViewedAt: null,
  viewedDocumentHash: null,
  signedAt: '2026-11-08T10:00:00.000Z',
  createdAt: '2026-11-07T10:00:00.000Z',
  updatedAt: '2026-11-08T10:00:00.000Z',
};

describe('GuestSigningSuccess', () => {
  it('shows the document code and tells the guest how the final PDF will arrive', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <GuestSigningSuccess
          document={document}
          onStartAnother={vi.fn()}
          result={signed}
        />
      </MemoryRouter>,
    );

    expect(html).toContain('Đã ký tài liệu thành công');
    expect(html).toContain('CTR-2026-001 · Hợp đồng dịch vụ');
    expect(html).toContain('Bước tiếp theo');
    expect(html).toContain('PDF ký cuối');
  });

  it('does not promise a final PDF after a decline', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <GuestSigningSuccess
          document={document}
          onStartAnother={vi.fn()}
          result={{
            ...signed,
            status: 'DECLINED',
            declinedAt: '2026-11-08T10:00:00.000Z',
            declineReason: 'Không đồng ý điều khoản',
          }}
        />
      </MemoryRouter>,
    );

    expect(html).toContain('Đã ghi nhận từ chối ký');
    expect(html).not.toContain('Bước tiếp theo');
    expect(html).not.toContain('Đã ký tài liệu thành công');
  });
});

describe('GuestSigningClosed', () => {
  it('explains why the request ended and offers a way forward without an account', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <GuestSigningClosed
          message="Yêu cầu ký hợp đồng hiện không còn mở."
          onStartAnother={vi.fn()}
        />
      </MemoryRouter>,
    );

    expect(html).toContain('Yêu cầu ký đã kết thúc');
    expect(html).toContain('không còn mở');
    expect(html).toContain('Dùng lời mời khác');
    expect(html).toContain('role="alert"');
  });
});
