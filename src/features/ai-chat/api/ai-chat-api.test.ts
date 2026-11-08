import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiClient } from '@/lib/api/api-client';

import { aiChatKeys } from './ai-chat-keys';
import {
  aiChatAskTimeoutMs,
  askAiChat,
  clearAiChatThread,
  getAiChatThread,
} from './ai-chat-api';

vi.mock('@/lib/api/api-client', () => ({
  apiClient: { get: vi.fn(), post: vi.fn(), delete: vi.fn() },
}));

const ref = {
  contractId: 'contract',
  documentType: 'CONTRACT_VERSION' as const,
  documentId: 'version',
};
const message = {
  id: 'm',
  role: 'USER' as const,
  content: 'Hỏi',
  found: null,
  citations: [],
  createdAt: '2026-11-08T10:00:00.000Z',
};

describe('ai chat api', () => {
  beforeEach(() => vi.clearAllMocks());

  it('loads and validates the thread', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({
      data: {
        conversationId: null,
        canAsk: true,
        readOnlyReason: null,
        messages: [],
        disclaimer: 'd',
      },
    });

    await expect(getAiChatThread(ref)).resolves.toMatchObject({ canAsk: true });
    expect(apiClient.get).toHaveBeenCalledWith('/ai/chat/thread', {
      params: ref,
    });
  });

  it('rejects a malformed thread response', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: { canAsk: 'yes' } });
    await expect(getAiChatThread(ref)).rejects.toThrow();
  });

  it('asks with a long timeout and validates the answer', async () => {
    vi.mocked(apiClient.post).mockResolvedValue({
      data: {
        conversationId: 'c',
        userMessage: message,
        assistantMessage: {
          ...message,
          id: 'a',
          role: 'ASSISTANT',
          found: true,
        },
        disclaimer: 'd',
      },
    });

    const result = await askAiChat(ref, 'Hỏi');

    expect(result.assistantMessage.role).toBe('ASSISTANT');
    expect(apiClient.post).toHaveBeenCalledWith(
      '/ai/chat/messages',
      { ...ref, content: 'Hỏi' },
      { timeout: aiChatAskTimeoutMs },
    );
    expect(aiChatAskTimeoutMs).toBeGreaterThan(15_000);
  });

  it('clears the thread with the document reference as query params', async () => {
    vi.mocked(apiClient.delete).mockResolvedValue({ data: undefined });
    await clearAiChatThread(ref);
    expect(apiClient.delete).toHaveBeenCalledWith('/ai/chat/thread', {
      params: ref,
    });
  });

  it('keys threads per document', () => {
    expect(aiChatKeys.thread(ref)).not.toEqual(
      aiChatKeys.thread({ ...ref, documentId: 'other' }),
    );
  });
});
