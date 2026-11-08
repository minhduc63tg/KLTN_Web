import { ImageOff } from 'lucide-react';
import { useEffect, useState } from 'react';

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
  const [url, setUrl] = useState<string | null>(null);

  // Create and revoke the URL in the same effect so StrictMode's extra mount/unmount cycle
  // can never leave the preview pointing at an already revoked URL.
  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    // Resource lifecycle sync: the object URL only exists while this effect is active.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  return (
    <div className="border-border/70 space-y-3 rounded-xl border p-3">
      <div className="bg-white p-3">
        {url ? (
          <img
            alt="Xem trước ảnh chữ ký đã chọn"
            className="mx-auto max-h-40 max-w-full object-contain"
            src={url}
          />
        ) : null}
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
