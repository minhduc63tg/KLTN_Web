import {
  Building2,
  FileSignature,
  FileText,
  Hash,
  LayoutDashboard,
  Menu,
  UserRound,
  UsersRound,
} from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';

import { Brand } from '@/components/layout/brand';
import { Button } from '@/components/ui/button';
import { LogoutButton } from '@/features/auth/components/logout-button';
import { useAuth } from '@/features/auth/hooks/use-auth';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

const navigation = [
  {
    label: 'Tổng quan',
    href: '/app/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Hợp đồng',
    href: '/app/contracts',
    icon: FileText,
  },
  {
    label: 'Cần ký',
    href: '/app/signing',
    icon: FileSignature,
  },
  {
    label: 'Tính hash',
    href: '/app/hashing',
    icon: Hash,
  },
  {
    label: 'Đối tác',
    href: '/app/partners',
    icon: Building2,
  },
  {
    label: 'Hồ sơ',
    href: '/app/profile',
    icon: UserRound,
  },
] as const;

const adminNavigation = [
  {
    label: 'Người dùng',
    href: '/app/admin/users',
    icon: UsersRound,
  },
] as const;

interface AppNavigationProps {
  onNavigate?: () => void;
  isAdmin: boolean;
}

function AppNavigation({ isAdmin, onNavigate }: AppNavigationProps) {
  const items = isAdmin ? [...navigation, ...adminNavigation] : navigation;

  return (
    <nav aria-label="Điều hướng ứng dụng" className="space-y-1 px-3">
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <NavLink
            className={({ isActive }) =>
              cn(
                'text-muted-foreground hover:bg-accent hover:text-accent-foreground flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive && 'bg-accent text-accent-foreground',
              )
            }
            end
            key={item.href}
            onClick={onNavigate}
            to={item.href}
          >
            <Icon aria-hidden="true" className="size-4" />
            {item.label}
          </NavLink>
        );
      })}
    </nav>
  );
}

export function AppLayout() {
  const [navigationOpen, setNavigationOpen] = useState(false);
  const { user } = useAuth();

  return (
    <div className="bg-muted/35 min-h-screen">
      <a
        className="bg-background text-foreground focus-visible:ring-ring fixed top-3 left-3 z-50 -translate-y-20 rounded-md px-4 py-2 text-sm font-medium shadow-lg transition-transform focus:translate-y-0 focus-visible:ring-2"
        href="#main-content"
      >
        Bỏ qua điều hướng
      </a>
      <aside className="bg-card fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r lg:flex">
        <div className="flex h-16 items-center border-b px-5">
          <Brand />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto py-4">
          <AppNavigation isAdmin={user?.role === 'ADMIN'} />
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="bg-background/95 sticky top-0 z-20 flex h-16 items-center gap-3 border-b px-4 backdrop-blur sm:px-6 lg:px-8">
          <Sheet onOpenChange={setNavigationOpen} open={navigationOpen}>
            <SheetTrigger asChild>
              <Button
                aria-label="Mở điều hướng"
                className="lg:hidden"
                size="icon"
                type="button"
                variant="outline"
              >
                <Menu aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader className="border-b pr-12">
                <SheetTitle>
                  <Brand />
                </SheetTitle>
                <SheetDescription className="sr-only">
                  Điều hướng chính của ứng dụng
                </SheetDescription>
              </SheetHeader>
              <AppNavigation
                isAdmin={user?.role === 'ADMIN'}
                onNavigate={() => setNavigationOpen(false)}
              />
            </SheetContent>
          </Sheet>

          <div className="lg:hidden">
            <Brand compact />
          </div>
          <div className="ml-auto min-w-0 text-right">
            <p className="truncate text-sm font-medium">{user?.fullName}</p>
            <p className="text-muted-foreground truncate text-xs">
              {user?.email}
            </p>
          </div>
          <LogoutButton compact />
        </header>

        <main
          className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8"
          id="main-content"
          tabIndex={-1}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
