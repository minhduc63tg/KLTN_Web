import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, History } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { PageSkeleton } from '@/components/common/loading-state';
import { PageHeader } from '@/components/common/page-header';
import { Pagination } from '@/components/common/pagination';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { listContractAuditLogs } from '@/features/audit-logs/api/audit-log-api';
import { auditLogKeys } from '@/features/audit-logs/api/audit-log-keys';
import { ContractAuditTimeline } from '@/features/audit-logs/components/contract-audit-timeline';
import { getContract } from '@/features/contracts/api/contract-api';
import { contractKeys } from '@/features/contracts/api/contract-keys';
import { ContractWorkspaceNav } from '@/features/contracts/components/contract-workspace-nav';
import { getContractErrorMessage } from '@/features/contracts/utils/contract-error-message';

const PAGE_SIZE = 20;

function ContractAudit({ contractId }: { contractId: string }) {
  const [page, setPage] = useState(1);
  const params = { page, limit: PAGE_SIZE };
  const contractQuery = useQuery({
    queryKey: contractKeys.detail(contractId),
    queryFn: () => getContract(contractId),
  });
  const auditQuery = useQuery({
    queryKey: auditLogKeys.contractList(contractId, params),
    queryFn: () => listContractAuditLogs(contractId, params),
  });

  if (contractQuery.isPending || auditQuery.isPending) return <PageSkeleton />;
  if (contractQuery.isError || auditQuery.isError) {
    return (
      <ErrorState
        message={getContractErrorMessage(
          contractQuery.error ?? auditQuery.error,
          'Không thể tải lịch sử hoạt động của hợp đồng.',
        )}
        onRetry={() => {
          void contractQuery.refetch();
          void auditQuery.refetch();
        }}
      />
    );
  }

  const contract = contractQuery.data;
  const timeline = auditQuery.data;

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
        title="Lịch sử hoạt động"
      />
      <ContractWorkspaceNav contractId={contract.id} />

      {timeline.data.length === 0 ? (
        <EmptyState
          description="Các thay đổi, hoạt động ký và tác vụ hệ thống sẽ xuất hiện tại đây."
          icon={History}
          title="Chưa có hoạt động"
        />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Dòng thời gian hợp đồng</CardTitle>
            <CardDescription>
              Nhật ký chỉ đọc giúp đối chiếu ai đã thực hiện thay đổi và thời
              điểm xảy ra.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <ContractAuditTimeline logs={timeline.data} />
            <Pagination
              itemLabel="hoạt động"
              onPageChange={setPage}
              page={timeline.page}
              total={timeline.total}
              totalPages={timeline.totalPages}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export function ContractAuditPage() {
  const { contractId } = useParams();
  return contractId ? (
    <ContractAudit contractId={contractId} />
  ) : (
    <ErrorState message="Đường dẫn hợp đồng không hợp lệ." />
  );
}
