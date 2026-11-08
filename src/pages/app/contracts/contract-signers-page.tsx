import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, LockKeyhole } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { ErrorState } from '@/components/common/error-state';
import { signingDeadlineReason } from '@/features/document-lifecycle/lifecycle-ux';
import { DocumentLifecyclePanel } from '@/features/document-lifecycle/components/document-lifecycle-panel';
import { PageSkeleton } from '@/components/common/loading-state';
import { PageHeader } from '@/components/common/page-header';
import { Button } from '@/components/ui/button';
import {
  getContract,
  listContractVersions,
} from '@/features/contracts/api/contract-api';
import {
  contractKeys,
  contractVersionKeys,
} from '@/features/contracts/api/contract-keys';
import { ContractStatusBadge } from '@/features/contracts/components/contract-status-badge';
import { ContractWorkspaceNav } from '@/features/contracts/components/contract-workspace-nav';
import { getContractErrorMessage } from '@/features/contracts/utils/contract-error-message';
import { SignerManagement } from '@/features/signers/components/signer-management';

function ContractSigners({ contractId }: { contractId: string }) {
  const queryClient = useQueryClient();
  const contractQuery = useQuery({
    queryKey: contractKeys.detail(contractId),
    queryFn: () => getContract(contractId),
    refetchInterval: 30_000,
  });
  const versionsQuery = useQuery({
    queryKey: contractVersionKeys.list(contractId),
    queryFn: () => listContractVersions(contractId),
  });

  if (contractQuery.isPending || versionsQuery.isPending) {
    return <PageSkeleton />;
  }
  if (contractQuery.isError || versionsQuery.isError) {
    return (
      <ErrorState
        message={getContractErrorMessage(
          contractQuery.error ?? versionsQuery.error,
          'Không thể tải thông tin hợp đồng và phiên bản ký.',
        )}
        onRetry={() => {
          void contractQuery.refetch();
          void versionsQuery.refetch();
        }}
      />
    );
  }

  const contract = contractQuery.data;
  const canManage = contract.status === 'DRAFT' && !contract.archivedAt;

  const handleSigningStarted = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: contractKeys.detail(contract.id),
      }),
      queryClient.invalidateQueries({ queryKey: contractKeys.lists() }),
      queryClient.invalidateQueries({
        queryKey: contractVersionKeys.list(contract.id),
      }),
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
        {contract.signingVersionId ? (
          <Button asChild size="sm" variant="outline">
            <Link
              to={`/app/contracts/${contract.id}/versions/${contract.signingVersionId}`}
            >
              <LockKeyhole aria-hidden="true" />
              Xem phiên bản ký
            </Link>
          </Button>
        ) : null}
      </div>
      <ContractWorkspaceNav contractId={contract.id} />
      <DocumentLifecyclePanel document={contract} kind="contract" />
      <SignerManagement
        canManage={canManage}
        canRemind={
          !contract.archivedAt &&
          ['PENDING_SIGNATURE', 'PARTIALLY_SIGNED'].includes(contract.status)
        }
        documentId={contract.id}
        documentLabel="hợp đồng"
        documentType="contract"
        onSigningStarted={handleSigningStarted}
        signingVersions={versionsQuery.data}
        suggestedPartner={contract.partner}
        startBlockedReason={
          signingDeadlineReason(contract.expiryDate) ??
          (versionsQuery.data.length === 0
            ? 'Cần tạo ít nhất một phiên bản hợp đồng trước khi bắt đầu.'
            : undefined)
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
