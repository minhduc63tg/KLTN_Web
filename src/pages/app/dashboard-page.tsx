import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  BellRing,
  Building2,
  CircleCheck,
  FilePlus2,
  FileSignature,
  FileText,
  Moon,
  ShieldCheck,
  Sun,
  Sunrise,
  Sunset,
  UsersRound,
  type LucideIcon,
} from 'lucide-react';
import { Link } from 'react-router-dom';

import { PageHeader } from '@/components/common/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { listContracts } from '@/features/contracts/api/contract-api';
import { contractKeys } from '@/features/contracts/api/contract-keys';
import type { ContractListParams } from '@/features/contracts/types/contract';
import {
  formatDashboardDate,
  getDashboardGreeting,
  getDayPeriod,
  type DayPeriod,
} from '@/features/dashboard/utils/dashboard-greeting';
import { toneIconBoxClass, type StatusTone } from '@/lib/status-tone';
import { cn } from '@/lib/utils';
import { DashboardStatCard } from '@/features/dashboard/components/dashboard-stat-card';
import { RecentContractsCard } from '@/features/dashboard/components/recent-contracts-card';
import { listPartners } from '@/features/partners/api/partner-api';
import { partnerKeys } from '@/features/partners/api/partner-keys';
import type { PartnerListParams } from '@/features/partners/types/partner';
import { getMySigningAssignmentSummary } from '@/features/signers/api/signer-api';
import { signerKeys } from '@/features/signers/api/signer-keys';

const recentContractParams = {
  page: 1,
  limit: 5,
  archive: 'all',
} as const satisfies ContractListParams;

const dashboardPartnerParams = {
  page: 1,
  limit: 1,
} as const satisfies PartnerListParams;

const dayPeriodIcons: Record<
  DayPeriod,
  { icon: LucideIcon; className: string }
> = {
  morning: { icon: Sunrise, className: 'text-warning' },
  noon: { icon: Sun, className: 'text-warning' },
  afternoon: { icon: Sunset, className: 'text-orange' },
  evening: { icon: Moon, className: 'text-ai' },
};

interface QuickAction {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
  tone: StatusTone;
}

const quickActions: QuickAction[] = [
  {
    title: 'Tạo hợp đồng',
    description: 'Bắt đầu một bản nháp mới.',
    href: '/app/contracts/new',
    icon: FilePlus2,
    tone: 'primary',
  },
  {
    title: 'Thêm đối tác',
    description: 'Lưu thông tin bên liên quan.',
    href: '/app/partners/new',
    icon: Building2,
    tone: 'info',
  },
];

const adminQuickAction: QuickAction = {
  title: 'Quản lý người dùng',
  description: 'Xem tài khoản và cập nhật vai trò.',
  href: '/app/admin/users',
  icon: UsersRound,
  tone: 'ai',
};

