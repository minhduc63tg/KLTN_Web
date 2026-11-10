import { ArrowRight, FileText, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ContractStatusBadge } from '@/features/contracts/components/contract-status-badge';
import { getContractStatusPresentation } from '@/features/contracts/utils/contract-status';
import type { Contract } from '@/features/contracts/types/contract';
import { formatDate } from '@/lib/formatters/date';
import { toneIconBoxClass } from '@/lib/status-tone';
import { cn } from '@/lib/utils';

interface RecentContractsCardProps {
  contracts?: Contract[];
  isPending: boolean;
  isError: boolean;
  onRetry: () => void;
}

export function RecentContractsCard({
  contracts,
  isPending,
  isError,
  onRetry,
}: RecentContractsCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div>
          <CardTitle>Hợp đồng gần đây</CardTitle>
          <CardDescription className="mt-1">
            Tối đa 5 hợp đồng được tạo gần nhất trong tài khoản của bạn.
          </CardDescription>
        </div>
        <Button
          asChild
          className="hidden sm:inline-flex"
          size="sm"
          variant="outline"
        >
          <Link to="/app/contracts">
            Xem tất cả
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        {isPending ? <RecentContractsSkeleton /> : null}
        {isError ? (
          <div className="border-destructive/20 bg-destructive/5 flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed px-5 text-center">
            <p className="text-sm font-semibold">Chưa tải được hợp đồng</p>
            <p className="text-muted-foreground mt-1 max-w-sm text-xs leading-5">
              Các phần khác của dashboard vẫn có thể tiếp tục hoạt động.
            </p>
            <Button
              className="mt-4"
              onClick={onRetry}
              size="sm"
              variant="outline"
            >
              <RefreshCw aria-hidden="true" />
              Thử lại
            </Button>
          </div>
        ) : null}
        {!isPending && !isError && contracts?.length === 0 ? (
          <div className="bg-surface-subtle/60 flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed px-5 text-center">
            <div className="bg-primary/10 text-primary flex size-10 items-center justify-center rounded-xl">
              <FileText aria-hidden="true" className="size-5" />
            </div>
            <p className="mt-3 text-sm font-semibold">Chưa có hợp đồng</p>
            <p className="text-muted-foreground mt-1 text-xs leading-5">
              Tạo bản nháp đầu tiên để bắt đầu quy trình tài liệu.
            </p>
            <Button asChild className="mt-4" size="sm">
              <Link to="/app/contracts/new">Tạo hợp đồng</Link>
            </Button>
          </div>
        ) : null}
        {!isPending && !isError && contracts && contracts.length > 0 ? (
          <div className="divide-border/70 divide-y">
            {contracts.map((contract) => {
              const status = getContractStatusPresentation(contract.status);
              const StatusIcon = status.icon;
              return (
                <Link
                  className="hover:bg-accent/45 -mx-2 flex items-center gap-3 rounded-xl px-2 py-3 transition-colors sm:gap-4"
                  key={contract.id}
                  to={`/app/contracts/${contract.id}`}
                >
                  <div
                    className={cn(
                      'flex size-10 shrink-0 items-center justify-center rounded-xl ring-1',
                      toneIconBoxClass[status.tone],
                    )}
                  >
                    <StatusIcon aria-hidden="true" className="size-4.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-primary font-mono text-[0.6875rem] font-bold tracking-wide">
                        {contract.code}
                      </span>
                      <ContractStatusBadge status={contract.status} />
                      {contract.archivedAt ? (
                        <Badge variant="secondary">Đã lưu trữ</Badge>
                      ) : null}
                    </div>
                    <p className="mt-1 truncate text-sm font-semibold">
                      {contract.title}
                    </p>
                    <p className="text-muted-foreground mt-0.5 truncate text-xs">
                      {contract.partner?.name ?? 'Chưa chọn đối tác'} · Cập nhật{' '}
                      {formatDate(contract.updatedAt)}
                    </p>
                  </div>
                  <ArrowRight
                    aria-hidden="true"
                    className="text-muted-foreground size-4 shrink-0"
                  />
                </Link>
              );
            })}
          </div>
        ) : null}
        <Button
          asChild
          className="mt-4 w-full sm:hidden"
          size="sm"
          variant="outline"
        >
          <Link to="/app/contracts">Xem tất cả hợp đồng</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

function RecentContractsSkeleton() {
  return (
    <div className="space-y-1" role="status">
      <span className="sr-only">Đang tải hợp đồng gần đây</span>
      {Array.from({ length: 4 }).map((_, index) => (
        <div className="flex items-center gap-4 py-3" key={index}>
          <Skeleton className="size-10 shrink-0" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-4 w-full max-w-72" />
          </div>
          <Skeleton className="h-6 w-20" />
        </div>
      ))}
    </div>
  );
}
