import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { FinalArtifactVerificationPanel } from './final-artifact-verification-panel';

describe('final PDF verification panel', () => {
  it('offers stored-record checking, PDF upload and a dedicated public QR publication', () => {
    const markup = renderToStaticMarkup(
      <QueryClientProvider client={new QueryClient()}>
        <FinalArtifactVerificationPanel artifactId="artifact-id" />
      </QueryClientProvider>,
    );
    expect(markup).toContain('Kiểm tra bản ghi PDF cuối');
    expect(markup).toContain('Đối chiếu file PDF cuối');
    expect(markup).toContain('50 MiB');
    expect(markup).toContain('accept=".pdf,application/pdf"');
    expect(markup).toContain('Xác minh công khai bằng QR');
    expect(markup).toContain('Đang tải trạng thái QR');
  });
});
