import { cva } from 'class-variance-authority';

export const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-[color,background-color,border-color,box-shadow,transform] duration-150 disabled:pointer-events-none disabled:opacity-45 data-[loading=true]:pointer-events-none [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground shadow-[0_1px_2px_rgba(15,23,42,0.16)] hover:bg-primary/92 active:translate-y-px',
        destructive:
          'bg-destructive text-white shadow-[0_1px_2px_rgba(127,29,29,0.18)] hover:bg-destructive/90 active:translate-y-px',
        outline:
          'border border-input bg-surface-raised text-foreground shadow-xs hover:border-primary/30 hover:bg-accent hover:text-accent-foreground active:translate-y-px',
        secondary:
          'bg-secondary text-secondary-foreground hover:bg-secondary/75 active:translate-y-px',
        ghost:
          'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
        link: 'text-primary h-auto rounded-sm px-0 underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-11 px-4 py-2',
        sm: 'h-11 rounded-md px-3 text-xs sm:h-9',
        lg: 'h-12 px-5 text-sm',
        icon: 'size-11',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);
