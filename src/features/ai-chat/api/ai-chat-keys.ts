import type { AiChatDocumentRef } from '../types/ai-chat';

export const aiChatKeys = {
  all: ['ai-chat'] as const,
  thread: ({ contractId, documentType, documentId }: AiChatDocumentRef) =>
    [
      ...aiChatKeys.all,
      'thread',
      contractId,
      documentType,
      documentId,
    ] as const,
};
