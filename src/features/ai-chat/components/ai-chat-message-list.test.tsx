import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import type { AiChatMessage } from '../types/ai-chat';
import { AiChatMessageList } from './ai-chat-message-list';

const user: AiChatMessage = {
  id: 'u',
  role: 'USER',
  content: 'Thời hạn là bao lâu?',
  found: null,
  citations: [],
  createdAt: '2026-11-08T10:00:00.000Z',
};

describe('AiChatMessageList', () => {
  it('renders citations with page numbers and never injects markup from answers', () => {
    const html = renderToStaticMarkup(
      <AiChatMessageList
        messages={[
          user,
          {
            ...user,
            id: 'a',
            role: 'ASSISTANT',
            content: '<img src=x onerror=alert(1)> 12 tháng',
            found: true,
            citations: [{ page: 3, excerpt: 'Thời hạn 12 tháng.' }],
          },
        ]}
      />,
    );

    expect(html).toContain('Trang 3');
    expect(html).toContain('Thời hạn 12 tháng.');
    expect(html).not.toContain('<img');
    expect(html).toContain('&lt;img');
  });

  it('flags answers that were not found in the document', () => {
    const html = renderToStaticMarkup(
      <AiChatMessageList
        messages={[
          {
            ...user,
            id: 'a',
            role: 'ASSISTANT',
            found: false,
            content: 'Không có.',
          },
        ]}
      />,
    );
    expect(html).toContain('Không tìm thấy trong tài liệu');
  });

  it('shows the pending question with a progress status', () => {
    const html = renderToStaticMarkup(
      <AiChatMessageList messages={[]} pendingQuestion="Ai thanh toán?" />,
    );
    expect(html).toContain('Ai thanh toán?');
    expect(html).toContain('role="status"');
  });
});
