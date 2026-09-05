import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ExternalLink, FileClock } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { ErrorState } from '@/components/common/error-state';
import { PageSkeleton } from '@/components/common/loading-state';
import { PageHeader } from '@/components/common/page-header';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  getContract,
  getContractVersion,
} from '@/features/contracts/api/contract-api';
import {
  contractKeys,
  contractVersionKeys,
} from '@/features/contracts/api/contract-keys';
import { ContractWorkspaceNav } from '@/features/contracts/components/contract-workspace-nav';
import { getContractErrorMessage } from '@/features/contracts/utils/contract-error-message';
import { formatDate } from '@/lib/formatters/date';

interface ContractVersionDetailProps {
  contractId: string;
  versionId: string;
}

function ContractVersionDetail({
  contractId,
  versionId,
}: ContractVersionDetailProps) {
  const contractQuery = useQuery({
    queryKey: contractKeys.detail(contractId),
    queryFn: () => getContract(contractId),
  });
  const versionQuery = useQuery({
    queryKey: contractVersionKeys.detail(contractId, versionId),
    queryFn: () => getContractVersion(contractId, versionId),
  });

  if (contractQuery.isPending || versionQuery.isPending) {
    return <PageSkeleton />;
  }
  if (contractQuery.isError || versionQuery.isError) {
    return (
      <ErrorState
        message={getContractErrorMessage(
          contractQuery.error ?? versionQuery.error,
          'Không thể tải phiên bản hợp đồng.',
        )}
        onRetry={() => {
          void contractQuery.refetch();
          void versionQuery.refetch();
        }}
      />
    );
  }

  const contract = contractQuery.data;
  const version = versionQuery.data;

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost">
        <Link to={`/app/contracts/${contract.id}/versions`}>
          <ArrowLeft aria-hidden="true" />
          Danh sách phiên bản
        </Link>
      </Button>
      <PageHeader
        actions={
          <Button asChild variant="outline">
            <a href={version.fileUrl} rel="noreferrer" target="_blank">
              Mở tài liệu
              <ExternalLink aria-hidden="true" />
            </a>
          </Button>
        }
        description={`${contract.code} · ${contract.title}`}
        title={`Phiên bản ${version.versionNumber}`}
      />
      <ContractWorkspaceNav contractId={contract.id} />

      <Card>
        <CardHeader>
          <CardTitle>Thông tin phiên bản</CardTitle>
          <CardDescription>
            Metadata tài liệu được backend lưu cho phiên bản này.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="bg-muted/60 rounded-lg p-4">
              <p className="text-muted-foreground flex items-center gap-2 text-xs font-medium">
                <FileClock aria-hidden="true" className="size-4" />
                Ngày tạo
              </p>
              <p className="mt-2 text-sm font-medium">
                {formatDate(version.createdAt)}
              </p>
            </div>
            <div className="bg-muted/60 rounded-lg p-4">
              <p className="text-muted-foreground text-xs font-medium">
                Ghi chú thay đổi
              </p>
              <p className="mt-2 text-sm whitespace-pre-wrap">
                {version.changeNote ?? 'Không có ghi chú.'}
              </p>
            </div>
          </div>
          <div>
            <p className="text-muted-foreground text-xs font-medium">
              SHA-256 chuẩn
            </p>
            <code className="bg-muted mt-2 block overflow-x-auto rounded-lg p-4 text-xs">
              {version.fileHash}
            </code>
          </div>
          <div>
            <p className="text-muted-foreground text-xs font-medium">
              URL tài liệu
            </p>
            <a
              className="text-primary mt-2 block text-sm break-all hover:underline"
              href={version.fileUrl}
              rel="noreferrer"
              target="_blank"
            >
              {version.fileUrl}
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function ContractVersionDetailPage() {
  const { contractId, versionId } = useParams();
  return contractId && versionId ? (
    <ContractVersionDetail contractId={contractId} versionId={versionId} />
  ) : (
    <ErrorState message="Đường dẫn phiên bản hợp đồng không hợp lệ." />
  );
}
