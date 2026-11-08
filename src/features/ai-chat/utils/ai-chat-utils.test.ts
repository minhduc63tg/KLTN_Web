import { describe, expect, it } from 'vitest';

import { ApiError } from '@/lib/api/api-error';

import type {
  AiChatAnswer,
  AiChatMessage,
  AiChatThread,
} from '../types/ai-chat';
import { getAiChatErrorMessage } from './ai-chat-error-message';
import { parseAiChatAnswer, parseAiChatThread } from './ai-chat-parser';
import { appendAnswerToThread, emptyThread } from './ai-chat-thread';
import { getSigningDocumentChatRef } from './signing-document-ref';

const message = (overrides: Partial<AiChatMessage> = {}): AiChatMessage => ({
  id: 'm1',
  role: 'USER',
  content: 'Thời hạn bao lâu?',
  found: null,
  citations: [],
  createdAt: '2026-11-08T10:00:00.000Z',
  ...overrides,
});

const thread: AiChatThread = {
  conversationId: 'c1',
  canAsk: true,
  readOnlyReason: null,
  messages: [message()],
  disclaimer: 'Không phải tư vấn pháp lý.',
};

describe('ai chat parser', () => {
  it('accepts a valid thread and answer', () => {
    expect(parseAiChatThread(thread)).toEqual(thread);
    const answer: AiChatAnswer = {
      conversationId: 'c1',
      userMessage: message(),
      assistantMessage: message({
        id: 'm2',
        role: 'ASSISTANT',
        found: true,
        citations: [{ page: 2, excerpt: 'Thời hạn 12 tháng.' }],
      }),
      disclaimer: 'x',
    };
    expect(parseAiChatAnswer(answer)).toEqual(answer);
  });

  it('rejects unknown fields, bad roles and invalid pages', () => {
    expect(() => parseAiChatThread({ ...thread, extra: true })).toThrow();
    expect(() =>
      parseAiChatThread({
        ...thread,
        messages: [message({ role: 'SYSTEM' as never })],
      }),
    ).toThrow();
    expect(() =>
      parseAiChatThread({
        ...thread,
        messages: [
          message({
            citations: [{ page: 0, excerpt: 'x' }],
            role: 'ASSISTANT',
          }),
        ],
      }),
    ).toThrow();
  });
});

describe('thread helpers', () => {
  const answer: AiChatAnswer = {
    conversationId: 'c2',
    userMessage: message({ id: 'u2', content: 'Ai thanh toán?' }),
    assistantMessage: message({
      id: 'a2',
      role: 'ASSISTANT',
      content: 'Bên A.',
    }),
    disclaimer: 'mới',
  };

  it('appends an answer once and keeps the read-only state', () => {
    const next = appendAnswerToThread(thread, answer);
    expect(next.messages.map((item) => item.id)).toEqual(['m1', 'u2', 'a2']);
    expect(next.conversationId).toBe('c2');
    expect(appendAnswerToThread(next, answer).messages).toHaveLength(3);
  });

  it('creates a thread from nothing and can be emptied', () => {
    expect(appendAnswerToThread(undefined, answer).canAsk).toBe(true);
    const emptied = emptyThread({
      ...thread,
      canAsk: false,
      readOnlyReason: 'ARCHIVED',
    });
    expect(emptied).toMatchObject({
      conversationId: null,
      messages: [],
      canAsk: false,
      readOnlyReason: 'ARCHIVED',
    });
  });
});

describe('getAiChatErrorMessage', () => {
  it('maps backend codes to Vietnamese messages', () => {
    expect(
      getAiChatErrorMessage(
        new ApiError('x', { status: 429, code: 'AI_CHAT_RATE_LIMITED' }),
      ),
    ).toContain('quá nhiều');
    expect(
      getAiChatErrorMessage(
        new ApiError('x', { status: 404, code: 'AI_CHAT_DOCUMENT_NOT_FOUND' }),
      ),
    ).toContain('không có quyền');
  });

  it('falls back safely for unknown, throttled and network errors', () => {
    expect(getAiChatErrorMessage(new ApiError('x', { status: 429 }))).toContain(
      'quá nhiều',
    );
    expect(
      getAiChatErrorMessage(new ApiError('Mất kết nối', { status: 0 })),
    ).toBe('Mất kết nối');
    expect(getAiChatErrorMessage(new Error('boom'))).toContain(
      'Không thể hoàn tất',
    );
  });
});

describe('getSigningDocumentChatRef', () => {
  it('targets the frozen version for contracts and the appendix itself', () => {
    expect(
      getSigningDocumentChatRef({
        type: 'CONTRACT',
        id: 'contract',
        contractId: 'contract',
        versionId: 'version',
      }),
    ).toEqual({
      contractId: 'contract',
      documentType: 'CONTRACT_VERSION',
      documentId: 'version',
    });
    expect(
      getSigningDocumentChatRef({
        type: 'APPENDIX',
        id: 'appendix',
        contractId: 'contract',
        versionId: null,
      }),
    ).toEqual({
      contractId: 'contract',
      documentType: 'APPENDIX',
      documentId: 'appendix',
    });
  });

  it('returns null without a frozen document', () => {
    expect(getSigningDocumentChatRef(null)).toBeNull();
    expect(
      getSigningDocumentChatRef({
        type: 'CONTRACT',
        id: 'c',
        contractId: 'c',
        versionId: null,
      }),
    ).toBeNull();
  });
});
