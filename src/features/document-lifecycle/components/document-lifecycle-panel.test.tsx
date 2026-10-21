import { renderToStaticMarkup } from 'react-dom/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';
import { DocumentLifecyclePanel } from './document-lifecycle-panel';
import { GuestSigningSuccess } from '@/features/guest-signing/components/guest-signing-success';
import type { GuestSigningResult } from '@/features/guest-signing/types/guest-signing';
const render = (status: string, archivedAt: string | null = null) =>
  renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <DocumentLifecyclePanel
        kind="contract"
        document={{
          id: 'c',
          code: 'HD-001',
          status,
          archivedAt,
          closureReason:
            status === 'REJECTED' ? 'Không đồng ý điều khoản' : null,
        }}
      />
    </QueryClientProvider>,
  );
describe('lifecycle presentation', () => {
  it('offers cancel, not archive, while partially signed', () => {
    const html = render('PARTIALLY_SIGNED');
    expect(html).toContain('Hủy yêu cầu ký');
    expect(html).not.toContain('>Lưu trữ hồ sơ<');
  });
  it('never offers cancellation of an active signed contract', () => {
    const html = render('ACTIVE');
    expect(html).toContain('Lưu trữ hồ sơ');
    expect(html).not.toContain('>Hủy yêu cầu ký<');
  });
  it('preserves validity and offers restore for an archived active contract', () => {
    const html = render('ACTIVE', '2026-10-19T00:00:00Z');
    expect(html).toContain('Đã lưu trữ');
    expect(html).toContain('Khôi phục hồ sơ');
    expect(html).toContain('không thay đổi hiệu lực');
  });
  it('shows the shared reason after a decline without reopening controls', () => {
    const html = render('REJECTED');
    expect(html).toContain('Không đồng ý điều khoản');
    expect(html).not.toContain('>Hủy yêu cầu ký<');
  });
  it('does not present a guest refusal as a successful signature', () => {
    const result = {
      id: 's',
      contractId: 'c',
      appendixId: null,
      status: 'DECLINED',
      fullName: 'Người ký',
      declinedAt: '2026-10-19T00:00:00Z',
      declineReason: 'Không đồng ý điều khoản',
      signatureImageUrl: null,
    } as GuestSigningResult;
    const html = renderToStaticMarkup(
      <GuestSigningSuccess result={result} onStartAnother={() => undefined} />,
    );
    expect(html).toContain('Đã ghi nhận từ chối ký');
    expect(html).not.toContain('Đã ký tài liệu thành công');
    expect(html).toContain('Không đồng ý điều khoản');
  });
});
