import { Check, Copy, FileCheck2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

import type { FileHashResult } from '../types/file-hash';
import { formatFileSize } from '../utils/file-size';

export function FileHashResultCard({ result }: { result: FileHashResult }) {
  const [copied, setCopied] = useState(false);

  const copyHash = async () => {
    try {
      await navigator.clipboard.writeText(result.fileHash);
      setCopied(true);
      toast.success('Đã sao chép SHA-256 hash.');
    } catch {
      toast.error('Không thể sao chép tự động. Hãy chọn và sao chép hash.');
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-success-soft text-success-foreground ring-success/10 flex size-10 items-center justify-center rounded-xl ring-1">
              <FileCheck2 aria-hidden="true" className="size-5" />
            </div>
            <div>
              <CardTitle>Kết quả SHA-256</CardTitle>
              <CardDescription className="mt-1">
                Mã định danh được tính trực tiếp từ nội dung file.
              </CardDescription>
            </div>
          </div>
          <Badge
            className="border-success/20 bg-success-soft text-success-foreground"
            variant="outline"
          >
            Đã hoàn tất
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <dl className="bg-surface-subtle/70 border-border/60 grid gap-3 rounded-xl border p-4 text-sm">
          <div className="grid gap-1 sm:grid-cols-[7rem_1fr]">
            <dt className="text-muted-foreground">Tên tệp</dt>
            <dd className="font-medium break-all">{result.fileName}</dd>
          </div>
          <div className="grid gap-1 sm:grid-cols-[7rem_1fr]">
            <dt className="text-muted-foreground">MIME type</dt>
            <dd>{result.mimeType || 'Không được cung cấp'}</dd>
          </div>
          <div className="grid gap-1 sm:grid-cols-[7rem_1fr]">
            <dt className="text-muted-foreground">Dung lượng</dt>
            <dd>{formatFileSize(result.size)}</dd>
          </div>
        </dl>

        <div className="space-y-2">
          <p className="text-sm font-medium">SHA-256 của file</p>
          <div className="rounded-xl bg-slate-950 p-4 text-slate-50">
            <code className="text-xs leading-6 break-all">
              {result.fileHash}
            </code>
          </div>
        </div>

        <Button
          className="w-full"
          onClick={() => void copyHash()}
          type="button"
          variant="outline"
        >
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          {copied ? 'Đã sao chép' : 'Sao chép hash'}
        </Button>

        <p className="text-muted-foreground text-xs leading-5">
          Bạn có thể dán mã này vào trường SHA-256 khi tạo phiên bản hoặc phụ
          lục. Hãy lưu file ở nơi phù hợp trước khi dùng URL tài liệu.
        </p>
      </CardContent>
    </Card>
  );
}
