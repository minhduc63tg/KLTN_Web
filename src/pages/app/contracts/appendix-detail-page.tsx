import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  CalendarDays,
  ExternalLink,
  Pencil,
  Route,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { CopyableValue } from '@/components/common/copyable-value';
import { ErrorState } from '@/components/common/error-state';
import { AiChatPanel } from '@/features/ai-chat/components/ai-chat-panel';
import { signingDeadlineReason } from '@/features/document-lifecycle/lifecycle-ux';
import { DocumentLifecyclePanel } from '@/features/document-lifecycle/components/document-lifecycle-panel';
import { PageSkeleton } from '@/components/common/loading-state';
import { MetadataGrid, MetadataItem } from '@/components/common/metadata-grid';
import { PageHeader } from '@/components/common/page-header';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { getAppendix } from '@/features/appendices/api/appendix-api';
import { appendixKeys } from '@/features/appendices/api/appendix-keys';
import { AppendixStatusBadge } from '@/features/appendices/components/appendix-status-badge';
import { DeleteAppendixDialog } from '@/features/appendices/components/delete-appendix-dialog';
import { getAppendixErrorMessage } from '@/features/appendices/utils/appendix-error-message';
import {
  canManageAppendicesForContract,
  getAppendixChangesDisabledReason,
} from '@/features/appendices/utils/appendix-permissions';
import {
  anchorAppendix,
  getLatestAppendixAnchor,
  verifyAppendix,
  verifyAppendixFile,
} from '@/features/blockchain/api/blockchain-api';
import { DocumentTrustPanel } from '@/features/blockchain/components/document-trust-panel';
import {
  getAppendixAnchorDisabledReason,
  shouldShowAppendixTrustPanel,
} from '@/features/blockchain/utils/anchor-policy';
import { getContract } from '@/features/contracts/api/contract-api';
import { contractKeys } from '@/features/contracts/api/contract-keys';
import { ContractWorkspaceNav } from '@/features/contracts/components/contract-workspace-nav';
import { FinalArtifactCard } from '@/features/final-artifacts/components/final-artifact-card';
import { PublicVerificationPanel } from '@/features/qr/components/public-verification-panel';
import { SignerManagement } from '@/features/signers/components/signer-management';
import { formatDate, formatDateOnly } from '@/lib/formatters/date';

interface AppendixDetailProps {
  contractId: string;
  appendixId: string;
}

