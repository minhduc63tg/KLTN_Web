import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';

import { ErrorState } from '@/components/common/error-state';
import { PageSkeleton } from '@/components/common/loading-state';
import { PageHeader } from '@/components/common/page-header';
import { Button } from '@/components/ui/button';
import {
  createContractVersion,
  getContract,
} from '@/features/contracts/api/contract-api';
import {
  contractKeys,
  contractVersionKeys,
} from '@/features/contracts/api/contract-keys';
import { ContractVersionForm } from '@/features/contracts/components/contract-version-form';
import type { ContractVersionFormValues } from '@/features/contracts/schemas/contract-version-schema';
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

  if (contractQuery.isPending) return <PageSkeleton />;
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
  if (contract.status !== 'DRAFT') {
    return (
      <div className="space-y-6">
        <PageHeader
          description="Backend chỉ cho phép tạo phiên bản cho hợp đồng bản nháp."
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

  const handleSubmit = async (values: ContractVersionFormValues) => {
    const version = await createMutation.mutateAsync(values);
    queryClient.setQueryData(
      contractVersionKeys.detail(contract.id, version.id),
      version,
    );
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: contractVersionKeys.list(contract.id),
      }),
      queryClient.invalidateQueries({
        queryKey: contractKeys.detail(contract.id),
      }),
      queryClient.invalidateQueries({ queryKey: contractKeys.lists() }),
    ]);
    toast.success(`Đã tạo phiên bản ${version.versionNumber}.`);
    await navigate(`/app/contracts/${contract.id}/versions/${version.id}`, {
      replace: true,
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        actions={
          <Button asChild variant="ghost">
            <Link to={`/app/contracts/${contract.id}/versions`}>
              <ArrowLeft aria-hidden="true" />
              Danh sách phiên bản
            </Link>
          </Button>
        }
        description={`${contract.code} · ${contract.title}`}
        title="Tạo phiên bản hợp đồng"
      />
      <ContractVersionForm
        cancelTo={`/app/contracts/${contract.id}/versions`}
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
