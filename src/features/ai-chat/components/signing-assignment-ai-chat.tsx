import { Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

import { getSigningDocumentChatRef } from '../utils/signing-document-ref';
import { AiChatPanel } from './ai-chat-panel';

interface SigningAssignmentAiChatProps {
  document: Parameters<typeof getSigningDocumentChatRef>[0];
  documentLabel: string;
}

/** Slide-over chat for a registered signer, bound to the exact document they must sign. */
export function SigningAssignmentAiChat({
  document,
  documentLabel,
}: SigningAssignmentAiChatProps) {
  const documentRef = getSigningDocumentChatRef(document);
  if (!documentRef) return null;

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          className="border-ai/25 text-ai-foreground hover:border-ai/40 hover:bg-ai-soft hover:text-ai-foreground"
          size="sm"
          variant="outline"
        >
          <Sparkles aria-hidden="true" />
          Hỏi AI
        </Button>
      </SheetTrigger>
      <SheetContent
        className="w-full max-w-xl overflow-y-auto sm:w-[36rem]"
        side="right"
      >
        <SheetHeader>
          <SheetTitle>AI hỏi đáp · {documentLabel}</SheetTitle>
          <SheetDescription>
            Hỏi về nội dung đúng bản tài liệu bạn được yêu cầu ký.
          </SheetDescription>
        </SheetHeader>
        <div className="px-5 pb-6">
          <AiChatPanel
            documentLabel={documentLabel}
            documentRef={documentRef}
            embedded
            key={`${documentRef.documentType}-${documentRef.documentId}`}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
