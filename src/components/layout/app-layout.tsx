import { LayoutDashboard, Menu } from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';

import { Brand } from '@/components/layout/brand';
import { Button } from '@/components/ui/button';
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
    label: 'Nền tảng W1',
    href: '/app',
    icon: LayoutDashboard,
  },
] as const;

interface AppNavigationProps {
  onNavigate?: () => void;
}

function AppNavigation({ onNavigate }: AppNavigationProps) {
  return (
    <nav aria-label="Điều hướng ứng dụng" className="space-y-1 px-3">
      {navigation.map((item) => {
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

  return (
    <div className="bg-muted/35 min-h-screen">
      <aside className="bg-card fixed inset-y-0 left-0 z-30 hidden w-64 border-r lg:block">
        <div className="flex h-16 items-center border-b px-5">
          <Brand />
        </div>
        <div className="py-4">
          <AppNavigation />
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
              <AppNavigation onNavigate={() => setNavigationOpen(false)} />
            </SheetContent>
          </Sheet>

          <div className="lg:hidden">
            <Brand compact />
          </div>
          <div className="ml-auto text-right">
            <p className="text-sm font-medium">Frontend Foundation</p>
            <p className="text-muted-foreground text-xs">Review gate W1</p>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
