import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Building2, Plus } from 'lucide-react';
import { useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { PageSkeleton } from '@/components/common/loading-state';
import { PageHeader } from '@/components/common/page-header';
import { Pagination } from '@/components/common/pagination';
import { SearchInput } from '@/components/common/search-input';
import { Button } from '@/components/ui/button';
import { listPartners } from '@/features/partners/api/partner-api';
import { partnerKeys } from '@/features/partners/api/partner-keys';
import { PartnerList } from '@/features/partners/components/partner-list';
import type { PartnerListParams } from '@/features/partners/types/partner';
import { getPartnerErrorMessage } from '@/features/partners/utils/partner-error-message';

const PAGE_SIZE = 20;

function readPage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

export function PartnerListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = readPage(searchParams.get('page'));
  const search = searchParams.get('search')?.trim() ?? '';
  const params = useMemo<PartnerListParams>(
    () => ({
      page,
      limit: PAGE_SIZE,
      ...(search ? { search } : {}),
    }),
    [page, search],
  );
  const partnersQuery = useQuery({
    queryKey: partnerKeys.list(params),
    queryFn: () => listPartners(params),
    placeholderData: keepPreviousData,
  });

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

  const setSearch = useCallback(
    (nextSearch: string) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          next.delete('page');

          if (nextSearch) {
            next.set('search', nextSearch);
          } else {
            next.delete('search');
          }

          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        actions={
          <Button asChild className="w-full sm:w-auto">
            <Link to="/app/partners/new">
              <Plus aria-hidden="true" />
              Thêm đối tác
            </Link>
          </Button>
        }
        description="Danh sách chỉ bao gồm đối tác thuộc tài khoản hiện tại."
        title="Đối tác"
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          initialValue={search}
          key={search}
          maxLength={255}
          onSearch={setSearch}
          placeholder="Tìm theo tên hoặc email…"
        />
        {partnersQuery.isFetching && !partnersQuery.isPending ? (
          <p className="text-muted-foreground text-xs" role="status">
            Đang cập nhật…
          </p>
        ) : null}
      </div>

      {partnersQuery.isPending ? <PageSkeleton /> : null}

      {partnersQuery.isError ? (
        <ErrorState
          message={getPartnerErrorMessage(
            partnersQuery.error,
            'Không thể tải danh sách đối tác.',
          )}
          onRetry={() => void partnersQuery.refetch()}
        />
      ) : null}

      {partnersQuery.data?.data.length === 0 ? (
        <EmptyState
          action={
            search ? (
              <Button
                onClick={() => setSearch('')}
                type="button"
                variant="outline"
              >
                Xoá tìm kiếm
              </Button>
            ) : (
              <Button asChild>
                <Link to="/app/partners/new">
                  <Plus aria-hidden="true" />
                  Tạo đối tác đầu tiên
                </Link>
              </Button>
            )
          }
          description={
            search
              ? 'Không có đối tác nào khớp với từ khoá hiện tại.'
              : 'Thêm đối tác để sử dụng khi tạo hợp đồng ở phase tiếp theo.'
          }
          icon={Building2}
          title={search ? 'Không tìm thấy đối tác' : 'Chưa có đối tác'}
        />
      ) : null}

      {partnersQuery.data && partnersQuery.data.data.length > 0 ? (
        <>
          <PartnerList partners={partnersQuery.data.data} />
          <Pagination
            itemLabel="đối tác"
            onPageChange={setPage}
            page={partnersQuery.data.page}
            total={partnersQuery.data.total}
            totalPages={partnersQuery.data.totalPages}
          />
        </>
      ) : null}
    </div>
  );
}
