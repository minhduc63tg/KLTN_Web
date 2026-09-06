import { ChevronDown, ShieldCheck, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { LogoutButton } from '@/features/auth/components/logout-button';
import type { CurrentUser } from '@/features/auth/types/auth';

function getInitials(fullName: string): string {
  const names = fullName.trim().split(/\s+/).filter(Boolean);
  if (names.length === 0) return 'U';
  const firstName = names.at(0) ?? 'U';
  const lastName = names.at(-1) ?? firstName;
  if (names.length === 1) return firstName.charAt(0).toUpperCase();
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

export function UserMenu({ user }: { user: CurrentUser }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          aria-label="Mở menu tài khoản"
          className="h-11 max-w-64 gap-2 rounded-xl px-2 sm:pr-3"
          variant="ghost"
        >
          <span className="bg-primary text-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-lg text-[0.6875rem] font-bold">
            {getInitials(user.fullName)}
          </span>
          <span className="hidden min-w-0 text-left sm:block">
            <span className="block truncate text-sm font-semibold">
              {user.fullName}
            </span>
            <span className="text-muted-foreground block truncate text-[0.6875rem] font-medium">
              {user.role === 'ADMIN' ? 'Quản trị viên' : 'Người dùng'}
            </span>
          </span>
          <ChevronDown
            aria-hidden="true"
            className="text-muted-foreground hidden size-3.5 sm:block"
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel className="font-normal">
          <span className="block truncate font-semibold">{user.fullName}</span>
          <span className="text-muted-foreground mt-0.5 block truncate text-xs">
            {user.email}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/app/profile">
            <UserRound aria-hidden="true" />
            Hồ sơ và bảo mật
          </Link>
        </DropdownMenuItem>
        {user.role === 'ADMIN' ? (
          <DropdownMenuItem asChild>
            <Link to="/app/admin/users">
              <ShieldCheck aria-hidden="true" />
              Khu vực quản trị
            </Link>
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          asChild
          className="text-destructive focus:text-destructive"
        >
          <LogoutButton className="h-auto w-full justify-start px-2.5 py-2 font-normal" />
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
