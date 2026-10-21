import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, FileClock, FilePlus2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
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
import { ContractVersionList } from '@/features/contracts/components/contract-version-list';
import { ContractWorkspaceNav } from '@/features/contracts/components/contract-workspace-nav';
import { getContractErrorMessage } from '@/features/contracts/utils/contract-error-message';

function ContractVersions({ contractId }: { contractId: string }) {
  const contractQuery = useQuery({
    queryKey: contractKeys.detail(contractId),
    queryFn: () => getContract(contractId),
  });
  const versionsQuery = useQuery({
    queryKey: contractVersionKeys.list(contractId),
    queryFn: () => listContractVersions(contractId),
  });

  if (contractQuery.isPending || versionsQuery.isPending) {
    return <PageSkeleton />;
  }
  if (contractQuery.isError || versionsQuery.isError) {
    const error = contractQuery.error ?? versionsQuery.error;
    return (
      <ErrorState
        message={getContractErrorMessage(
          error,
          'Không thể tải danh sách phiên bản hợp đồng.',
        )}
        onRetry={() => {
          void contractQuery.refetch();
          void versionsQuery.refetch();
        }}
      />
    );
  }

  const contract = contractQuery.data;
  const isDraft = contract.status === 'DRAFT' && !contract.archivedAt;

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost">
        <Link to="/app/contracts">
          <ArrowLeft aria-hidden="true" />
          Danh sách hợp đồng
        </Link>
      </Button>
      <PageHeader
        actions={
          isDraft ? (
            <Button asChild>
              <Link to={`/app/contracts/${contract.id}/versions/new`}>
                <FilePlus2 aria-hidden="true" />
                Tạo phiên bản
              </Link>
            </Button>
          ) : undefined
        }
        description={`${contract.code} · ${contract.title}`}
        title="Phiên bản hợp đồng"
      />
      <div className="flex flex-wrap items-center gap-3">
        <ContractStatusBadge status={contract.status} />
        {!isDraft ? (
          <p className="text-muted-foreground text-sm">
            Không thể tạo phiên bản mới vì hợp đồng không còn là bản nháp.
          </p>
        ) : null}
      </div>
      <ContractWorkspaceNav contractId={contract.id} />

      {versionsQuery.data.length === 0 ? (
        <EmptyState
          action={
            isDraft ? (
              <Button asChild>
                <Link to={`/app/contracts/${contract.id}/versions/new`}>
                  <FilePlus2 aria-hidden="true" />
                  Tạo phiên bản đầu tiên
                </Link>
              </Button>
            ) : undefined
          }
          description={
            isDraft
              ? 'Thêm URL tài liệu và SHA-256; số phiên bản sẽ được cấp tự động.'
              : 'Hợp đồng hiện chưa có phiên bản tài liệu.'
          }
          icon={FileClock}
          title="Chưa có phiên bản"
        />
      ) : (
        <ContractVersionList
          contractId={contract.id}
          signingVersionId={contract.signingVersionId}
          versions={versionsQuery.data}
        />
      )}
    </div>
  );
}

export function ContractVersionsPage() {
  const { contractId } = useParams();
  return contractId ? (
    <ContractVersions contractId={contractId} />
  ) : (
    <ErrorState message="Đường dẫn hợp đồng không hợp lệ." />
  );
}
