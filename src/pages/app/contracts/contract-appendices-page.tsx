import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ArrowLeft, Files, Plus } from 'lucide-react';
import { useCallback, useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';

import { EmptyState } from '@/components/common/empty-state';
import { ArchiveScopeFilter } from '@/features/document-lifecycle/components/archive-scope-filter';
import { readArchiveScope } from '@/features/document-lifecycle/lifecycle-ux';
import { ErrorState } from '@/components/common/error-state';
import {
  FilterToolbar,
  type ActiveFilter,
} from '@/components/common/filter-toolbar';
import { PageSkeleton } from '@/components/common/loading-state';
import { PageHeader } from '@/components/common/page-header';
import { Pagination } from '@/components/common/pagination';
import { SearchInput } from '@/components/common/search-input';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { listAppendices } from '@/features/appendices/api/appendix-api';
import { appendixKeys } from '@/features/appendices/api/appendix-keys';
import { AppendixList } from '@/features/appendices/components/appendix-list';
import {
  appendixStatuses,
  type AppendixListParams,
  type AppendixStatus,
} from '@/features/appendices/types/appendix';
import { getAppendixErrorMessage } from '@/features/appendices/utils/appendix-error-message';
import {
  canManageAppendicesForContract,
  getAppendixChangesDisabledReason,
} from '@/features/appendices/utils/appendix-permissions';
import { getAppendixStatusPresentation } from '@/features/appendices/utils/appendix-status';
import { getContract } from '@/features/contracts/api/contract-api';
import { contractKeys } from '@/features/contracts/api/contract-keys';
import { ContractStatusBadge } from '@/features/contracts/components/contract-status-badge';
import { ContractWorkspaceNav } from '@/features/contracts/components/contract-workspace-nav';
import {
  readPositivePage,
  updateListFilter,
  updateListPage,
} from '@/lib/url-search-params';

const PAGE_SIZE = 20;

function readStatus(value: string | null): AppendixStatus | undefined {
  return appendixStatuses.find((status) => status === value);
}

function ContractAppendices({ contractId }: { contractId: string }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = readPositivePage(searchParams.get('page'));
  const search = searchParams.get('search')?.trim() ?? '';
  const status = readStatus(searchParams.get('status'));
  const archive = readArchiveScope(searchParams.get('archive'));
  const params = useMemo<AppendixListParams>(
    () => ({
      page,
      limit: PAGE_SIZE,
      archive,
      ...(search ? { search } : {}),
      ...(status ? { status } : {}),
    }),
    [page, search, status, archive],
  );
  const contractQuery = useQuery({
    queryKey: contractKeys.detail(contractId),
    queryFn: () => getContract(contractId),
    refetchInterval: 30_000,
  });
  const appendicesQuery = useQuery({
    queryKey: appendixKeys.list(contractId, params),
    queryFn: () => listAppendices(contractId, params),
    placeholderData: keepPreviousData,
  });

  const updateFilter = useCallback(
    (name: 'search' | 'status', value: string) => {
      setSearchParams((current) => updateListFilter(current, name, value), {
        replace: true,
      });
    },
    [setSearchParams],
  );
  const setPage = useCallback(
    (nextPage: number) => {
      setSearchParams((current) => updateListPage(current, nextPage));
    },
    [setSearchParams],
  );

  if (contractQuery.isPending) return <PageSkeleton />;
  if (contractQuery.isError) {
    return (
      <ErrorState
        message={getAppendixErrorMessage(
          contractQuery.error,
          'Không thể tải thông tin hợp đồng.',
        )}
        onRetry={() => void contractQuery.refetch()}
      />
    );
  }

  const contract = contractQuery.data;
  const canManageAppendices =
    !contract.archivedAt && canManageAppendicesForContract(contract.status);
  const changesDisabledReason = getAppendixChangesDisabledReason(
    contract.status,
    contract.archivedAt,
  );
  const hasFilters = Boolean(search || status || archive !== 'working');
  const activeFilters: ActiveFilter[] = [];
  if (search) {
    activeFilters.push({
      key: 'search',
      label: `Từ khoá: ${search}`,
      onRemove: () => updateFilter('search', ''),
    });
  }
  if (status) {
    activeFilters.push({
      key: 'status',
      label: `Trạng thái: ${getAppendixStatusPresentation(status).label}`,
      onRemove: () => updateFilter('status', ''),
    });
  }

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost">
        <Link to="/app/contracts">
          <ArrowLeft aria-hidden="true" />
          Danh sách hợp đồng
        </Link>
      </Button>
      <PageHeader
        actions={
          canManageAppendices ? (
            <Button asChild>
              <Link to={`/app/contracts/${contract.id}/appendices/new`}>
                <Plus aria-hidden="true" />
                Tạo phụ lục
              </Link>
            </Button>
          ) : undefined
        }
        description={`${contract.code} · ${contract.title}`}
        title="Phụ lục hợp đồng"
      />
      <div className="flex flex-wrap items-center gap-3">
        <ContractStatusBadge status={contract.status} />
        {changesDisabledReason ? (
          <p className="text-muted-foreground text-sm">
            {changesDisabledReason}
          </p>
        ) : null}
      </div>
      <ContractWorkspaceNav contractId={contract.id} />

      <FilterToolbar
        activeFilters={activeFilters}
        ariaLabel="Bộ lọc phụ lục"
        controlsClassName="md:grid-cols-[minmax(16rem,1fr)_14rem]"
        isFetching={appendicesQuery.isFetching && !appendicesQuery.isPending}
        onClearAll={() => setSearchParams({}, { replace: true })}
        resultLabel={
          appendicesQuery.data
            ? `${appendicesQuery.data.total} phụ lục`
            : undefined
        }
      >
        <SearchInput
          initialValue={search}
          key={search}
          maxLength={500}
          onSearch={(value) => updateFilter('search', value)}
          placeholder="Tìm theo mã hoặc tên phụ lục…"
        />
        <Select
          aria-label="Lọc theo trạng thái phụ lục"
          onChange={(event) => updateFilter('status', event.target.value)}
          value={status ?? ''}
        >
          <option value="">Tất cả trạng thái</option>
          {appendixStatuses.map((value) => (
            <option key={value} value={value}>
              {getAppendixStatusPresentation(value).label}
            </option>
          ))}
        </Select>
        <ArchiveScopeFilter />
      </FilterToolbar>
      {appendicesQuery.isPending ? <PageSkeleton /> : null}
      {appendicesQuery.isError ? (
        <ErrorState
          message={getAppendixErrorMessage(
            appendicesQuery.error,
            'Không thể tải danh sách phụ lục.',
          )}
          onRetry={() => void appendicesQuery.refetch()}
        />
      ) : null}
      {appendicesQuery.data?.data.length === 0 ? (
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
            ) : canManageAppendices ? (
              <Button asChild>
                <Link to={`/app/contracts/${contract.id}/appendices/new`}>
                  <Plus aria-hidden="true" />
                  Tạo phụ lục đầu tiên
                </Link>
              </Button>
            ) : undefined
          }
          description={
            hasFilters
              ? 'Không có phụ lục nào khớp với điều kiện hiện tại.'
              : 'Tạo phụ lục để quản lý tài liệu bổ sung và quy trình ký riêng.'
          }
          icon={Files}
          title={hasFilters ? 'Không tìm thấy phụ lục' : 'Chưa có phụ lục'}
        />
      ) : null}
      {appendicesQuery.data && appendicesQuery.data.data.length > 0 ? (
        <>
          <AppendixList
            appendices={appendicesQuery.data.data}
            contractId={contract.id}
            contractAllowsAppendixChanges={canManageAppendices}
          />
          <Pagination
            itemLabel="phụ lục"
            onPageChange={setPage}
            page={appendicesQuery.data.page}
            total={appendicesQuery.data.total}
            totalPages={appendicesQuery.data.totalPages}
          />
        </>
      ) : null}
    </div>
  );
}

export function ContractAppendicesPage() {
  const { contractId } = useParams();
  return contractId ? (
    <ContractAppendices contractId={contractId} />
  ) : (
    <ErrorState message="Đường dẫn hợp đồng không hợp lệ." />
  );
}