export function DashboardPage() {
  const { user } = useAuth();
  const contractsQuery = useQuery({
    queryKey: contractKeys.list(recentContractParams),
    queryFn: () => listContracts(recentContractParams),
  });
  const partnersQuery = useQuery({
    queryKey: partnerKeys.list(dashboardPartnerParams),
    queryFn: () => listPartners(dashboardPartnerParams),
  });
  const signingSummaryQuery = useQuery({
    queryKey: signerKeys.mineSummary(),
    queryFn: getMySigningAssignmentSummary,
  });

  const signingSummary = signingSummaryQuery.data;
  const hasPendingSignatures = (signingSummary?.pending ?? 0) > 0;
  const now = new Date();
  const period = dayPeriodIcons[getDayPeriod(now)];
  const PeriodIcon = period.icon;
  const actions =
    user?.role === 'ADMIN' ? [...quickActions, adminQuickAction] : quickActions;

  return (
    <div className="space-y-7 lg:space-y-8">
      <PageHeader
        description="Theo dõi công việc đang diễn ra và bắt đầu nhanh các thao tác thường dùng."
        eyebrow={
          <span className="inline-flex items-center gap-2">
            <PeriodIcon
              aria-hidden="true"
              className={cn('size-4', period.className)}
            />
            <span className="capitalize">{formatDashboardDate(now)}</span>
          </span>
        }
        title={`${getDashboardGreeting(now)}${user?.fullName ? `, ${user.fullName}` : ''}`}
      />

      <section
        aria-labelledby="dashboard-focus-title"
        className="from-primary relative overflow-hidden rounded-2xl bg-gradient-to-br to-blue-700 px-5 py-5 text-white shadow-[0_18px_50px_rgba(37,99,235,0.2)] sm:px-7 sm:py-6"
      >
        <div
          aria-hidden="true"
          className={cn(
            'absolute -top-20 -right-12 size-56 rounded-full blur-2xl',
            hasPendingSignatures ? 'bg-warning/35' : 'bg-white/10',
          )}
        />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <Badge
              className={
                hasPendingSignatures
                  ? 'bg-warning-soft text-warning-foreground border-transparent'
                  : 'border-white/15 bg-white/10 text-white'
              }
            >
              {hasPendingSignatures ? (
                <BellRing aria-hidden="true" />
              ) : (
                <ShieldCheck aria-hidden="true" />
              )}
              {hasPendingSignatures
                ? `${signingSummary?.pending} lượt ký đang chờ`
                : 'Không gian được bảo vệ'}
            </Badge>
            <h2
              className="mt-4 text-2xl font-semibold tracking-[-0.025em] sm:text-3xl"
              id="dashboard-focus-title"
            >
              {hasPendingSignatures
                ? 'Có tài liệu đang chờ bạn xác nhận'
                : 'Bắt đầu từ hợp đồng quan trọng nhất'}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
              {hasPendingSignatures
                ? 'Mở danh sách cần ký để kiểm tra đúng lượt ký được giao cho tài khoản của bạn.'
                : 'Tạo bản nháp, thêm tài liệu và chuẩn bị người ký trong một quy trình rõ ràng.'}
            </p>
          </div>
          <Button
            asChild
            className="w-full border-white/20 bg-white text-blue-700 hover:bg-blue-50 md:w-auto"
            size="lg"
          >
            <Link
              to={hasPendingSignatures ? '/app/signing' : '/app/contracts/new'}
            >
              {hasPendingSignatures
                ? 'Xem tài liệu cần ký'
                : 'Tạo hợp đồng mới'}
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>

      <section aria-labelledby="dashboard-summary-title">
        <h2 className="sr-only" id="dashboard-summary-title">
          Tổng hợp công việc
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <DashboardStatCard
            description="Tổng số hợp đồng thuộc tài khoản hiện tại."
            href="/app/contracts"
            icon={FileText}
            isError={contractsQuery.isError}
            isPending={contractsQuery.isPending}
            label="Hợp đồng do bạn tạo"
            linkLabel="Mở danh sách"
            onRetry={() => void contractsQuery.refetch()}
            value={contractsQuery.data?.total}
          />
          <DashboardStatCard
            description="Các bên liên quan đã lưu trong danh bạ."
            href="/app/partners"
            icon={Building2}
            isError={partnersQuery.isError}
            isPending={partnersQuery.isPending}
            label="Đối tác"
            linkLabel="Xem danh bạ"
            onRetry={() => void partnersQuery.refetch()}
            tone="info"
            value={partnersQuery.data?.total}
          />
          <DashboardStatCard
            description="Lượt ký đang chờ đúng tài khoản của bạn xử lý."
            highlight={hasPendingSignatures}
            href="/app/signing"
            icon={
              signingSummaryQuery.isSuccess && !hasPendingSignatures
                ? CircleCheck
                : FileSignature
            }
            isError={signingSummaryQuery.isError}
            isPending={signingSummaryQuery.isPending}
            label="Đang chờ bạn ký"
            linkLabel="Xem việc cần làm"
            onRetry={() => void signingSummaryQuery.refetch()}
            tone={
              signingSummaryQuery.isSuccess && !hasPendingSignatures
                ? 'success'
                : 'warning'
            }
            value={signingSummary?.pending}
          />
        </div>
      </section>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(19rem,0.7fr)]">
        <div className="min-w-0 space-y-4">
          <RecentContractsCard
            contracts={contractsQuery.data?.data}
            isError={contractsQuery.isError}
            isPending={contractsQuery.isPending}
            onRetry={() => void contractsQuery.refetch()}
          />
        </div>

        <aside
          aria-label="Việc cần làm và thao tác nhanh"
          className="space-y-4"
        >
          <Card>
            <CardHeader>
              <CardTitle>Thao tác nhanh</CardTitle>
              <CardDescription>
                Bắt đầu công việc thường dùng mà không cần tìm trong menu.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {actions.map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    className="hover:bg-accent/55 group flex items-center gap-3 rounded-xl border border-transparent p-3 transition-colors"
                    key={action.href}
                    to={action.href}
                  >
                    <span
                      className={cn(
                        'flex size-10 shrink-0 items-center justify-center rounded-xl ring-1',
                        toneIconBoxClass[action.tone],
                      )}
                    >
                      <Icon aria-hidden="true" className="size-4.5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">
                        {action.title}
                      </span>
                      <span className="text-muted-foreground mt-0.5 block text-xs">
                        {action.description}
                      </span>
                    </span>
                    <ArrowRight
                      aria-hidden="true"
                      className="text-muted-foreground group-hover:text-primary size-4 shrink-0 transition-colors"
                    />
                  </Link>
                );
              })}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
