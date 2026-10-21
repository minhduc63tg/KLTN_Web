import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';

import { ErrorState } from '@/components/common/error-state';
import { PageSkeleton } from '@/components/common/loading-state';
import { PageHeader } from '@/components/common/page-header';
import { Button } from '@/components/ui/button';
import { createAppendix } from '@/features/appendices/api/appendix-api';
import { appendixKeys } from '@/features/appendices/api/appendix-keys';
import { AppendixForm } from '@/features/appendices/components/appendix-form';
import type { AppendixFormValues } from '@/features/appendices/schemas/appendix-schema';
import { getAppendixErrorMessage } from '@/features/appendices/utils/appendix-error-message';
import { toCreateAppendixPayload } from '@/features/appendices/utils/appendix-mappers';
import { getAppendixChangesDisabledReason } from '@/features/appendices/utils/appendix-permissions';
import { getContract } from '@/features/contracts/api/contract-api';
import { contractKeys } from '@/features/contracts/api/contract-keys';

function CreateAppendix({ contractId }: { contractId: string }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const contractQuery = useQuery({
    queryKey: contractKeys.detail(contractId),
    queryFn: () => getContract(contractId),
  });
  const createMutation = useMutation({
    mutationFn: (values: AppendixFormValues) =>
      createAppendix(contractId, toCreateAppendixPayload(values)),
  });

  if (contractQuery.isPending) return <PageSkeleton variant="form" />;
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
  const changesDisabledReason = getAppendixChangesDisabledReason(
    contract.status,
    contract.archivedAt,
  );
  if (changesDisabledReason) {
    return (
      <div className="space-y-6">
        <PageHeader
          description={changesDisabledReason}
          title="Không thể tạo phụ lục"
        />
        <Button asChild variant="outline">
          <Link to={`/app/contracts/${contract.id}/appendices`}>
            <ArrowLeft aria-hidden="true" />
            Danh sách phụ lục
          </Link>
        </Button>
      </div>
    );
  }

  const handleSubmit = async (values: AppendixFormValues) => {
    const appendix = await createMutation.mutateAsync(values);
    queryClient.setQueryData(appendixKeys.detail(appendix.id), appendix);
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: appendixKeys.contractLists(contract.id),
      }),
      queryClient.invalidateQueries({
        queryKey: contractKeys.detail(contract.id),
      }),
      queryClient.invalidateQueries({ queryKey: contractKeys.lists() }),
    ]);
    toast.success(`Đã tạo phụ lục “${appendix.code}”.`);
    await navigate(`/app/contracts/${contract.id}/appendices/${appendix.id}`, {
      replace: true,
    });
  };

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost">
        <Link to={`/app/contracts/${contract.id}/appendices`}>
          <ArrowLeft aria-hidden="true" />
          Danh sách phụ lục
        </Link>
      </Button>
      <PageHeader
        description={`${contract.code} · ${contract.title}`}
        title="Tạo phụ lục"
      />
      <AppendixForm
        cancelTo={`/app/contracts/${contract.id}/appendices`}
        description="Phụ lục mới bắt đầu ở trạng thái bản nháp để bạn có thể kiểm tra trước khi ký."
        fileRequired
        onSubmit={handleSubmit}
        submitLabel="Tạo phụ lục"
        title="Thông tin phụ lục"
      />
    </div>
  );
}

export function CreateAppendixPage() {
  const { contractId } = useParams();
  return contractId ? (
    <CreateAppendix contractId={contractId} />
  ) : (
    <ErrorState message="Đường dẫn hợp đồng không hợp lệ." />
  );
}
