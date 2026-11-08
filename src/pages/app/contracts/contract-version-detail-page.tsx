import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  ExternalLink,
  FileClock,
  LockKeyhole,
  UsersRound,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { CopyableValue } from '@/components/common/copyable-value';
import { ErrorState } from '@/components/common/error-state';
import { PageSkeleton } from '@/components/common/loading-state';
import { MetadataGrid, MetadataItem } from '@/components/common/metadata-grid';
import { PageHeader } from '@/components/common/page-header';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { AiChatPanel } from '@/features/ai-chat/components/ai-chat-panel';
import { ContractExtractionPanel } from '@/features/ai/components/contract-extraction-panel';
import {
  anchorContract,
  getLatestContractVersionAnchor,
  verifyContractVersion,
  verifyContractVersionFile,
} from '@/features/blockchain/api/blockchain-api';
import { DocumentTrustPanel } from '@/features/blockchain/components/document-trust-panel';
import { getContractAnchorDisabledReason } from '@/features/blockchain/utils/anchor-policy';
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
import { PublicVerificationPanel } from '@/features/qr/components/public-verification-panel';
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
    return <PageSkeleton variant="detail" />;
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
  const isSigningVersion = contract.signingVersionId === version.id;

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
          <div className="flex flex-wrap gap-2">
            {contract.status === 'DRAFT' && !contract.archivedAt ? (
              <Button asChild>
                <Link to={`/app/contracts/${contract.id}/signers`}>
                  <UsersRound aria-hidden="true" />
                  Thiết lập người ký
                </Link>
              </Button>
            ) : null}
            <Button asChild variant="outline">
              <a href={version.fileUrl} rel="noreferrer" target="_blank">
                Mở tài liệu
                <ExternalLink aria-hidden="true" />
              </a>
            </Button>
          </div>
        }
        description={`${contract.code} · ${contract.title}`}
        eyebrow={
          isSigningVersion ? (
            <Badge variant="info">
              <LockKeyhole aria-hidden="true" className="size-3" />
              Phiên bản ký đã cố định
            </Badge>
          ) : undefined
        }
        title={`Phiên bản ${version.versionNumber}`}
      />
      <ContractWorkspaceNav contractId={contract.id} />

      <Card>
        <CardHeader>
          <CardTitle>Thông tin phiên bản</CardTitle>
          <CardDescription>
            Thời điểm tạo, nội dung thay đổi và dữ liệu dùng để xác thực file.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <MetadataGrid>
            <MetadataItem
              icon={FileClock}
              label="Ngày tạo"
              value={formatDate(version.createdAt)}
            />
            <MetadataItem
              label="Ghi chú thay đổi"
              value={
                <span className="font-normal whitespace-pre-wrap">
                  {version.changeNote ?? 'Không có ghi chú.'}
                </span>
              }
            />
          </MetadataGrid>
          <CopyableValue label="SHA-256 tài liệu" value={version.fileHash} />
          <div className="bg-surface-subtle/70 border-border/60 rounded-xl border p-4">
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

      <ContractExtractionPanel
        contract={contract}
        key={`ai-${version.id}`}
        version={version}
      />

      <AiChatPanel
        documentLabel={`phiên bản ${version.versionNumber}`}
        documentRef={{
          contractId: contract.id,
          documentType: 'CONTRACT_VERSION',
          documentId: version.id,
        }}
        key={`ai-chat-${version.id}`}
      />

      {isSigningVersion &&
      !['CANCELLED', 'REJECTED'].includes(contract.status) &&
      !(contract.status === 'EXPIRED' && contract.closedAt) ? (
        <>
          <DocumentTrustPanel
            anchorDisabledReason={getContractAnchorDisabledReason(
              contract.status,
            )}
            anchorTargetId={version.id}
            documentLabel={`phiên bản ${version.versionNumber}`}
            key={`trust-${version.id}`}
            loadCurrentAnchor={() => getLatestContractVersionAnchor(version.id)}
            onAnchor={() => anchorContract(contract.id)}
            onVerifyFile={(file) => verifyContractVersionFile(version.id, file)}
            onVerifyStored={() => verifyContractVersion(version.id)}
          />
          <PublicVerificationPanel
            documentLabel={`file nguồn của phiên bản ${version.versionNumber}`}
            key={`public-${version.id}`}
            targetType="CONTRACT_VERSION"
            targetId={version.id}
          />
        </>
      ) : null}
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
