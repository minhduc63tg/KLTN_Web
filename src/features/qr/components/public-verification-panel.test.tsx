import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { qrKeys } from '../api/qr-keys';
import type { QrPublication } from '../types/qr';
import { toQrCardResult } from '../utils/qr-publication';
import { PublicVerificationPanel } from './public-verification-panel';

const active: QrPublication = {
  targetType: 'FINAL_ARTIFACT',
  status: 'ACTIVE',
  revision: 1,
  issuedAt: '2026-10-22T01:00:00.000Z',
  revokedAt: null,
  verificationCode: 'A'.repeat(43),
  verificationPath: '/api/v1/public/verification/' + 'A'.repeat(43),
  legacyLinkActive: false,
};
function render(publication?: QrPublication) {
  const client = new QueryClient();
  if (publication)
    client.setQueryData(
      qrKeys.publication('FINAL_ARTIFACT', 'artifact-id'),
      publication,
    );
  return renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <PublicVerificationPanel
        documentLabel="PDF ký cuối"
        targetType="FINAL_ARTIFACT"
        targetId="artifact-id"
      />
    </QueryClientProvider>,
  );
}
describe('Stable QR owner UX', () => {
  it('loads server state before offering an issue action', () => {
    const markup = render();
    expect(markup).toContain('Đang tải trạng thái QR');
    expect(markup).not.toContain('Phát hành mã QR');
  });
  it('offers issuance only when there is no publication', () => {
    const markup = render({
      ...active,
      status: 'NOT_ISSUED',
      verificationCode: null,
      verificationPath: null,
      revision: null,
      issuedAt: null,
    });
    expect(markup).toContain('Phát hành mã QR');
    expect(markup).not.toContain('Thu hồi QR');
  });
  it('restores the persisted QR after remount, with separate rotate/revoke actions', () => {
    const first = render(active);
    const again = render(active);
    for (const markup of [first, again]) {
      expect(markup).toContain('/verify/' + active.verificationCode);
      expect(markup).toContain('Thay mã QR');
      expect(markup).toContain('Thu hồi QR');
      expect(markup).toContain('không tự hết hạn');
      expect(markup).not.toContain('Phát hành mã QR');
    }
  });
  it('keeps legacy links active and offers a non-destructive stable-link upgrade', () => {
    const markup = render({
      ...active,
      verificationCode: null,
      verificationPath: null,
      legacyLinkActive: true,
    });
    expect(markup).toContain('QR cũ vẫn hoạt động');
    expect(markup).toContain('Tạo bản QR để xem lại');
    expect(markup).toContain('Thu hồi QR');
    expect(markup).not.toContain('Tải ảnh QR');
  });
  it('hides revoked QR and offers explicit new publication rather than restoring the old code', () => {
    const revoked = {
      ...active,
      status: 'REVOKED' as const,
      revokedAt: '2026-10-22T02:00:00Z',
    };
    const markup = render(revoked);
    expect(markup).toContain('Đã thu hồi');
    expect(markup).toContain('Phát hành mã mới');
    expect(markup).not.toContain('Tải ảnh QR');
    expect(markup).not.toContain('/verify/' + active.verificationCode);
    expect(toQrCardResult(revoked)).toBeNull();
  });
  it('does not render an incomplete legacy link as a shareable QR', () => {
    expect(toQrCardResult({ ...active, verificationCode: null })).toBeNull();
    expect(toQrCardResult({ ...active, verificationPath: null })).toBeNull();
    expect(toQrCardResult(active)?.verificationCode).toBe(
      active.verificationCode,
    );
  });
});
