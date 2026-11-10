/**
 * Semantic color tones shared by status badges, icon boxes and accents.
 * Every tone pairs a soft background with its foreground token so text keeps
 * WCAG AA contrast; colour is never the only signal (icons + labels too).
 */
export type StatusTone =
  | 'neutral'
  | 'primary'
  | 'info'
  | 'success'
  | 'success-strong'
  | 'warning'
  | 'orange'
  | 'destructive'
  | 'ai';

export const toneBadgeClass: Record<StatusTone, string> = {
  neutral: 'border-border bg-muted text-muted-foreground',
  primary: 'border-primary/20 bg-primary/10 text-primary',
  info: 'border-info/20 bg-info-soft text-info-foreground',
  success: 'border-success/20 bg-success-soft text-success-foreground',
  'success-strong': 'border-success bg-success text-white',
  warning: 'border-warning/25 bg-warning-soft text-warning-foreground',
  orange: 'border-orange/25 bg-orange-soft text-orange-foreground',
  destructive: 'border-destructive/20 bg-destructive/10 text-destructive',
  ai: 'border-ai/20 bg-ai-soft text-ai-foreground',
};

/** Square icon container (bg + icon colour + subtle ring). */
export const toneIconBoxClass: Record<StatusTone, string> = {
  neutral: 'bg-muted text-muted-foreground ring-border',
  primary: 'bg-primary/10 text-primary ring-primary/10',
  info: 'bg-info-soft text-info-foreground ring-info/15',
  success: 'bg-success-soft text-success-foreground ring-success/15',
  'success-strong': 'bg-success-soft text-success-foreground ring-success/25',
  warning: 'bg-warning-soft text-warning-foreground ring-warning/20',
  orange: 'bg-orange-soft text-orange-foreground ring-orange/20',
  destructive: 'bg-destructive/10 text-destructive ring-destructive/15',
  ai: 'bg-ai-soft text-ai-foreground ring-ai/15',
};

/** Plain text colour for inline status text (e.g. dates). */
export const toneTextClass: Record<StatusTone, string> = {
  neutral: 'text-muted-foreground',
  primary: 'text-primary',
  info: 'text-info-foreground',
  success: 'text-success-foreground',
  'success-strong': 'text-success-foreground',
  warning: 'text-warning-foreground',
  orange: 'text-orange-foreground',
  destructive: 'text-destructive',
  ai: 'text-ai-foreground',
};
