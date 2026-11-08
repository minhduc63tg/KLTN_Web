import { apiClient } from '@/lib/api/api-client';

import type {
  AiChatAnswer,
  AiChatDocumentRef,
  AiChatThread,
} from '../types/ai-chat';
import { parseAiChatAnswer, parseAiChatThread } from '../utils/ai-chat-parser';

/** Gemini can take much longer than the 15 s default used for ordinary API calls. */
export const aiChatAskTimeoutMs = 90_000;

export async function getAiChatThread(
  ref: AiChatDocumentRef,
): Promise<AiChatThread> {
  const { data } = await apiClient.get<unknown>('/ai/chat/thread', {
    params: ref,
  });
  return parseAiChatThread(data);
}

export async function askAiChat(
  ref: AiChatDocumentRef,
  content: string,
): Promise<AiChatAnswer> {
  const { data } = await apiClient.post<unknown>(
    '/ai/chat/messages',
    { ...ref, content },
    { timeout: aiChatAskTimeoutMs },
  );
  return parseAiChatAnswer(data);
}

export async function clearAiChatThread(ref: AiChatDocumentRef): Promise<void> {
  await apiClient.delete('/ai/chat/thread', { params: ref });
}
