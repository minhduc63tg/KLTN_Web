import {
  Building2,
  Bell,
  FileSignature,
  FileText,
  LayoutDashboard,
  UsersRound,
  Network,
  type LucideIcon,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';

import { toneBadgeClass, type StatusTone } from '@/lib/status-tone';
import { cn } from '@/lib/utils';

export interface NavigationCount {
  value: number;
  tone: StatusTone;
  /** Accessible description, e.g. "3 lượt ký đang chờ". */
  label: string;
}

interface NavigationItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

interface NavigationGroup {
  label: string;
  items: readonly NavigationItem[];
}

const workspaceNavigation = [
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
  { label: 'Thông báo', href: '/app/notifications', icon: Bell },
  {
    label: 'Đối tác',
    href: '/app/partners',
    icon: Building2,
  },
] as const;

const adminNavigation = [
  {
    label: 'Vận hành blockchain',
    href: '/app/admin/blockchain',
    icon: Network,
  },
  {
    label: 'Người dùng',
    href: '/app/admin/users',
    icon: UsersRound,
  },
] as const;

interface AppNavigationProps {
  /** Optional per-route badges keyed by `href`; zero counts are hidden. */
  counts?: Partial<Record<string, NavigationCount>>;
  onNavigate?: () => void;
  isAdmin: boolean;
  tone?: 'light' | 'dark';
}

export function AppNavigation({
  counts,
  isAdmin,
  onNavigate,
  tone = 'light',
}: AppNavigationProps) {
  const groups: NavigationGroup[] = [
    { label: 'Công việc', items: workspaceNavigation },
  ];

  if (isAdmin) {
    groups.push({ label: 'Quản trị', items: adminNavigation });
  }

  const isDark = tone === 'dark';

  return (
    <nav aria-label="Điều hướng ứng dụng" className="space-y-6 px-3">
      {groups.map((group) => (
        <div aria-label={group.label} key={group.label} role="group">
          <p
            aria-hidden="true"
            className={cn(
              'mb-2 px-3 text-[0.65rem] font-semibold tracking-[0.16em] uppercase',
              isDark ? 'text-sidebar-muted' : 'text-muted-foreground',
            )}
          >
            {group.label}
          </p>
          <div className="space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon;
              const count = counts?.[item.href];

              return (
                <NavLink
                  className={({ isActive }) =>
                    cn(
                      'relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                      isDark
                        ? 'text-sidebar-muted hover:bg-sidebar-accent hover:text-sidebar-foreground'
                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                      isActive &&
                        (isDark
                          ? 'bg-sidebar-accent text-sidebar-foreground shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)] before:absolute before:top-1/2 before:left-0 before:h-5 before:w-0.5 before:-translate-y-1/2 before:rounded-full before:bg-blue-400'
                          : 'bg-primary/10 text-primary before:bg-primary before:absolute before:top-1/2 before:left-0 before:h-5 before:w-0.5 before:-translate-y-1/2 before:rounded-full'),
                    )
                  }
                  end={item.href === '/app/dashboard'}
                  key={item.href}
                  onClick={onNavigate}
                  to={item.href}
                >
                  <Icon aria-hidden="true" className="size-[1.125rem]" />
                  <span className="flex-1">{item.label}</span>
                  {count && count.value > 0 ? (
                    <span
                      className={cn(
                        'min-w-5 rounded-full border px-1.5 py-0.5 text-center text-[0.6875rem] leading-none font-semibold tabular-nums',
                        // Soft primary (dark blue on a 10% tint) vanishes on the
                        // navy sidebar, so the dark tone uses a solid badge.
                        isDark && count.tone === 'primary'
                          ? 'border-blue-400 bg-blue-500 text-white'
                          : toneBadgeClass[count.tone],
                      )}
                      title={count.label}
                    >
                      <span aria-hidden="true">
                        {count.value > 99 ? '99+' : count.value}
                      </span>
                      <span className="sr-only">{count.label}</span>
                    </span>
                  ) : null}
                </NavLink>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}
