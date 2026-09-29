import { LoaderCircle, RotateCw } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import type { SigningDocument } from '@/features/signers/types/signer';

const labels = {
  loading: '\u0110ang t\u1ea3i v\u00e0 ki\u1ec3m tra t\u00e0i li\u1ec7u\u2026',
  failed:
    'Kh\u00f4ng th\u1ec3 m\u1edf t\u00e0i li\u1ec7u. B\u1ea1n ch\u01b0a th\u1ec3 k\u00fd.',
  retry: 'T\u1ea3i l\u1ea1i',
};

interface SigningDocumentViewerProps {
  document: SigningDocument;
  loadFile: () => Promise<Blob>;
  onReadyChange: (ready: boolean) => void;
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
  failed: boolean;
  onRetry: () => void;
  source: { url: string; type: string } | null;
}

function DocumentPreview({ failed, onRetry, source }: DocumentPreviewProps) {
  if (failed) {
    return (
      <div>
        <p>{labels.failed}</p>
        <Button onClick={onRetry} type={'button'}>
          <RotateCw />
          {labels.retry}
        </Button>
      </div>
    );
  }
  if (!source)
    return (
      <p>
        <LoaderCircle className={'animate-spin'} />
        {labels.loading}
      </p>
    );
  if (source.type === 'application/pdf') {
    return (
      <iframe
        className={'h-[32rem] w-full'}
        src={source.url}
        title={'Document'}
      />
    );
  }
  return <img alt={'Document'} className={'max-h-[32rem]'} src={source.url} />;
}

export function SigningDocumentViewer({
  document,
  loadFile,
  onReadyChange,
}: SigningDocumentViewerProps) {
  const [attempt, setAttempt] = useState(0);
  const [source, setSource] = useState<{ url: string; type: string } | null>(
    null,
  );
  const [failed, setFailed] = useState(false);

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
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [attempt, document.id, loadFile, onReadyChange]);

  return (
    <section className={'space-y-4'}>
      <DocumentMetadata document={document} />
      <DocumentPreview
        failed={failed}
        onRetry={() => {
          setFailed(false);
          setSource(null);
          setAttempt((value) => value + 1);
        }}
        source={source}
      />
    </section>
  );
}
