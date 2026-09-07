import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface CopyableValueProps {
  label: string;
  value: string;
  className?: string;
}

export function CopyableValue({ className, label, value }: CopyableValueProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success(`Đã sao chép ${label.toLowerCase()}.`);
    } catch {
      toast.error('Không thể sao chép tự động. Hãy chọn và sao chép thủ công.');
    }
  };

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-muted-foreground text-xs font-medium">{label}</p>
        <Button
          aria-label={`Sao chép ${label}`}
          className="h-8"
          onClick={() => void handleCopy()}
          size="sm"
          type="button"
          variant="ghost"
        >
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          {copied ? 'Đã chép' : 'Sao chép'}
        </Button>
      </div>
      <code className="block overflow-x-auto rounded-xl bg-slate-950 p-4 text-xs leading-6 text-slate-50">
        {value}
      </code>
    </div>
  );
}
