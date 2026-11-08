import { ExternalLink, FileCheck2, FileX2, RotateCcw } from 'lucide-react';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { formatDateTime } from '@/lib/formatters/date';

import type { SigningDocument } from '@/features/signers/types/signer';

import type { GuestSigningResult } from '../types/guest-signing';

interface GuestSigningSuccessProps {
  result: GuestSigningResult;
  /** The document the guest just acted on, kept so the code and title can be shown. */
  document?: SigningDocument | null;
  onStartAnother: () => void;
}

export function GuestSigningSuccess({
  result,
  document = null,
  onStartAnother,
}: GuestSigningSuccessProps) {
  const documentId = result.appendixId ?? result.contractId;
  const declined = result.status === 'DECLINED';
  const ResultIcon = declined ? FileX2 : FileCheck2;

  return (
    <Card>
      <CardHeader className="items-center text-center">
        <div
          className={
            declined
              ? 'bg-muted text-muted-foreground mb-2 flex size-12 items-center justify-center rounded-full'
              : 'bg-success-soft text-success-foreground ring-success/10 mb-2 flex size-12 items-center justify-center rounded-full ring-1'
          }
        >
          <ResultIcon aria-hidden="true" className="size-6" />
        </div>
        <CardTitle>
          {declined ? 'Đã ghi nhận từ chối ký' : 'Đã ký tài liệu thành công'}
        </CardTitle>
        <CardDescription className="leading-6">
          {declined
            ? 'Yêu cầu ký đã kết thúc. Chủ sở hữu có thể xem lý do; chữ ký của các bên khác nếu có vẫn được giữ lại.'
            : `Lượt ký của ${result.fullName} đã được ghi nhận an toàn.`}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <dl className="bg-surface-subtle/70 border-border/60 grid gap-3 rounded-xl border p-4 text-sm">
          <div className="grid gap-1 sm:grid-cols-[8rem_1fr]">
            <dt className="text-muted-foreground">Loại tài liệu</dt>
            <dd className="font-medium">
              {result.appendixId ? 'Phụ lục' : 'Hợp đồng'}
            </dd>
          </div>
          <div className="grid gap-1 sm:grid-cols-[8rem_1fr]">
            <dt className="text-muted-foreground">Mã tài liệu</dt>
            <dd>
              {document ? (
                <span className="font-medium">
                  {document.code} · {document.title}
                </span>
              ) : (
                <code className="text-xs break-all">{documentId}</code>
              )}
            </dd>
          </div>
          <div className="grid gap-1 sm:grid-cols-[8rem_1fr]">
            <dt className="text-muted-foreground">
              {declined ? 'Thời điểm từ chối' : 'Thời điểm ký'}
            </dt>
            <dd>
              {declined
                ? result.declinedAt
                  ? formatDateTime(result.declinedAt)
                  : '—'
                : result.signedAt
                  ? formatDateTime(result.signedAt)
                  : '—'}
            </dd>
          </div>
        </dl>
        {!declined ? (
          <Alert>
            <AlertTitle>Bước tiếp theo</AlertTitle>
            <AlertDescription className="leading-6">
              Khi tất cả người ký hoàn tất, hệ thống sẽ tạo bản PDF ký cuối. Bạn
              sẽ nhận email có liên kết để nhận bản này (xác thực bằng OTP gửi
              tới chính email này). Việc tạo PDF có thể mất vài phút; nếu chưa
              thấy email, hãy kiểm tra thư rác hoặc hỏi chủ hợp đồng.
            </AlertDescription>
          </Alert>
        ) : null}
        {declined && result.declineReason ? (
          <p className="bg-muted rounded-lg p-4 text-sm break-words whitespace-pre-wrap">
            Lý do: {result.declineReason}
          </p>
        ) : null}

        <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
          {result.signatureImageUrl ? (
            <Button asChild variant="outline">
              <a
                href={result.signatureImageUrl}
                rel="noreferrer"
                target="_blank"
              >
                Xem ảnh chữ ký
                <ExternalLink aria-hidden="true" />
              </a>
            </Button>
          ) : null}
          <Button onClick={onStartAnother} type="button" variant="outline">
            <RotateCcw aria-hidden="true" />
            Dùng lời mời khác
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
