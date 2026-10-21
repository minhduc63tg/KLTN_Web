import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';

import { ErrorState } from '@/components/common/error-state';
import { PageSkeleton } from '@/components/common/loading-state';
import { PageHeader } from '@/components/common/page-header';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  createContractVersion,
  getContract,
} from '@/features/contracts/api/contract-api';
import {
  contractKeys,
  contractVersionKeys,
} from '@/features/contracts/api/contract-keys';
import { ContractCreationSteps } from '@/features/contracts/components/contract-creation-steps';
import { ContractVersionForm } from '@/features/contracts/components/contract-version-form';
import type { ContractVersionFormValues } from '@/features/contracts/schemas/contract-version-schema';
import type { Contract } from '@/features/contracts/types/contract';
import { getContractErrorMessage } from '@/features/contracts/utils/contract-error-message';
import { toCreateContractVersionPayload } from '@/features/contracts/utils/contract-mappers';

function CreateContractVersion({ contractId }: { contractId: string }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const contractQuery = useQuery({
    queryKey: contractKeys.detail(contractId),
    queryFn: () => getContract(contractId),
  });
  const createMutation = useMutation({
    mutationFn: (values: ContractVersionFormValues) =>
      createContractVersion(contractId, toCreateContractVersionPayload(values)),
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
              ? 'Hồ sơ đang lưu trữ. Hãy khôi phục trước khi thêm phiên bản cho bản nháp.'
              : 'Chỉ hợp đồng còn ở trạng thái bản nháp mới có thể nhận thêm phiên bản.'
          }
          title="Không thể tạo phiên bản"
        />
        <Button asChild variant="outline">
          <Link to={`/app/contracts/${contract.id}/versions`}>
            <ArrowLeft aria-hidden="true" />
            Danh sách phiên bản
          </Link>
        </Button>
      </div>
    );
  }

  const initialVersion = contract.versionCount === 0;
  const cancelTo = initialVersion
    ? `/app/contracts/${contract.id}`
    : `/app/contracts/${contract.id}/versions`;

  const handleSubmit = async (values: ContractVersionFormValues) => {
    const version = await createMutation.mutateAsync(values);
    queryClient.setQueryData(
      contractVersionKeys.detail(contract.id, version.id),
      version,
    );
    queryClient.setQueryData<Contract>(
      contractKeys.detail(contract.id),
      (current) =>
        current
          ? {
              ...current,
              versionCount: Math.max(
                current.versionCount,
                version.versionNumber,
              ),
            }
          : current,
    );
    await Promise.allSettled([
      queryClient.invalidateQueries({
        queryKey: contractVersionKeys.list(contract.id),
      }),
      queryClient.invalidateQueries({
        queryKey: contractKeys.detail(contract.id),
      }),
      queryClient.invalidateQueries({ queryKey: contractKeys.lists() }),
    ]);
    toast.success(
      initialVersion
        ? `Đã tạo hợp đồng “${contract.code}” và tải tài liệu lên.`
        : `Đã tạo phiên bản ${version.versionNumber}.`,
    );
    await navigate(
      initialVersion
        ? cancelTo
        : `/app/contracts/${contract.id}/versions/${version.id}`,
      {
        replace: true,
      },
    );
  };

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost">
        <Link to={cancelTo}>
          <ArrowLeft aria-hidden="true" />
          {initialVersion ? 'Bản nháp hợp đồng' : 'Danh sách phiên bản'}
        </Link>
      </Button>
      <PageHeader
        description={
          initialVersion
            ? `${contract.code} · ${contract.title} · Bước 2/2`
            : `${contract.code} · ${contract.title}`
        }
        title={
          initialVersion ? 'Tải tài liệu hợp đồng' : 'Tạo phiên bản hợp đồng'
        }
      />
      {initialVersion ? (
        <>
          <ContractCreationSteps currentStep={2} />
          <Alert>
            <AlertTitle>Bản nháp đã được lưu</AlertTitle>
            <AlertDescription>
              Nếu tải file thất bại, hãy thử lại tại đây; hệ thống không tạo
              thêm hợp đồng. Bạn cũng có thể quay lại hoàn tất sau.
            </AlertDescription>
          </Alert>
        </>
      ) : null}
      <ContractVersionForm
        cancelTo={cancelTo}
        initialVersion={initialVersion}
        onSubmit={handleSubmit}
      />
    </div>
  );
}

export function CreateContractVersionPage() {
  const { contractId } = useParams();
  return contractId ? (
    <CreateContractVersion contractId={contractId} />
  ) : (
    <ErrorState message="Đường dẫn hợp đồng không hợp lệ." />
  );
}
