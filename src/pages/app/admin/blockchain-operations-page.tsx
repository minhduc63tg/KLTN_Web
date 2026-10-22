import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { Network } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { PageSkeleton } from '@/components/common/loading-state';
import { PageHeader } from '@/components/common/page-header';
import { Pagination } from '@/components/common/pagination';
import { SearchInput } from '@/components/common/search-input';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import {
  actOnAnchor,
  anchorOperationsKeys,
  listAnchorOperations,
  type AnchorOperationsParams,
} from '@/features/blockchain/api/anchor-operations-api';
import { AnchorOperationCard } from '@/features/blockchain/components/anchor-operation-card';
import { anchorStatuses } from '@/features/blockchain/types/blockchain';
import { getAnchorStatusPresentation } from '@/features/blockchain/utils/blockchain-status';
import { getBlockchainErrorMessage } from '@/features/blockchain/utils/blockchain-error-message';
import {
  readAnchorOperationsView,
  updateAnchorOperationsFilter,
} from '@/features/blockchain/utils/anchor-operations-filters';
import { readPositivePage, updateListPage } from '@/lib/url-search-params';

export function BlockchainOperationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const rawStatus = searchParams.get('status');
  const status = anchorStatuses.find((value) => value === rawStatus);
  const params: AnchorOperationsParams = {
    page: readPositivePage(searchParams.get('page')),
    limit: 20,
    view: readAnchorOperationsView(searchParams),
    deployment: searchParams.get('deployment') === 'ALL' ? 'ALL' : 'CURRENT',
    ...(status ? { status } : {}),
    ...(searchParams.get('search')?.trim()
      ? { search: searchParams.get('search')!.trim() }
      : {}),
  };
  const query = useQuery({
    queryKey: anchorOperationsKeys.list(params),
    queryFn: () => listAnchorOperations(params),
    placeholderData: keepPreviousData,
    refetchInterval: 15_000,
    refetchIntervalInBackground: false,
  });
  const action = useMutation({
    mutationFn: ({ id, kind }: { id: string; kind: 'check' | 'rebroadcast' }) =>
      actOnAnchor(id, kind),
    onSuccess: (result) => {
      queryClient.setQueryData(
        ['blockchain', 'anchor-batch', result.batch.id],
        result.batch,
      );
      toast.success(
        'Đã cập nhật kiểm tra. Xem trạng thái và cảnh báo mới nhất của bản ghi.',
      );
    },
    onError: (error) => toast.error(getBlockchainErrorMessage(error)),
    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: anchorOperationsKeys.all,
      });
    },
  });
  function setFilter(key: string, value: string) {
    setSearchParams(
      (current) => updateAnchorOperationsFilter(current, key, value),
      {
        replace: true,
      },
    );
  }
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Quản trị"
        title="Vận hành blockchain"
        description="Theo dõi các batch chờ lâu, mất dấu, thay thế hoặc thay đổi bằng chứng block. Không sửa trạng thái xác nhận bằng tay."
      />
      <div className="bg-muted/40 space-y-2 rounded-xl border p-4 text-sm">
        <p>
          Danh sách tự cập nhật mỗi 15 giây khi mở trang. “Kiểm tra lại” không
          gửi giao dịch; “Gửi lại” chỉ dùng nguyên giao dịch đã lưu, không tăng
          phí.
        </p>
        <p className="text-muted-foreground">
          Đã ký xong và đã ghi nhận blockchain là hai mốc riêng. Xử lý sự cố ở
          đây không thay đổi file hoặc chữ ký.
        </p>
        {query.data &&
        (!query.data.workerEnabled || !query.data.blockchainConfigured) ? (
          <p className="text-destructive" role="alert">
            {!query.data.blockchainConfigured
              ? 'Chưa cấu hình đủ blockchain. '
              : ''}
            {!query.data.workerEnabled ? 'Worker tự động đang tắt. ' : ''}Bản
            ghi sẽ không được theo dõi tự động.
          </p>
        ) : null}
      </div>
      <div className="grid gap-3 rounded-xl border p-4 sm:grid-cols-2 xl:grid-cols-4">
        <label className="space-y-1 text-sm">
          Phạm vi trạng thái
          <Select
            value={params.view}
            onChange={(event) => setFilter('view', event.target.value)}
          >
            <option value="ATTENTION">Cần kiểm tra</option>
            <option value="ALL">Tất cả bản ghi</option>
          </Select>
        </label>
        <label className="space-y-1 text-sm">
          Trạng thái
          <Select
            value={status ?? ''}
            onChange={(event) => setFilter('status', event.target.value)}
          >
            <option value="">Tất cả trạng thái</option>
            {anchorStatuses.map((value) => (
              <option key={value} value={value}>
                {getAnchorStatusPresentation(value).label}
              </option>
            ))}
          </Select>
        </label>
        <label className="space-y-1 text-sm">
          Mạng / lần chạy node
          <Select
            value={params.deployment}
            onChange={(event) => setFilter('deployment', event.target.value)}
          >
            <option value="CURRENT">Đang cấu hình</option>
            <option value="ALL">Bao gồm lịch sử cũ/chưa xác định</option>
          </Select>
        </label>
        <div className="self-end">
          <SearchInput
            key={params.search ?? ''}
            initialValue={params.search ?? ''}
            maxLength={200}
            onSearch={(value) => setFilter('search', value)}
            placeholder="Mã tài liệu, tx hash, mã lỗi…"
          />
        </div>
      </div>
      {params.view === 'ATTENTION' ? (
        <p className="text-muted-foreground text-sm" role="status">
          Đang chỉ xem bản ghi cần kiểm tra
          {status
            ? ` trong trạng thái “${getAnchorStatusPresentation(status).label}”`
            : ''}
          . Các bản ghi bình thường sẽ bị ẩn.
        </p>
      ) : null}
      {query.data?.identityAvailable === false ? (
        <p className="text-destructive text-sm" role="alert">
          Chưa đọc được danh tính node blockchain. Lịch sử vẫn có thể xem, nhưng
          các thao tác xử lý đang tạm khóa.
        </p>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-muted-foreground text-sm" aria-live="polite">
          {query.data
            ? `${query.data.total} bản ghi theo bộ lọc`
            : 'Đang tải bản ghi…'}
        </p>
        <Button
          variant="outline"
          disabled={query.isFetching || action.isPending}
          onClick={() => void query.refetch()}
        >
          Làm mới danh sách
        </Button>
        <Button
          variant="ghost"
          onClick={() => setSearchParams(new URLSearchParams())}
        >
          Xóa bộ lọc
        </Button>
      </div>
      {query.isPending ? <PageSkeleton /> : null}
      {query.isError ? (
        <ErrorState
          message={getBlockchainErrorMessage(
            query.error,
            'Không tải được dữ liệu vận hành. Hãy kiểm tra kết nối và quyền quản trị.',
          )}
          onRetry={() => void query.refetch()}
        />
      ) : null}
      {!query.isError && query.data?.data.length === 0 ? (
        <EmptyState
          icon={Network}
          title="Không có bản ghi khớp bộ lọc"
          description={
            status === 'CONFIRMED'
              ? 'Chưa có bản ghi đã xác nhận khớp bộ lọc và mạng/lần chạy node đang chọn. Xác nhận cũ không tự chuyển sang node Hardhat sau reset.'
              : 'Không có bản ghi khớp bộ lọc. Có thể xem thêm lịch sử mạng hoặc lần chạy node cũ.'
          }
          action={
            <Button
              variant="outline"
              onClick={() =>
                setSearchParams((current) => {
                  const next = new URLSearchParams(current);
                  next.set('view', 'ALL');
                  next.set('deployment', 'ALL');
                  next.delete('page');
                  return next;
                })
              }
            >
              Xem toàn bộ lịch sử
            </Button>
          }
        />
      ) : null}
      {!query.isError
        ? query.data?.data.map((operation) => (
            <AnchorOperationCard
              key={operation.batch.id}
              operation={operation}
              busy={action.isPending || query.isPlaceholderData}
              maxRebroadcastAttempts={query.data.maxRebroadcastAttempts}
              onAction={(id, kind) => action.mutate({ id, kind })}
            />
          ))
        : null}
      {query.data ? (
        <Pagination
          page={query.data.page}
          total={query.data.total}
          totalPages={query.data.totalPages}
          itemLabel="bản ghi"
          onPageChange={(page) =>
            setSearchParams((current) => updateListPage(current, page))
          }
        />
      ) : null}
    </div>
  );
}
