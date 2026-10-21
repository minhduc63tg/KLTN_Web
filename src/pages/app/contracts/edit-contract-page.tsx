import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';

import { ErrorState } from '@/components/common/error-state';
import { PageSkeleton } from '@/components/common/loading-state';
import { PageHeader } from '@/components/common/page-header';
import { Button } from '@/components/ui/button';
import {
  getContract,
  updateContract,
} from '@/features/contracts/api/contract-api';
import { contractKeys } from '@/features/contracts/api/contract-keys';
import { ContractForm } from '@/features/contracts/components/contract-form';
import type { ContractFormValues } from '@/features/contracts/schemas/contract-schema';
import { getContractErrorMessage } from '@/features/contracts/utils/contract-error-message';
import { toUpdateContractPayload } from '@/features/contracts/utils/contract-mappers';
import { listPartners } from '@/features/partners/api/partner-api';
import { partnerKeys } from '@/features/partners/api/partner-keys';
import { toDateInputValue } from '@/lib/formatters/date';

const partnerParams = { page: 1, limit: 100 } as const;

function EditContract({ contractId }: { contractId: string }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const contractQuery = useQuery({
    queryKey: contractKeys.detail(contractId),
    queryFn: () => getContract(contractId),
  });
  const partnersQuery = useQuery({
    queryKey: partnerKeys.list(partnerParams),
    queryFn: () => listPartners(partnerParams),
  });
  const updateMutation = useMutation({
    mutationFn: async (values: ContractFormValues) => {
      if (!contractQuery.data) throw new Error('Contract data is unavailable.');
      const payload = toUpdateContractPayload(values, contractQuery.data);
      return payload ? await updateContract(contractId, payload) : null;
    },
  });

  if (contractQuery.isPending) return <PageSkeleton variant="form" />;
  if (contractQuery.isError) {
    return (
      <ErrorState
        message={getContractErrorMessage(
          contractQuery.error,
          'Không thể tải thông tin hợp đồng.',
        )}
        onRetry={() => void contractQuery.refetch()}
      />
    );
  }

  const contract = contractQuery.data;
  if (contract.status !== 'DRAFT' || contract.archivedAt) {
    return (
      <div className="space-y-6">
        <PageHeader
          description={
            contract.archivedAt
              ? 'Hồ sơ đang lưu trữ. Hãy khôi phục trước khi chỉnh sửa bản nháp.'
              : 'Hợp đồng đã rời trạng thái bản nháp nên nội dung không thể thay đổi.'
          }
          title="Không thể chỉnh sửa hợp đồng"
        />
        <Button asChild variant="outline">
          <Link to={`/app/contracts/${contract.id}`}>
            <ArrowLeft aria-hidden="true" />
            Quay lại chi tiết
          </Link>
        </Button>
      </div>
    );
  }

  const partners = partnersQuery.data?.data ?? [];
  const partnerOptions =
    contract.partner &&
    !partners.some((partner) => partner.id === contract.partner?.id)
      ? [contract.partner, ...partners]
      : partners;

  const handleSubmit = async (values: ContractFormValues) => {
    const updated = await updateMutation.mutateAsync(values);
    if (!updated) {
      toast.info('Không có thông tin hợp đồng nào thay đổi.');
      return;
    }
    queryClient.setQueryData(contractKeys.detail(contract.id), updated);
    await queryClient.invalidateQueries({ queryKey: contractKeys.lists() });
    toast.success(`Đã cập nhật hợp đồng “${updated.code}”.`);
    await navigate(`/app/contracts/${contract.id}`, { replace: true });
  };

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost">
        <Link to={`/app/contracts/${contract.id}`}>
          <ArrowLeft aria-hidden="true" />
          Chi tiết hợp đồng
        </Link>
      </Button>
      <PageHeader
        description="Mã hợp đồng không thể thay đổi. Các trường tuỳ chọn để trống sẽ được xoá."
        title={`Chỉnh sửa ${contract.code}`}
      />
      <ContractForm
        cancelTo={`/app/contracts/${contract.id}`}
        defaultValues={{
          code: contract.code,
          title: contract.title,
          partnerId: contract.partnerId ?? '',
          effectiveDate: toDateInputValue(contract.effectiveDate),
          expiryDate: toDateInputValue(contract.expiryDate),
        }}
        description="Kiểm tra lại thông tin chính và thời hạn trước khi lưu thay đổi."
        mode="edit"
        onSubmit={handleSubmit}
        partnerOptionsUnavailable={partnersQuery.isError}
        partners={partnerOptions}
        submitLabel="Lưu thay đổi"
        title="Thông tin hợp đồng"
      />
    </div>
  );
}

export function EditContractPage() {
  const { contractId } = useParams();
  return contractId ? (
    <EditContract contractId={contractId} />
  ) : (
    <ErrorState message="Đường dẫn hợp đồng không hợp lệ." />
  );
}
