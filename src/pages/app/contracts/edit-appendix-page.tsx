import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';

import { ErrorState } from '@/components/common/error-state';
import { PageSkeleton } from '@/components/common/loading-state';
import { PageHeader } from '@/components/common/page-header';
import { Button } from '@/components/ui/button';
import {
  getAppendix,
  updateAppendix,
} from '@/features/appendices/api/appendix-api';
import { appendixKeys } from '@/features/appendices/api/appendix-keys';
import { AppendixForm } from '@/features/appendices/components/appendix-form';
import type { AppendixFormValues } from '@/features/appendices/schemas/appendix-schema';
import { getAppendixErrorMessage } from '@/features/appendices/utils/appendix-error-message';
import { toUpdateAppendixPayload } from '@/features/appendices/utils/appendix-mappers';
import { getAppendixChangesDisabledReason } from '@/features/appendices/utils/appendix-permissions';
import { getContract } from '@/features/contracts/api/contract-api';
import { contractKeys } from '@/features/contracts/api/contract-keys';
import { toDateInputValue } from '@/lib/formatters/date';

interface EditAppendixProps {
  contractId: string;
  appendixId: string;
}

function EditAppendix({ contractId, appendixId }: EditAppendixProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const contractQuery = useQuery({
    queryKey: contractKeys.detail(contractId),
    queryFn: () => getContract(contractId),
  });
  const appendixQuery = useQuery({
    queryKey: appendixKeys.detail(appendixId),
    queryFn: () => getAppendix(appendixId),
  });
  const updateMutation = useMutation({
    mutationFn: async (values: AppendixFormValues) => {
      if (!appendixQuery.data) throw new Error('Appendix data is unavailable.');
      const payload = toUpdateAppendixPayload(values, appendixQuery.data);
      return payload ? await updateAppendix(appendixId, payload) : null;
    },
  });

  if (contractQuery.isPending || appendixQuery.isPending)
    return <PageSkeleton variant="form" />;
  if (contractQuery.isError || appendixQuery.isError) {
    return (
      <ErrorState
        message={getAppendixErrorMessage(
          contractQuery.error ?? appendixQuery.error,
          'Không thể tải thông tin phụ lục.',
        )}
        onRetry={() => {
          void contractQuery.refetch();
          void appendixQuery.refetch();
        }}
      />
    );
  }

  const contract = contractQuery.data;
  const appendix = appendixQuery.data;
  if (appendix.contractId !== contract.id) {
    return (
      <ErrorState message="Phụ lục không thuộc hợp đồng trong đường dẫn." />
    );
  }
  const changesDisabledReason = getAppendixChangesDisabledReason(
    contract.status,
    contract.archivedAt,
  );
  if (
    changesDisabledReason ||
    appendix.status !== 'DRAFT' ||
    appendix.archivedAt ||
    contract.archivedAt
  ) {
    return (
      <div className="space-y-6">
        <PageHeader
          description={
            appendix.archivedAt
              ? 'Phụ lục đang lưu trữ. Hãy khôi phục trước khi chỉnh sửa bản nháp.'
              : appendix.status !== 'DRAFT'
                ? 'Phụ lục đã bắt đầu ký hoặc đã hoàn tất nên nội dung không thể thay đổi.'
                : changesDisabledReason
          }
          title="Không thể chỉnh sửa phụ lục"
        />
        <Button asChild variant="outline">
          <Link to={`/app/contracts/${contract.id}/appendices/${appendix.id}`}>
            <ArrowLeft aria-hidden="true" />
            Quay lại chi tiết
          </Link>
        </Button>
      </div>
    );
  }

  const handleSubmit = async (values: AppendixFormValues) => {
    const updated = await updateMutation.mutateAsync(values);
    if (!updated) {
      toast.info('Không có thông tin phụ lục nào thay đổi.');
      return;
    }
    queryClient.setQueryData(appendixKeys.detail(updated.id), updated);
    await queryClient.invalidateQueries({
      queryKey: appendixKeys.contractLists(contract.id),
    });
    toast.success(`Đã cập nhật phụ lục “${updated.code}”.`);
    await navigate(`/app/contracts/${contract.id}/appendices/${updated.id}`, {
      replace: true,
    });
  };

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost">
        <Link to={`/app/contracts/${contract.id}/appendices/${appendix.id}`}>
          <ArrowLeft aria-hidden="true" />
          Chi tiết phụ lục
        </Link>
      </Button>
      <PageHeader
        description={`${contract.code} · Mã phụ lục có thể thay đổi khi còn là bản nháp.`}
        title={`Chỉnh sửa ${appendix.code}`}
      />
      <AppendixForm
        cancelTo={`/app/contracts/${contract.id}/appendices/${appendix.id}`}
        defaultValues={{
          code: appendix.code,
          title: appendix.title,
          file: undefined,
          effectiveDate: toDateInputValue(appendix.effectiveDate),
        }}
        currentFile={{ url: appendix.fileUrl, hash: appendix.fileHash }}
        description="Kiểm tra lại thông tin phụ lục và dữ liệu xác thực file trước khi lưu."
        onSubmit={handleSubmit}
        submitLabel="Lưu thay đổi"
        title="Thông tin phụ lục"
      />
    </div>
  );
}

export function EditAppendixPage() {
  const { contractId, appendixId } = useParams();
  return contractId && appendixId ? (
    <EditAppendix appendixId={appendixId} contractId={contractId} />
  ) : (
    <ErrorState message="Đường dẫn phụ lục không hợp lệ." />
  );
}
