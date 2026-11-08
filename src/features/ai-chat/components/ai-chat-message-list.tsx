import { Bot, LoaderCircle, UserRound } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { formatDateTime } from '@/lib/formatters/date';

import type { AiChatMessage } from '../types/ai-chat';

interface AiChatMessageListProps {
  messages: AiChatMessage[];
  /** Question currently waiting for an answer; shown optimistically. */
  pendingQuestion?: string | null;
}

function Citations({ message }: { message: AiChatMessage }) {
  if (message.citations.length === 0) return null;

  return (
    <ul
      aria-label="Trích dẫn từ tài liệu"
      className="mt-3 space-y-2 border-t pt-3"
    >
      {message.citations.map((citation, index) => (
        <li
          className="bg-surface-subtle/70 rounded-lg px-3 py-2 text-xs leading-5"
          key={`${message.id}-${index}`}
        >
          <Badge className="mr-2" variant="outline">
            {citation.page ? `Trang ${citation.page}` : 'Không rõ trang'}
          </Badge>
          <q className="text-muted-foreground">{citation.excerpt}</q>
        </li>
      ))}
    </ul>
  );
}

function MessageBubble({ message }: { message: AiChatMessage }) {
  const isUser = message.role === 'USER';
  const Icon = isUser ? UserRound : Bot;

  return (
    <li className={cn('flex gap-3', isUser && 'flex-row-reverse')}>
      <span
        aria-hidden="true"
        className={cn(
          'flex size-8 shrink-0 items-center justify-center rounded-full',
          isUser
            ? 'bg-primary text-primary-foreground'
            : 'bg-info-soft text-info-foreground',
        )}
      >
        <Icon className="size-4" />
      </span>
      <div
        className={cn(
          'max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6',
          isUser
            ? 'bg-primary/10 text-foreground'
            : 'bg-surface-raised border-border/70 border',
        )}
      >
        <p className="break-words whitespace-pre-wrap">{message.content}</p>
        {!isUser && message.found === false ? (
          <Badge className="mt-2" variant="outline">
            Không tìm thấy trong tài liệu
          </Badge>
        ) : null}
        {!isUser ? <Citations message={message} /> : null}
        <p className="text-muted-foreground mt-2 text-xs">
          {formatDateTime(message.createdAt)}
        </p>
      </div>
    </li>
  );
}

export function AiChatMessageList({
  messages,
  pendingQuestion = null,
}: AiChatMessageListProps) {
  return (
    <ol aria-live="polite" className="space-y-4">
      {messages.map((message) => (
        <MessageBubble key={message.id} message={message} />
      ))}
      {pendingQuestion ? (
        <>
          <li className="flex flex-row-reverse gap-3">
            <span
              aria-hidden="true"
              className="bg-primary text-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-full"
            >
              <UserRound className="size-4" />
            </span>
            <p className="bg-primary/10 max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 break-words whitespace-pre-wrap">
              {pendingQuestion}
            </p>
          </li>
          <li
            className="text-muted-foreground flex items-center gap-2 text-sm"
            role="status"
          >
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
            AI đang đọc tài liệu và soạn câu trả lời…
          </li>
        </>
      ) : null}
    </ol>
  );
}
