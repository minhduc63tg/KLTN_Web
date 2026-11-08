import { useEffect, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent, ReactNode } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bot, MessageSquareText, SendHorizontal, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { OperationError } from '@/components/common/operation-error';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';

import {
  askAiChat,
  clearAiChatThread,
  getAiChatThread,
} from '../api/ai-chat-api';
import { aiChatKeys } from '../api/ai-chat-keys';
import {
  aiChatQuestionMaxLength,
  type AiChatDocumentRef,
} from '../types/ai-chat';
import { getAiChatErrorMessage } from '../utils/ai-chat-error-message';
import { appendAnswerToThread, emptyThread } from '../utils/ai-chat-thread';
import { AiChatMessageList } from './ai-chat-message-list';

interface AiChatPanelProps {
  documentRef: AiChatDocumentRef;
  /** Short label of the document, e.g. "phiên bản 2" or "phụ lục PL-01". */
  documentLabel: string;
  /** Render without the outer card when the panel is already inside a sheet or dialog. */
  embedded?: boolean;
}

export function AiChatPanel({
  documentRef,
  documentLabel,
  embedded = false,
}: AiChatPanelProps) {
  const queryClient = useQueryClient();
  const queryKey = aiChatKeys.thread(documentRef);
  const [draft, setDraft] = useState('');
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const threadQuery = useQuery({
    queryKey,
    queryFn: () => getAiChatThread(documentRef),
  });
  const thread = threadQuery.data;

  const askMutation = useMutation({
    mutationFn: (content: string) => askAiChat(documentRef, content),
    onSuccess: (answer) => {
      queryClient.setQueryData(queryKey, (previous: typeof thread) =>
        appendAnswerToThread(previous, answer),
      );
      setDraft('');
    },
  });
  const clearMutation = useMutation({
    mutationFn: () => clearAiChatThread(documentRef),
    onSuccess: () => {
      queryClient.setQueryData(queryKey, (previous: typeof thread) =>
        emptyThread(previous),
      );
      askMutation.reset();
      toast.success('Đã xóa lịch sử hội thoại với AI.');
    },
  });

  const messageCount = thread?.messages.length ?? 0;
  const pendingQuestion = askMutation.isPending ? askMutation.variables : null;
  useEffect(() => {
    bottomRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [messageCount, pendingQuestion]);

  const trimmed = draft.trim();
  const canSubmit =
    Boolean(thread?.canAsk) &&
    privacyAccepted &&
    trimmed.length > 0 &&
    trimmed.length <= aiChatQuestionMaxLength &&
    !askMutation.isPending;

  const submit = () => {
    if (!canSubmit) return;
    askMutation.mutate(trimmed);
  };
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    submit();
  };
  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      submit();
    }
  };

  let body: ReactNode = null;
  if (threadQuery.isPending) {
    body = (
      <div className="space-y-3">
        <Skeleton className="h-16 w-3/4" />
        <Skeleton className="ml-auto h-12 w-1/2" />
      </div>
    );
  } else if (threadQuery.isError) {
    body = (
      <ErrorState
        message={getAiChatErrorMessage(threadQuery.error)}
        onRetry={() => void threadQuery.refetch()}
        title="Không tải được hội thoại"
      />
    );
  } else if (thread) {
    body = (
      <>
        {thread.messages.length === 0 && !pendingQuestion ? (
          <EmptyState
            className="min-h-40 py-8"
            description={`Hỏi AI về nội dung ${documentLabel}, ví dụ: "Thời hạn hợp đồng là bao lâu?" hoặc "Bên nào chịu trách nhiệm thanh toán?".`}
            icon={MessageSquareText}
            title="Chưa có câu hỏi nào"
          />
        ) : (
          <div className="max-h-[28rem] overflow-y-auto pr-1">
            <AiChatMessageList
              messages={thread.messages}
              pendingQuestion={pendingQuestion}
            />
            <div ref={bottomRef} />
          </div>
        )}

        {!thread.canAsk ? (
          <Alert>
            <AlertTitle>Tài liệu đã được lưu trữ</AlertTitle>
            <AlertDescription>
              Bạn vẫn xem được lịch sử nhưng không thể hỏi thêm.
            </AlertDescription>
          </Alert>
        ) : (
          <form className="space-y-3" onSubmit={handleSubmit}>
            <Alert className="border-warning/30 bg-warning-soft/40">
              <AlertTitle>Quyền riêng tư khi dùng AI</AlertTitle>
              <AlertDescription className="space-y-3">
                <p>
                  Mỗi câu hỏi sẽ gửi file tài liệu và thông tin cơ bản của hợp
                  đồng (trạng thái, ngày hiệu lực, tên người ký) tới Google
                  Gemini để tạo câu trả lời.
                </p>
                <label className="text-foreground flex cursor-pointer items-start gap-2 text-sm">
                  <input
                    checked={privacyAccepted}
                    className="border-input mt-0.5 size-4 rounded"
                    onChange={(event) =>
                      setPrivacyAccepted(event.target.checked)
                    }
                    type="checkbox"
                  />
                  <span>Tôi hiểu và đồng ý gửi dữ liệu tới Gemini.</span>
                </label>
              </AlertDescription>
            </Alert>
            <Textarea
              aria-label="Câu hỏi cho AI"
              className="min-h-20"
              disabled={askMutation.isPending}
              maxLength={aiChatQuestionMaxLength}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Nhập câu hỏi về tài liệu này… (Ctrl + Enter để gửi)"
              value={draft}
            />
            <OperationError
              message={
                askMutation.isError
                  ? getAiChatErrorMessage(askMutation.error)
                  : null
              }
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-muted-foreground text-xs">
                {draft.length}/{aiChatQuestionMaxLength}
              </span>
              <Button disabled={!canSubmit} type="submit">
                <SendHorizontal aria-hidden="true" />
                {askMutation.isPending ? 'Đang trả lời…' : 'Gửi câu hỏi'}
              </Button>
            </div>
          </form>
        )}

        <p className="text-muted-foreground text-xs leading-5">
          {thread.disclaimer}
        </p>
        {thread.messages.length > 0 ? (
          <div className="flex flex-col items-start gap-2">
            <OperationError
              message={
                clearMutation.isError
                  ? getAiChatErrorMessage(clearMutation.error)
                  : null
              }
            />
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  disabled={clearMutation.isPending || askMutation.isPending}
                  size="sm"
                  variant="ghost"
                >
                  <Trash2 aria-hidden="true" />
                  Xóa lịch sử
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Xóa lịch sử hội thoại?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Toàn bộ câu hỏi và câu trả lời của bạn về {documentLabel} sẽ
                    bị xóa vĩnh viễn. Người khác không bị ảnh hưởng.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Hủy</AlertDialogCancel>
                  <AlertDialogAction onClick={() => clearMutation.mutate()}>
                    Xóa lịch sử
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        ) : null}
      </>
    );
  }

  if (embedded) {
    return (
      <section aria-label="AI hỏi đáp" className="space-y-4">
        {body}
      </section>
    );
  }

  return (
    <section aria-labelledby="ai-chat-title">
      <Card className="border-info/20">
        <CardHeader>
          <div className="flex items-start gap-3">
            <span className="bg-info-soft text-info-foreground ring-info/10 flex size-10 shrink-0 items-center justify-center rounded-xl ring-1">
              <Bot aria-hidden="true" className="size-5" />
            </span>
            <div>
              <CardTitle id="ai-chat-title">AI hỏi đáp</CardTitle>
              <CardDescription>
                Đặt câu hỏi về nội dung {documentLabel}. AI chỉ trả lời dựa trên
                tài liệu và kèm trích dẫn.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">{body}</CardContent>
      </Card>
    </section>
  );
}
