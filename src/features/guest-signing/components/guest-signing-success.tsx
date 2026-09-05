import { ExternalLink, FileCheck2, RotateCcw } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { formatDateTime } from '@/lib/formatters/date';

import type { GuestSigningResult } from '../types/guest-signing';

interface GuestSigningSuccessProps {
  result: GuestSigningResult;
  onStartAnother: () => void;
}

export function GuestSigningSuccess({
  result,
  onStartAnother,
}: GuestSigningSuccessProps) {
  const documentId = result.appendixId ?? result.contractId;

  return (
    <Card>
      <CardHeader className="items-center text-center">
        <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <FileCheck2 aria-hidden="true" className="size-6" />
        </div>
        <CardTitle>Đã ký tài liệu thành công</CardTitle>
        <CardDescription className="leading-6">
          Backend đã ghi nhận lượt ký của {result.fullName}.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <dl className="bg-muted/60 grid gap-3 rounded-lg border p-4 text-sm">
          <div className="grid gap-1 sm:grid-cols-[8rem_1fr]">
            <dt className="text-muted-foreground">Loại tài liệu</dt>
            <dd className="font-medium">
              {result.appendixId ? 'Phụ lục' : 'Hợp đồng'}
            </dd>
          </div>
          <div className="grid gap-1 sm:grid-cols-[8rem_1fr]">
            <dt className="text-muted-foreground">Mã tài liệu</dt>
            <dd>
              <code className="text-xs break-all">{documentId}</code>
            </dd>
          </div>
          <div className="grid gap-1 sm:grid-cols-[8rem_1fr]">
            <dt className="text-muted-foreground">Thời điểm ký</dt>
            <dd>{result.signedAt ? formatDateTime(result.signedAt) : '—'}</dd>
          </div>
        </dl>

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
