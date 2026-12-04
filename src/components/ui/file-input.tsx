import type { ComponentProps } from 'react';
import { Upload } from 'lucide-react';

import { cn } from '@/lib/utils';

import { buttonVariants } from './button-variants';

interface FileInputProps extends Omit<ComponentProps<'input'>, 'type'> {
  /** Name of the file currently held by the form; `undefined` when empty. */
  fileName?: string;
  buttonLabel?: string;
  emptyLabel?: string;
}

/**
 * File picker with Vietnamese copy. The native control's button text
 * ("Choose File / No file chosen") follows the browser language, so the
 * native input stays in the DOM for keyboard, label and form behaviour but
 * is visually hidden behind a styled label.
 */
function FileInput({
  className,
  fileName,
  buttonLabel = 'Chọn tệp',
  emptyLabel = 'Chưa chọn tệp',
  id,
  ...props
}: FileInputProps) {
  return (
    <div
      className={cn(
        'border-input bg-surface-raised flex min-h-11 w-full items-center gap-3 rounded-lg border px-1.5 py-1.5 shadow-xs',
        'has-[input[aria-invalid=true]]:border-destructive has-[input[aria-invalid=true]]:ring-destructive/20 has-[input[aria-invalid=true]]:ring-2',
        'has-[input:disabled]:bg-muted/60 has-[input:disabled]:opacity-70',
        className,
      )}
      data-slot="file-input"
    >
      <input className="peer sr-only" id={id} type="file" {...props} />
      <label
        className={cn(
          buttonVariants({ variant: 'outline', size: 'sm' }),
          'cursor-pointer sm:h-8',
          'peer-focus-visible:ring-ring peer-focus-visible:ring-offset-background peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2',
          'peer-disabled:pointer-events-none peer-disabled:cursor-not-allowed',
        )}
        htmlFor={id}
      >
        <Upload aria-hidden="true" />
        {buttonLabel}
      </label>
      <span
        className={cn(
          'min-w-0 truncate text-sm',
          fileName ? 'text-foreground' : 'text-muted-foreground',
        )}
      >
        {fileName ?? emptyLabel}
      </span>
    </div>
  );
}

export { FileInput };
