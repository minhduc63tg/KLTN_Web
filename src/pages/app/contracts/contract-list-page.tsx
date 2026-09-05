import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { FileText, Plus, RotateCcw } from 'lucide-react';
import { useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { PageSkeleton } from '@/components/common/loading-state';
import { PageHeader } from '@/components/common/page-header';
import { Pagination } from '@/components/common/pagination';
import { SearchInput } from '@/components/common/search-input';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { listContracts } from '@/features/contracts/api/contract-api';
import { contractKeys } from '@/features/contracts/api/contract-keys';
import { ContractList } from '@/features/contracts/components/contract-list';
import {
  contractStatuses,
  type ContractListParams,
  type ContractStatus,
} from '@/features/contracts/types/contract';
import { getContractErrorMessage } from '@/features/contracts/utils/contract-error-message';
import { getContractStatusPresentation } from '@/features/contracts/utils/contract-status';
import { listPartners } from '@/features/partners/api/partner-api';
import { partnerKeys } from '@/features/partners/api/partner-keys';

const PAGE_SIZE = 20;
const partnerParams = { page: 1, limit: 100 } as const;

function readPage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

function readStatus(value: string | null): ContractStatus | undefined {
  return contractStatuses.find((status) => status === value);
}

export function ContractListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = readPage(searchParams.get('page'));
  const search = searchParams.get('search')?.trim() ?? '';
  const status = readStatus(searchParams.get('status'));
  const partnerId = searchParams.get('partnerId')?.trim() || undefined;
  const params = useMemo<ContractListParams>(
    () => ({
      page,
      limit: PAGE_SIZE,
      ...(search ? { search } : {}),
      ...(status ? { status } : {}),
      ...(partnerId ? { partnerId } : {}),
    }),
    [page, partnerId, search, status],
  );
  const contractsQuery = useQuery({
    queryKey: contractKeys.list(params),
    queryFn: () => listContracts(params),
    placeholderData: keepPreviousData,
  });
  const partnersQuery = useQuery({
    queryKey: partnerKeys.list(partnerParams),
    queryFn: () => listPartners(partnerParams),
  });

  const updateFilter = useCallback(
    (name: 'search' | 'status' | 'partnerId', value: string) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          next.delete('page');
          if (value) next.set(name, value);
          else next.delete(name);
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const setPage = useCallback(
    (nextPage: number) => {
      setSearchParams((current) => {
        const next = new URLSearchParams(current);
        next.set('page', String(nextPage));
        return next;
      });
    },
    [setSearchParams],
  );

  const hasFilters = Boolean(search || status || partnerId);

  return (
    <div className="space-y-6">
      <PageHeader
        actions={
          <Button asChild className="w-full sm:w-auto">
            <Link to="/app/contracts/new">
              <Plus aria-hidden="true" />
              Tạo hợp đồng
            </Link>
          </Button>
        }
        description="Quản lý các hợp đồng thuộc tài khoản hiện tại và mở không gian làm việc của từng hợp đồng."
        title="Hợp đồng"
      />

      <div className="bg-card grid gap-3 rounded-xl border p-4 md:grid-cols-2 xl:grid-cols-[minmax(16rem,1fr)_14rem_16rem_auto]">
        <SearchInput
          initialValue={search}
          key={search}
          maxLength={500}
          onSearch={(value) => updateFilter('search', value)}
          placeholder="Tìm theo mã hoặc tên hợp đồng…"
        />
        <Select
          aria-label="Lọc theo trạng thái"
          onChange={(event) => updateFilter('status', event.target.value)}
          value={status ?? ''}
        >
          <option value="">Tất cả trạng thái</option>
          {contractStatuses.map((value) => (
            <option key={value} value={value}>
              {getContractStatusPresentation(value).label}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Lọc theo đối tác"
          disabled={partnersQuery.isPending || partnersQuery.isError}
          onChange={(event) => updateFilter('partnerId', event.target.value)}
          value={partnerId ?? ''}
        >
          <option value="">
            {partnersQuery.isError
              ? 'Không tải được đối tác'
              : 'Tất cả đối tác'}
          </option>
          {partnersQuery.data?.data.map((partner) => (
            <option key={partner.id} value={partner.id}>
              {partner.name}
            </option>
          ))}
        </Select>
        <Button
          disabled={!hasFilters}
          onClick={() => setSearchParams({}, { replace: true })}
          type="button"
          variant="outline"
        >
          <RotateCcw aria-hidden="true" />
          Xoá bộ lọc
        </Button>
      </div>

      {contractsQuery.isFetching && !contractsQuery.isPending ? (
        <p className="text-muted-foreground text-xs" role="status">
          Đang cập nhật danh sách…
        </p>
      ) : null}

      {contractsQuery.isPending ? <PageSkeleton /> : null}
      {contractsQuery.isError ? (
        <ErrorState
          message={getContractErrorMessage(
            contractsQuery.error,
            'Không thể tải danh sách hợp đồng.',
          )}
          onRetry={() => void contractsQuery.refetch()}
        />
      ) : null}

      {contractsQuery.data?.data.length === 0 ? (
        <EmptyState
          action={
            hasFilters ? (
              <Button
                onClick={() => setSearchParams({}, { replace: true })}
                type="button"
                variant="outline"
              >
                Xoá bộ lọc
              </Button>
            ) : (
              <Button asChild>
                <Link to="/app/contracts/new">
                  <Plus aria-hidden="true" />
                  Tạo hợp đồng đầu tiên
                </Link>
              </Button>
            )
          }
          description={
            hasFilters
              ? 'Không có hợp đồng nào khớp với điều kiện hiện tại.'
              : 'Tạo hợp đồng bản nháp để bắt đầu quản lý tài liệu và phiên bản.'
          }
          icon={FileText}
          title={hasFilters ? 'Không tìm thấy hợp đồng' : 'Chưa có hợp đồng'}
        />
      ) : null}

      {contractsQuery.data && contractsQuery.data.data.length > 0 ? (
        <>
          <ContractList contracts={contractsQuery.data.data} />
          <Pagination
            itemLabel="hợp đồng"
            onPageChange={setPage}
            page={contractsQuery.data.page}
            total={contractsQuery.data.total}
            totalPages={contractsQuery.data.totalPages}
          />
        </>
      ) : null}
    </div>
  );
}
