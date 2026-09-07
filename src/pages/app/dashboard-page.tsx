import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Building2,
  FilePlus2,
  FileSignature,
  FileText,
  Hash,
  ShieldCheck,
  UserPlus,
  UsersRound,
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
import { DashboardStatCard } from '@/features/dashboard/components/dashboard-stat-card';
import { RecentContractsCard } from '@/features/dashboard/components/recent-contracts-card';
import { getDashboardSigningSummary } from '@/features/dashboard/utils/dashboard-summary';
import { listPartners } from '@/features/partners/api/partner-api';
import { partnerKeys } from '@/features/partners/api/partner-keys';
import type { PartnerListParams } from '@/features/partners/types/partner';
import { listMySigningAssignments } from '@/features/signers/api/signer-api';
import { signerKeys } from '@/features/signers/api/signer-keys';

const recentContractParams = {
  page: 1,
  limit: 5,
} as const satisfies ContractListParams;

const dashboardPartnerParams = {
  page: 1,
  limit: 1,
} as const satisfies PartnerListParams;

const quickActions = [
  {
    title: 'Tạo hợp đồng',
    description: 'Bắt đầu một bản nháp mới.',
    href: '/app/contracts/new',
    icon: FilePlus2,
  },
  {
    title: 'Thêm đối tác',
    description: 'Lưu thông tin bên liên quan.',
    href: '/app/partners/new',
    icon: UserPlus,
  },
  {
    title: 'Tính hash',
    description: 'Kiểm tra SHA-256 của tài liệu.',
    href: '/app/hashing',
    icon: Hash,
  },
] as const;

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
  const assignmentsQuery = useQuery({
    queryKey: signerKeys.mine(),
    queryFn: listMySigningAssignments,
  });

  const signingSummary = assignmentsQuery.data
    ? getDashboardSigningSummary(assignmentsQuery.data)
    : undefined;
  const hasPendingSignatures = (signingSummary?.pending ?? 0) > 0;

  return (
    <div className="space-y-7 lg:space-y-8">
      <PageHeader
        description="Theo dõi công việc đang diễn ra và bắt đầu nhanh các thao tác thường dùng."
        eyebrow="Không gian làm việc"
        title={`Xin chào${user?.fullName ? `, ${user.fullName}` : ''}`}
      />

      <section
        aria-labelledby="dashboard-focus-title"
        className="from-primary relative overflow-hidden rounded-2xl bg-gradient-to-br to-blue-700 px-5 py-6 text-white shadow-[0_18px_50px_rgba(37,99,235,0.2)] sm:px-7 sm:py-8"
      >
        <div
          aria-hidden="true"
          className="absolute -top-20 -right-12 size-56 rounded-full bg-white/10 blur-2xl"
        />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <Badge className="border-white/15 bg-white/10 text-white">
              {hasPendingSignatures ? (
                <FileSignature aria-hidden="true" />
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
            label="Tổng hợp đồng"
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
            href="/app/signing"
            icon={FileSignature}
            isError={assignmentsQuery.isError}
            isPending={assignmentsQuery.isPending}
            label="Đang chờ bạn ký"
            linkLabel="Xem việc cần làm"
            onRetry={() => void assignmentsQuery.refetch()}
            tone="warning"
            value={signingSummary?.pending}
          />
        </div>
      </section>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(19rem,0.7fr)]">
        <RecentContractsCard
          contracts={contractsQuery.data?.data}
          isError={contractsQuery.isError}
          isPending={contractsQuery.isPending}
          onRetry={() => void contractsQuery.refetch()}
        />

        <aside aria-label="Thao tác nhanh">
          <Card>
            <CardHeader>
              <CardTitle>Thao tác nhanh</CardTitle>
              <CardDescription>
                Bắt đầu công việc thường dùng mà không cần tìm trong menu.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    className="hover:bg-accent/55 group flex items-center gap-3 rounded-xl border border-transparent p-3 transition-colors"
                    key={action.href}
                    to={action.href}
                  >
                    <span className="bg-secondary text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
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
              {user?.role === 'ADMIN' ? (
                <Link
                  className="hover:bg-accent/55 group flex items-center gap-3 rounded-xl border border-transparent p-3 transition-colors"
                  to="/app/admin/users"
                >
                  <span className="bg-info-soft text-info-foreground flex size-10 shrink-0 items-center justify-center rounded-xl">
                    <UsersRound aria-hidden="true" className="size-4.5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold">
                      Quản lý người dùng
                    </span>
                    <span className="text-muted-foreground mt-0.5 block text-xs">
                      Xem tài khoản và cập nhật vai trò.
                    </span>
                  </span>
                  <ArrowRight
                    aria-hidden="true"
                    className="text-muted-foreground group-hover:text-primary size-4 shrink-0 transition-colors"
                  />
                </Link>
              ) : null}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
