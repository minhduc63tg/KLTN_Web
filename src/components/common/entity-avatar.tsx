import { getUserInitials } from '@/features/users/utils/user-initials';
import {
  getEntityAvatarTone,
  type EntityAvatarTone,
} from '@/lib/entity-avatar-tone';
import { cn } from '@/lib/utils';

const paletteClass: Record<EntityAvatarTone, string> = {
  primary: 'bg-primary/10 text-primary',
  info: 'bg-info-soft text-info-foreground',
  success: 'bg-success-soft text-success-foreground',
  warning: 'bg-warning-soft text-warning-foreground',
  ai: 'bg-ai-soft text-ai-foreground',
  orange: 'bg-orange-soft text-orange-foreground',
};

/** Initials avatar for non-user entities such as partners. */
export function EntityAvatar({
  name,
  className = 'size-8 text-[0.6875rem]',
}: {
  name: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-lg font-bold select-none',
        paletteClass[getEntityAvatarTone(name)],
        className,
      )}
    >
      {getUserInitials(name)}
    </span>
  );
}
