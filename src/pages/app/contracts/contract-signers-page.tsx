import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { ErrorState } from '@/components/common/error-state';
import { PageSkeleton } from '@/components/common/loading-state';
import { PageHeader } from '@/components/common/page-header';
import { Button } from '@/components/ui/button';
import { getContract } from '@/features/contracts/api/contract-api';
import { contractKeys } from '@/features/contracts/api/contract-keys';
import { ContractStatusBadge } from '@/features/contracts/components/contract-status-badge';
import { ContractWorkspaceNav } from '@/features/contracts/components/contract-workspace-nav';
import { getContractErrorMessage } from '@/features/contracts/utils/contract-error-message';
import { SignerManagement } from '@/features/signers/components/signer-management';

function ContractSigners({ contractId }: { contractId: string }) {
  const queryClient = useQueryClient();
  const contractQuery = useQuery({
    queryKey: contractKeys.detail(contractId),
    queryFn: () => getContract(contractId),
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
  const canManage = contract.status === 'DRAFT';

  const handleSigningStarted = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: contractKeys.detail(contract.id),
      }),
      queryClient.invalidateQueries({ queryKey: contractKeys.lists() }),
    ]);
  };

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost">
        <Link to="/app/contracts">
          <ArrowLeft aria-hidden="true" />
          Danh sách hợp đồng
        </Link>
      </Button>
      <PageHeader
        description={`${contract.code} · ${contract.title}`}
        title="Người ký hợp đồng"
      />
      <div className="flex flex-wrap items-center gap-3">
        <ContractStatusBadge status={contract.status} />
        {!canManage ? (
          <p className="text-muted-foreground text-sm">
            Danh sách người ký được giữ nguyên sau khi hợp đồng rời trạng thái
            bản nháp.
          </p>
        ) : null}
      </div>
      <ContractWorkspaceNav contractId={contract.id} />
      <SignerManagement
        canManage={canManage}
        documentId={contract.id}
        documentLabel="hợp đồng"
        documentType="contract"
        onSigningStarted={handleSigningStarted}
        startBlockedReason={
          contract.versionCount === 0
            ? 'Cần tạo ít nhất một phiên bản hợp đồng trước khi bắt đầu.'
            : undefined
        }
      />
    </div>
  );
}

export function ContractSignersPage() {
  const { contractId } = useParams();
  return contractId ? (
    <ContractSigners contractId={contractId} />
  ) : (
    <ErrorState message="Đường dẫn hợp đồng không hợp lệ." />
  );
}
