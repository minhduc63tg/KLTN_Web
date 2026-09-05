import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  CalendarDays,
  ExternalLink,
  FileKey,
  Pencil,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';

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
import { getAppendix } from '@/features/appendices/api/appendix-api';
import { appendixKeys } from '@/features/appendices/api/appendix-keys';
import { AppendixStatusBadge } from '@/features/appendices/components/appendix-status-badge';
import { DeleteAppendixDialog } from '@/features/appendices/components/delete-appendix-dialog';
import { getAppendixErrorMessage } from '@/features/appendices/utils/appendix-error-message';
import { getContract } from '@/features/contracts/api/contract-api';
import { contractKeys } from '@/features/contracts/api/contract-keys';
import { ContractWorkspaceNav } from '@/features/contracts/components/contract-workspace-nav';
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
  });
  const appendixQuery = useQuery({
    queryKey: appendixKeys.detail(appendixId),
    queryFn: () => getAppendix(appendixId),
  });

  if (contractQuery.isPending || appendixQuery.isPending)
    return <PageSkeleton />;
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
  const canChange = contract.status === 'DRAFT' && appendix.status === 'DRAFT';
  const canManageSigners = appendix.status === 'DRAFT';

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
            <Button asChild variant="outline">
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
            Chỉ phụ lục bản nháp thuộc hợp đồng bản nháp mới có thể sửa hoặc
            xoá.
          </p>
        ) : null}
      </div>
      <ContractWorkspaceNav contractId={contract.id} />

      <Card>
        <CardHeader>
          <CardTitle>Thông tin phụ lục</CardTitle>
          <CardDescription>
            Metadata tài liệu được lưu trực tiếp trên phụ lục; không có phiên
            bản phụ lục.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="bg-muted/60 rounded-lg p-4">
              <p className="text-muted-foreground flex items-center gap-2 text-xs font-medium">
                <CalendarDays aria-hidden="true" className="size-4" />
                Ngày hiệu lực
              </p>
              <p className="mt-2 text-sm font-medium">
                {formatDateOnly(appendix.effectiveDate)}
              </p>
            </div>
            <div className="bg-muted/60 rounded-lg p-4">
              <p className="text-muted-foreground flex items-center gap-2 text-xs font-medium">
                <CalendarDays aria-hidden="true" className="size-4" />
                Ngày tạo
              </p>
              <p className="mt-2 text-sm font-medium">
                {formatDate(appendix.createdAt)}
              </p>
            </div>
          </div>
          <div>
            <p className="text-muted-foreground flex items-center gap-2 text-xs font-medium">
              <FileKey aria-hidden="true" className="size-4" />
              SHA-256 chuẩn
            </p>
            <code className="bg-muted mt-2 block overflow-x-auto rounded-lg p-4 text-xs">
              {appendix.fileHash}
            </code>
          </div>
          <div>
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

      <SignerManagement
        canManage={canManageSigners}
        documentId={appendix.id}
        documentLabel="phụ lục"
        documentType="appendix"
        onSigningStarted={handleSigningStarted}
      />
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
