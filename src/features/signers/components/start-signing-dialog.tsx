import { LoaderCircle, LockKeyhole, Send } from 'lucide-react';
import { useState } from 'react';

import { OperationError } from '@/components/common/operation-error';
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
import { Select } from '@/components/ui/select';
import { formatDate } from '@/lib/formatters/date';

import type { SignerDocumentType, SigningVersionOption } from '../types/signer';
import { getSignerErrorMessage } from '../utils/signer-error-message';

interface StartSigningDialogProps {
  documentType: SignerDocumentType;
  documentLabel: string;
  disabledReason?: string;
  isPending: boolean;
  onStart: (versionId?: string) => Promise<void>;
  signingVersions?: SigningVersionOption[];
}

export function StartSigningDialog({
  documentType,
  documentLabel,
  disabledReason,
  isPending,
  onStart,
  signingVersions = [],
}: StartSigningDialogProps) {
  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedVersionId, setSelectedVersionId] = useState('');
  const requiresVersion = documentType === 'contract';
  const selectedVersion = signingVersions.find(
    ({ id }) => id === selectedVersionId,
  );

  const handleStart = async () => {
    setErrorMessage(null);

    if (requiresVersion && !selectedVersionId) {
      setErrorMessage('Vui lòng chọn phiên bản hợp đồng sẽ được ký.');
      return;
    }

    try {
      await onStart(selectedVersionId || undefined);
      setOpen(false);
    } catch (error) {
      setErrorMessage(
        getSignerErrorMessage(error, `Không thể mở ${documentLabel} để ký.`),
      );
    }
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <AlertDialog
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen);
          if (!nextOpen) {
            setErrorMessage(null);
            setSelectedVersionId('');
          }
        }}
        open={open}
      >
        <AlertDialogTrigger asChild>
          <Button disabled={Boolean(disabledReason)} type="button">
            <Send aria-hidden="true" />
            Bắt đầu ký
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Mở {documentLabel} để ký?</AlertDialogTitle>
            <AlertDialogDescription>
              {requiresVersion
                ? 'Chọn chính xác phiên bản mà mọi người sẽ ký. Phiên bản này sẽ được cố định khi hợp đồng chuyển sang trạng thái chờ ký.'
                : 'Bản nháp sẽ chuyển sang trạng thái chờ ký. Sau bước này, bạn không thể thay đổi nội dung tài liệu hoặc danh sách người ký.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {requiresVersion ? (
            <div className="space-y-3">
              <div className="space-y-2">
                <label
                  className="text-sm font-medium"
                  htmlFor="signing-version"
                >
                  Phiên bản dùng để ký
                </label>
                <Select
                  disabled={isPending}
                  id="signing-version"
                  onChange={(event) => setSelectedVersionId(event.target.value)}
                  value={selectedVersionId}
                >
                  <option value="">Chọn một phiên bản</option>
                  {signingVersions.map((version) => (
                    <option key={version.id} value={version.id}>
                      Phiên bản {version.versionNumber} ·{' '}
                      {formatDate(version.createdAt)}
                    </option>
                  ))}
                </Select>
              </div>
              {selectedVersion ? (
                <div className="bg-surface-subtle/70 border-border/60 space-y-2 rounded-xl border p-3.5">
                  <p className="flex items-center gap-2 text-sm font-semibold">
                    <LockKeyhole
                      aria-hidden="true"
                      className="text-primary size-4"
                    />
                    Phiên bản {selectedVersion.versionNumber} sẽ được cố định
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {selectedVersion.changeNote ?? 'Không có ghi chú thay đổi.'}
                  </p>
                  <code className="bg-muted block rounded-lg p-2 text-xs break-all">
                    {selectedVersion.fileHash}
                  </code>
                </div>
              ) : (
                <p className="text-muted-foreground text-xs">
                  Bạn phải chọn một phiên bản trước khi xác nhận bắt đầu ký.
                </p>
              )}
            </div>
          ) : null}
          <OperationError message={errorMessage} />
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Huỷ</AlertDialogCancel>
            <AlertDialogAction
              disabled={isPending || (requiresVersion && !selectedVersionId)}
              onClick={(event) => {
                event.preventDefault();
                void handleStart();
              }}
            >
              {isPending ? (
                <LoaderCircle aria-hidden="true" className="animate-spin" />
              ) : (
                <Send aria-hidden="true" />
              )}
              {isPending ? 'Đang bắt đầu…' : 'Xác nhận bắt đầu'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {disabledReason ? (
        <p className="text-muted-foreground max-w-xs text-right text-xs">
          {disabledReason}
        </p>
      ) : null}
    </div>
  );
}
