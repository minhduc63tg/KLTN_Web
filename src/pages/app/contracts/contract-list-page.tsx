import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Building2, FileText, ListFilter, Plus } from 'lucide-react';
import { useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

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
import { IconSelect } from '@/components/common/icon-select';
import { listContracts } from '@/features/contracts/api/contract-api';
import { contractKeys } from '@/features/contracts/api/contract-keys';
import { ContractList } from '@/features/contracts/components/contract-list';
import {
  contractWorkflowStatuses,
  type ContractListParams,
  type ContractStatus,
} from '@/features/contracts/types/contract';
import { getContractErrorMessage } from '@/features/contracts/utils/contract-error-message';
import { getContractStatusPresentation } from '@/features/contracts/utils/contract-status';
import { listPartners } from '@/features/partners/api/partner-api';
import { partnerKeys } from '@/features/partners/api/partner-keys';
import { toneTextClass } from '@/lib/status-tone';
import {
  readPositivePage,
  updateListFilter,
  updateListPage,
} from '@/lib/url-search-params';

const PAGE_SIZE = 20;
const partnerParams = { page: 1, limit: 100 } as const;

function readStatus(value: string | null): ContractStatus | undefined {
  return contractWorkflowStatuses.find((status) => status === value);
}

export function ContractListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = readPositivePage(searchParams.get('page'));
  const search = searchParams.get('search')?.trim() ?? '';
  const status = readStatus(searchParams.get('status'));
  const archive = readArchiveScope(searchParams.get('archive'));
  const partnerId = searchParams.get('partnerId')?.trim() || undefined;
  const params = useMemo<ContractListParams>(
    () => ({
      page,
      limit: PAGE_SIZE,
      archive,
      ...(search ? { search } : {}),
      ...(status ? { status } : {}),
      ...(partnerId ? { partnerId } : {}),
    }),
    [page, partnerId, search, status, archive],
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

  const hasFilters = Boolean(
    search || status || partnerId || archive !== 'working',
  );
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
      label: `Trạng thái: ${getContractStatusPresentation(status).label}`,
      onRemove: () => updateFilter('status', ''),
    });
  }
  if (partnerId) {
    const partnerName = partnersQuery.data?.data.find(
      (partner) => partner.id === partnerId,
    )?.name;
    activeFilters.push({
      key: 'partnerId',
      label: `Đối tác: ${partnerName ?? 'Đã chọn'}`,
      onRemove: () => updateFilter('partnerId', ''),
    });
  }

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
        description="Tìm kiếm, theo dõi trạng thái và mở không gian làm việc của từng hợp đồng."
        eyebrow="Tài liệu"
        title="Hợp đồng"
      />

      <FilterToolbar
        activeFilters={activeFilters}
        ariaLabel="Bộ lọc hợp đồng"
        controlsClassName="md:grid-cols-2 xl:grid-cols-[minmax(16rem,1fr)_12.5rem_14rem_13.5rem]"
        isFetching={contractsQuery.isFetching && !contractsQuery.isPending}
        onClearAll={() => setSearchParams({}, { replace: true })}
        resultIcon={FileText}
        resultLabel={
          contractsQuery.data
            ? `${contractsQuery.data.total} hợp đồng`
            : undefined
        }
      >
        <SearchInput
          initialValue={search}
          key={search}
          maxLength={500}
          className="sm:max-w-none"
          onSearch={(value) => updateFilter('search', value)}
          placeholder="Tìm theo mã hoặc tên hợp đồng…"
        />
        <IconSelect
          active={Boolean(status)}
          aria-label="Lọc theo trạng thái"
          icon={
            status ? getContractStatusPresentation(status).icon : ListFilter
          }
          iconClassName={
            status
              ? toneTextClass[getContractStatusPresentation(status).tone]
              : 'text-warning'
          }
          onChange={(event) => updateFilter('status', event.target.value)}
          value={status ?? ''}
        >
          <option value="">Tất cả trạng thái</option>
          {contractWorkflowStatuses.map((value) => (
            <option key={value} value={value}>
              {getContractStatusPresentation(value).label}
            </option>
          ))}
        </IconSelect>
        <IconSelect
          active={Boolean(partnerId)}
          aria-label="Lọc theo đối tác"
          icon={Building2}
          iconClassName="text-info"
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
        </IconSelect>
        <ArchiveScopeFilter />
      </FilterToolbar>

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
