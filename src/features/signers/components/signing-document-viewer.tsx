import { ExternalLink, LoaderCircle, RotateCw } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import type { SigningDocument } from '@/features/signers/types/signer';

const labels = {
  loading: 'Đang tải và kiểm tra tài liệu…',
  failed: 'Không thể mở tài liệu. Bạn chưa thể ký.',
  retry: 'Tải lại',
  open: 'Mở tài liệu trong tab mới',
  frameTitle: 'Nội dung tài liệu cần ký',
  imageAlt: 'Nội dung tài liệu cần ký',
};

interface SigningDocumentViewerProps {
  document: SigningDocument;
  loadFile: () => Promise<Blob>;
  onReadyChange: (ready: boolean) => void;
  /** Turns a load failure into user-facing text; defaults to a generic message. */
  getErrorMessage?: (error: unknown) => string;
  /** Return false when retrying cannot help (for example an expired session). */
  canRetry?: (error: unknown) => boolean;
  /** Called once per failed load, with the original error. */
  onError?: (error: unknown) => void;
}

function DocumentMetadata({ document }: { document: SigningDocument }) {
  return (
    <div className={'rounded-xl border p-4'}>
      <strong>{document.title}</strong>
      <p>{document.code}</p>
      <code className={'text-xs break-all'}>{document.fileHash}</code>
    </div>
  );
}

interface DocumentPreviewProps {
  failure: { message: string; retryable: boolean } | null;
  onRetry: () => void;
  source: { url: string; type: string } | null;
}

function DocumentPreview({ failure, onRetry, source }: DocumentPreviewProps) {
  if (failure) {
    return (
      <div role="alert">
        <p>{failure.message}</p>
        {failure.retryable ? (
          <Button onClick={onRetry} type={'button'}>
            <RotateCw />
            {labels.retry}
          </Button>
        ) : null}
      </div>
    );
  }
  if (!source)
    return (
      <p role="status">
        <LoaderCircle className={'animate-spin'} />
        {labels.loading}
      </p>
    );
  if (source.type === 'application/pdf') {
    return (
      <div className="space-y-2">
        <iframe
          className={'h-[32rem] w-full'}
          src={source.url}
          title={labels.frameTitle}
        />
        <p className="text-muted-foreground text-xs leading-5">
          Nếu tài liệu không hiển thị (thường gặp trên điện thoại), hãy mở trong
          tab mới.{' '}
          <a
            className="text-primary inline-flex items-center gap-1 font-medium hover:underline"
            href={source.url}
            rel="noreferrer"
            target="_blank"
          >
            {labels.open}
            <ExternalLink aria-hidden="true" className="size-3" />
          </a>
        </p>
      </div>
    );
  }
  return (
    <img alt={labels.imageAlt} className={'max-h-[32rem]'} src={source.url} />
  );
}

export function SigningDocumentViewer({
  document,
  loadFile,
  onReadyChange,
  getErrorMessage,
  canRetry,
  onError,
}: SigningDocumentViewerProps) {
  const [attempt, setAttempt] = useState(0);
  const [source, setSource] = useState<{ url: string; type: string } | null>(
    null,
  );
  const [failure, setFailure] = useState<{
    message: string;
    retryable: boolean;
  } | null>(null);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    onReadyChange(false);
    void loadFile()
      .then((file) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(file);
        setSource({ url: objectUrl, type: file.type });
        onReadyChange(true);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setFailure({
          message: getErrorMessage?.(error) ?? labels.failed,
          retryable: canRetry ? canRetry(error) : true,
        });
        onError?.(error);
      });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
    // The handlers are intentionally read from the latest render only when a load starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt, document.id, loadFile, onReadyChange]);

  return (
    <section className={'space-y-4'}>
      <DocumentMetadata document={document} />
      <DocumentPreview
        failure={failure}
        onRetry={() => {
          setFailure(null);
          setSource(null);
          setAttempt((value) => value + 1);
        }}
        source={source}
      />
    </section>
  );
}
