import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { UsersRound } from 'lucide-react';
import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { FilterToolbar } from '@/components/common/filter-toolbar';
import { PageSkeleton } from '@/components/common/loading-state';
import { PageHeader } from '@/components/common/page-header';
import { Pagination } from '@/components/common/pagination';
import { SearchInput } from '@/components/common/search-input';
import { Button } from '@/components/ui/button';
import { listAdminUsers } from '@/features/admin-users/api/admin-user-api';
import { adminUserKeys } from '@/features/admin-users/api/admin-user-keys';
import { AdminUserList } from '@/features/admin-users/components/admin-user-list';
import type { AdminUserListParams } from '@/features/admin-users/types/admin-user';
import { getAdminUserErrorMessage } from '@/features/admin-users/utils/admin-user-error-message';
import {
  readPositivePage,
  updateListFilter,
  updateListPage,
} from '@/lib/url-search-params';

const PAGE_SIZE = 20;

export function AdminUserListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = readPositivePage(searchParams.get('page'));
  const search = searchParams.get('search')?.trim() ?? '';
  const params = useMemo<AdminUserListParams>(
    () => ({
      page,
      limit: PAGE_SIZE,
      ...(search ? { search } : {}),
    }),
    [page, search],
  );
  const usersQuery = useQuery({
    queryKey: adminUserKeys.list(params),
    queryFn: () => listAdminUsers(params),
    placeholderData: keepPreviousData,
  });

  const setPage = useCallback(
    (nextPage: number) => {
      setSearchParams((current) => updateListPage(current, nextPage));
    },
    [setSearchParams],
  );

  const setSearch = useCallback(
    (nextSearch: string) => {
      setSearchParams(
        (current) => updateListFilter(current, 'search', nextSearch),
        { replace: true },
      );
    },
    [setSearchParams],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        description="Quản lý vai trò tài khoản. Quyền ký tài liệu được quản lý riêng theo từng hợp đồng hoặc phụ lục."
        eyebrow="Quản trị"
        title="Quản lý người dùng"
      />

      <FilterToolbar
        activeFilters={
          search
            ? [
                {
                  key: 'search',
                  label: `Từ khoá: ${search}`,
                  onRemove: () => setSearch(''),
                },
              ]
            : []
        }
        ariaLabel="Tìm kiếm người dùng"
        controlsClassName="sm:max-w-md"
        isFetching={usersQuery.isFetching && !usersQuery.isPending}
        resultLabel={
          usersQuery.data ? `${usersQuery.data.total} người dùng` : undefined
        }
      >
        <SearchInput
          initialValue={search}
          key={search}
          maxLength={255}
          onSearch={setSearch}
          placeholder="Tìm theo họ tên hoặc email…"
        />
      </FilterToolbar>

      {usersQuery.isPending ? <PageSkeleton /> : null}

      {usersQuery.isError ? (
        <ErrorState
          message={getAdminUserErrorMessage(
            usersQuery.error,
            'Không thể tải danh sách người dùng.',
          )}
          onRetry={() => void usersQuery.refetch()}
        />
      ) : null}

      {usersQuery.data?.data.length === 0 ? (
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
            ) : undefined
          }
          description={
            search
              ? 'Không có người dùng nào khớp với từ khoá hiện tại.'
              : 'Hệ thống chưa có tài khoản người dùng.'
          }
          icon={UsersRound}
          title={search ? 'Không tìm thấy người dùng' : 'Chưa có người dùng'}
        />
      ) : null}

      {usersQuery.data && usersQuery.data.data.length > 0 ? (
        <>
          <AdminUserList users={usersQuery.data.data} />
          <Pagination
            itemLabel="người dùng"
            onPageChange={setPage}
            page={usersQuery.data.page}
            total={usersQuery.data.total}
            totalPages={usersQuery.data.totalPages}
          />
        </>
      ) : null}
    </div>
  );
}
