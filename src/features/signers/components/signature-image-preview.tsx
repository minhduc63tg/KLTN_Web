import { ImageOff } from 'lucide-react';
import { useEffect, useMemo } from 'react';

import { Button } from '@/components/ui/button';
import { formatFileSize } from '@/lib/formatters/file-size';

interface SignatureImagePreviewProps {
  file: File;
  onRemove: () => void;
}

export function SignatureImagePreview({
  file,
  onRemove,
}: SignatureImagePreviewProps) {
  const url = useMemo(() => URL.createObjectURL(file), [file]);

  useEffect(() => {
    return () => URL.revokeObjectURL(url);
  }, [url]);

  return (
    <div className="border-border/70 space-y-3 rounded-xl border p-3">
      <div className="bg-white p-3">
        <img
          alt="Xem trước ảnh chữ ký đã chọn"
          className="mx-auto max-h-40 max-w-full object-contain"
          src={url}
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-muted-foreground text-xs">
          {file.name} · {formatFileSize(file.size)}
        </p>
        <Button onClick={onRemove} size="sm" type="button" variant="ghost">
          <ImageOff aria-hidden="true" />
          Chọn ảnh khác
        </Button>
      </div>
      <p className="text-muted-foreground text-xs leading-5">
        Kiểm tra ảnh không bị trắng, cắt mất nét hoặc chứa nội dung ngoài chữ
        ký. Nền sáng, tương phản rõ sẽ cho kết quả tốt hơn.
      </p>
    </div>
  );
}
