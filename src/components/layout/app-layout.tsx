import { Menu } from 'lucide-react';
import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';

import { AppBreadcrumbs } from '@/components/layout/app-breadcrumbs';
import { AppNavigation } from '@/components/layout/app-navigation';
import { Brand } from '@/components/layout/brand';
import { UserAvatar } from '@/components/common/user-avatar';
import { UserMenu } from '@/components/layout/user-menu';
import { NotificationBell } from '@/features/notifications/components/notification-bell';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/hooks/use-auth';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

export function AppLayout() {
  const [navigationOpen, setNavigationOpen] = useState(false);
  const { user } = useAuth();

  return (
    <div className="bg-background min-h-screen">
      <a
        className="bg-background text-foreground focus-visible:ring-ring fixed top-3 left-3 z-50 -translate-y-20 rounded-md px-4 py-2 text-sm font-medium shadow-lg transition-transform focus:translate-y-0 focus-visible:ring-2"
        href="#main-content"
      >
        Bỏ qua điều hướng
      </a>
      <aside className="bg-sidebar text-sidebar-foreground border-sidebar-border fixed inset-y-0 left-0 z-30 hidden w-68 flex-col border-r lg:flex">
        <div className="border-sidebar-border flex h-18 items-center border-b px-5">
          <Brand className="[&_span_span:last-child]:text-sidebar-muted" />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto py-5">
          <AppNavigation isAdmin={user?.role === 'ADMIN'} tone="dark" />
        </div>
        <div className="border-sidebar-border border-t p-4">
          <Link
            className="bg-sidebar-accent/60 hover:bg-sidebar-accent flex items-center gap-3 rounded-xl p-3 transition-colors"
            to="/app/profile"
          >
            <UserAvatar
              className="size-9 text-xs"
              user={{
                fullName: user?.fullName ?? '',
                avatarUrl: user?.avatarUrl,
              }}
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user?.fullName}</p>
              <p className="text-sidebar-muted truncate text-xs">
                {user?.role === 'ADMIN' ? 'Quản trị viên' : 'Người dùng'}
              </p>
            </div>
          </Link>
        </div>
      </aside>

      <div className="lg:pl-68">
        <header className="bg-background/88 border-border/75 sticky top-0 z-20 flex h-16 items-center gap-3 border-b px-4 shadow-[0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-xl sm:px-6 lg:h-18 lg:px-8">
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
          <AppBreadcrumbs className="hidden min-w-0 flex-1 lg:flex" />
          <AppBreadcrumbs
            className="min-w-0 flex-1 border-l pl-3 lg:hidden"
            compact
          />
          {user ? (
            <>
              <NotificationBell />
              <UserMenu user={user} />
            </>
          ) : null}
        </header>

        <main
          className="mx-auto w-full max-w-[90rem] p-4 sm:p-6 lg:p-8 xl:p-10"
          id="main-content"
          tabIndex={-1}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
