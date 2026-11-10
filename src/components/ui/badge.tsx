import { cva, type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex w-fit shrink-0 items-center justify-center gap-1.5 rounded-full border px-2.5 py-1 text-xs leading-none font-semibold whitespace-nowrap [&_svg]:size-3.5 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary text-primary-foreground',
        secondary: 'border-transparent bg-secondary text-secondary-foreground',
        outline: 'border-border bg-surface-raised text-foreground',
        success: 'border-success/20 bg-success-soft text-success-foreground',
        warning: 'border-warning/25 bg-warning-soft text-warning-foreground',
        info: 'border-info/20 bg-info-soft text-info-foreground',
        destructive: 'border-destructive/20 bg-destructive/10 text-destructive',
        orange: 'border-orange/25 bg-orange-soft text-orange-foreground',
        ai: 'border-ai/20 bg-ai-soft text-ai-foreground',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span
      className={cn(badgeVariants({ variant }), className)}
      data-slot="badge"
      {...props}
    />
  );
}

export { Badge };
