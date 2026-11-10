import { useState } from 'react';

import { getUserInitials } from '@/features/users/utils/user-initials';
import { cn } from '@/lib/utils';

interface UserAvatarProps {
  user: { fullName: string; avatarUrl?: string | null };
  /** Kích thước và cỡ chữ, ví dụ "size-9 text-xs". */
  className?: string;
}

/**
 * Avatar thống nhất toàn ứng dụng: ảnh người dùng tải lên, hoặc chữ cái viết
 * tắt mặc định khi chưa có ảnh / ảnh lỗi.
 */
export function UserAvatar({
  user,
  className = 'size-9 text-xs',
}: UserAvatarProps) {
  const avatarUrl = user.avatarUrl ?? null;
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage = avatarUrl !== null && failedUrl !== avatarUrl;

  return (
    <span
      aria-hidden="true"
      className={cn(
        'bg-primary text-primary-foreground relative flex shrink-0 items-center justify-center overflow-hidden rounded-lg font-bold select-none',
        className,
      )}
    >
      {showImage ? (
        <img
          alt=""
          className="size-full object-cover"
          draggable={false}
          onError={() => setFailedUrl(avatarUrl)}
          src={avatarUrl}
        />
      ) : (
        getUserInitials(user.fullName)
      )}
    </span>
  );
}