function AppendixDetail({ contractId, appendixId }: AppendixDetailProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const contractQuery = useQuery({
    queryKey: contractKeys.detail(contractId),
    queryFn: () => getContract(contractId),
    refetchInterval: 30_000,
  });
  const appendixQuery = useQuery({
    queryKey: appendixKeys.detail(appendixId),
    queryFn: () => getAppendix(appendixId),
    refetchInterval: 30_000,
  });

  if (contractQuery.isPending || appendixQuery.isPending)
    return <PageSkeleton variant="detail" />;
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
  const contractAllowsAppendixChanges = canManageAppendicesForContract(
    contract.status,
  );
  const changesDisabledReason = getAppendixChangesDisabledReason(
    contract.status,
    contract.archivedAt,
  );
  const canChange =
    contractAllowsAppendixChanges &&
    appendix.status === 'DRAFT' &&
    !contract.archivedAt &&
    !appendix.archivedAt;
  const canManageSigners = canChange;

  const handleSigningStarted = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: appendixKeys.detail(appendix.id),
      }),
      queryClient.invalidateQueries({
        queryKey: appendixKeys.contractLists(contract.id),
      }),
    ]);
  };

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost">
        <Link to={`/app/contracts/${contract.id}/appendices`}>
          <ArrowLeft aria-hidden="true" />
          Danh sách phụ lục
        </Link>
      </Button>
      <PageHeader
        actions={
          <div className="flex flex-wrap justify-end gap-2">
            <Button asChild>
              <a href={appendix.fileUrl} rel="noreferrer" target="_blank">
                Mở tài liệu
                <ExternalLink aria-hidden="true" />
              </a>
            </Button>
            {canChange ? (
              <>
                <Button asChild variant="outline">
                  <Link
                    to={`/app/contracts/${contract.id}/appendices/${appendix.id}/edit`}
                  >
                    <Pencil aria-hidden="true" />
                    Chỉnh sửa
                  </Link>
                </Button>
                <DeleteAppendixDialog
                  appendix={appendix}
                  onDeleted={() =>
                    void navigate(`/app/contracts/${contract.id}/appendices`, {
                      replace: true,
                    })
                  }
                />
              </>
            ) : null}
          </div>
        }
        description={`${contract.code} · Cập nhật ${formatDate(appendix.updatedAt)}`}
        title={appendix.title}
      />
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-mono text-sm font-semibold">{appendix.code}</span>
        <AppendixStatusBadge status={appendix.status} />
        {!canChange ? (
          <p className="text-muted-foreground text-sm">
            {appendix.status !== 'DRAFT'
              ? 'Phụ lục đã bắt đầu ký hoặc đã hoàn tất nên nội dung không thể thay đổi.'
              : changesDisabledReason}
          </p>
        ) : null}
      </div>
      <ContractWorkspaceNav contractId={contract.id} />
      <DocumentLifecyclePanel document={appendix} kind="appendix" />

      <Card className="border-primary/15 bg-primary/[0.035]">
        <CardHeader className="sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="bg-primary/10 text-primary ring-primary/10 flex size-10 shrink-0 items-center justify-center rounded-xl ring-1">
              <Route aria-hidden="true" className="size-5" />
            </span>
            <div>
              <CardTitle>
                {canManageSigners
                  ? 'Tiếp tục thiết lập người ký'
                  : 'Theo dõi quy trình ký'}
              </CardTitle>
              <CardDescription className="mt-1">
                {canManageSigners
                  ? 'Thêm người ký, kiểm tra danh sách và bắt đầu khi mọi thông tin đã sẵn sàng.'
                  : 'Quy trình đã bắt đầu; danh sách bên dưới cho biết trạng thái của từng người ký.'}
              </CardDescription>
            </div>
          </div>
          <Button
            asChild
            className="mt-3 w-full sm:mt-0 sm:w-auto"
            variant="outline"
          >
            <a href="#signer-management">
              {canManageSigners ? 'Thiết lập người ký' : 'Xem tiến độ'}
            </a>
          </Button>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Thông tin phụ lục</CardTitle>
          <CardDescription>
            Mốc thời gian và dữ liệu dùng để xác thực tài liệu phụ lục.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <MetadataGrid>
            <MetadataItem
              icon={CalendarDays}
              label="Ngày hiệu lực"
              value={
                appendix.effectiveDate
                  ? formatDateOnly(appendix.effectiveDate)
                  : 'Theo hợp đồng gốc; không sớm hơn khi ký đủ phụ lục'
              }
            />
            <MetadataItem
              icon={CalendarDays}
              label="Ngày tạo"
              value={formatDate(appendix.createdAt)}
            />
            <MetadataItem
              icon={CalendarDays}
              label="Ngày hết hạn (theo hợp đồng gốc)"
              value={formatDateOnly(appendix.expiryDate ?? contract.expiryDate)}
            />
          </MetadataGrid>
          <CopyableValue label="SHA-256 tài liệu" value={appendix.fileHash} />
          <div className="bg-surface-subtle/70 border-border/60 rounded-xl border p-4">
            <p className="text-muted-foreground text-xs font-medium">
              URL tài liệu
            </p>
            <a
              className="text-primary mt-2 block text-sm break-all hover:underline"
              href={appendix.fileUrl}
              rel="noreferrer"
              target="_blank"
            >
              {appendix.fileUrl}
            </a>
          </div>
        </CardContent>
      </Card>

      <AiChatPanel
        documentLabel={`phụ lục ${appendix.code}`}
        documentRef={{
          contractId: contract.id,
          documentType: 'APPENDIX',
          documentId: appendix.id,
        }}
        key={`ai-chat-${appendix.id}`}
      />

      <SignerManagement
        canManage={canManageSigners}
        canRemind={
          !appendix.archivedAt && appendix.status === 'PENDING_SIGNATURE'
        }
        documentId={appendix.id}
        documentLabel="phụ lục"
        suggestedPartner={contract.partner}
        documentType="appendix"
        onSigningStarted={handleSigningStarted}
        startBlockedReason={
          signingDeadlineReason(contract.expiryDate) ??
          (!['SIGNED', 'ACTIVE'].includes(contract.status)
            ? 'Hợp đồng gốc phải ký đủ và chưa hết hạn trước khi mời ký phụ lục.'
            : undefined)
        }
      />

      {appendix.finalizationStatus !== 'NOT_STARTED' ? (
        <FinalArtifactCard
          documentId={appendix.id}
          documentLabel={`phụ lục ${appendix.code}`}
          finalizationAttempts={appendix.finalizationAttempts}
          finalizationError={appendix.finalizationError}
          finalizationStatus={appendix.finalizationStatus}
          targetType="appendix"
        />
      ) : null}

      {shouldShowAppendixTrustPanel(appendix.status) &&
      !(appendix.status === 'EXPIRED' && appendix.closedAt) ? (
        <>
          <DocumentTrustPanel
            anchorDisabledReason={getAppendixAnchorDisabledReason(
              appendix.status,
            )}
            anchorTargetId={appendix.id}
            documentLabel={`phụ lục ${appendix.code}`}
            key={`trust-${appendix.id}`}
            loadCurrentAnchor={() => getLatestAppendixAnchor(appendix.id)}
            onAnchor={() => anchorAppendix(appendix.id)}
            onVerifyFile={(file) => verifyAppendixFile(appendix.id, file)}
            onVerifyStored={() => verifyAppendix(appendix.id)}
          />
          <PublicVerificationPanel
            documentLabel={`file nguồn của phụ lục ${appendix.code}`}
            key={`public-${appendix.id}`}
            targetType="APPENDIX"
            targetId={appendix.id}
          />
        </>
      ) : null}
    </div>
  );
}

export function AppendixDetailPage() {
  const { contractId, appendixId } = useParams();
  return contractId && appendixId ? (
    <AppendixDetail appendixId={appendixId} contractId={contractId} />
  ) : (
    <ErrorState message="Đường dẫn phụ lục không hợp lệ." />
  );
}
