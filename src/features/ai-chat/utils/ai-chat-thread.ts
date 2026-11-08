import type { AiChatAnswer, AiChatThread } from '../types/ai-chat';

/** Adds a freshly answered question to a cached thread without duplicating messages. */
export function appendAnswerToThread(
  thread: AiChatThread | undefined,
  answer: AiChatAnswer,
): AiChatThread {
  const known = new Set(thread?.messages.map((message) => message.id));
  const added = [answer.userMessage, answer.assistantMessage].filter(
    (message) => !known.has(message.id),
  );
  return {
    conversationId: answer.conversationId,
    canAsk: thread?.canAsk ?? true,
    readOnlyReason: thread?.readOnlyReason ?? null,
    messages: [...(thread?.messages ?? []), ...added],
    disclaimer: answer.disclaimer,
  };
}

export function emptyThread(thread: AiChatThread | undefined): AiChatThread {
  return {
    conversationId: null,
    canAsk: thread?.canAsk ?? true,
    readOnlyReason: thread?.readOnlyReason ?? null,
    messages: [],
    disclaimer: thread?.disclaimer ?? '',
  };
}
