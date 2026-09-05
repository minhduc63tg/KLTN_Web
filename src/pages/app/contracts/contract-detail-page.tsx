import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  CalendarDays,
  FileClock,
  FilePlus2,
  Files,
  Pencil,
  UsersRound,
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
import { getContract } from '@/features/contracts/api/contract-api';
import { contractKeys } from '@/features/contracts/api/contract-keys';
import { ContractStatusBadge } from '@/features/contracts/components/contract-status-badge';
import { ContractWorkspaceNav } from '@/features/contracts/components/contract-workspace-nav';
import { DeleteContractDialog } from '@/features/contracts/components/delete-contract-dialog';
import { getContractErrorMessage } from '@/features/contracts/utils/contract-error-message';
import { formatDate, formatDateOnly } from '@/lib/formatters/date';

function ContractDetail({ contractId }: { contractId: string }) {
  const navigate = useNavigate();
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
  const isDraft = contract.status === 'DRAFT';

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
            <div className="flex flex-wrap justify-end gap-2">
              <Button asChild variant="outline">
                <Link to={`/app/contracts/${contract.id}/versions/new`}>
                  <FilePlus2 aria-hidden="true" />
                  Thêm phiên bản
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link to={`/app/contracts/${contract.id}/edit`}>
                  <Pencil aria-hidden="true" />
                  Chỉnh sửa
                </Link>
              </Button>
              <DeleteContractDialog
                contract={contract}
                onDeleted={() =>
                  void navigate('/app/contracts', { replace: true })
                }
              />
            </div>
          ) : undefined
        }
        description={`Mã ${contract.code} · Cập nhật ${formatDate(contract.updatedAt)}`}
        title={contract.title}
      />

      <div className="flex flex-wrap items-center gap-3">
        <ContractStatusBadge status={contract.status} />
        {!isDraft ? (
          <p className="text-muted-foreground text-sm">
            Backend chỉ cho phép sửa, xoá và tạo phiên bản khi hợp đồng còn là
            bản nháp.
          </p>
        ) : null}
      </div>

      <ContractWorkspaceNav contractId={contract.id} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(18rem,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Tổng quan hợp đồng</CardTitle>
            <CardDescription>
              Thông tin nghiệp vụ được trả về từ backend.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <DetailItem
              icon={UsersRound}
              label="Đối tác"
              value={contract.partner?.name ?? 'Chưa chọn đối tác'}
            />
            <DetailItem
              icon={CalendarDays}
              label="Ngày hiệu lực"
              value={formatDateOnly(contract.effectiveDate)}
            />
            <DetailItem
              icon={CalendarDays}
              label="Ngày hết hạn"
              value={formatDateOnly(contract.expiryDate)}
            />
            <DetailItem
              icon={FileClock}
              label="Ngày tạo"
              value={formatDate(contract.createdAt)}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Dữ liệu trực thuộc</CardTitle>
            <CardDescription>Số lượng do backend tổng hợp.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
            <Link
              className="bg-muted/60 hover:bg-accent flex items-center gap-3 rounded-lg p-4 transition-colors"
              to={`/app/contracts/${contract.id}/versions`}
            >
              <FileClock aria-hidden="true" className="text-primary size-5" />
              <span>
                <span className="block text-2xl font-semibold">
                  {contract.versionCount}
                </span>
                <span className="text-muted-foreground text-sm">Phiên bản</span>
              </span>
            </Link>
            <Link
              className="bg-muted/60 hover:bg-accent flex items-center gap-3 rounded-lg p-4 transition-colors"
              to={`/app/contracts/${contract.id}/appendices`}
            >
              <Files aria-hidden="true" className="text-primary size-5" />
              <span>
                <span className="block text-2xl font-semibold">
                  {contract.appendixCount}
                </span>
                <span className="text-muted-foreground text-sm">Phụ lục</span>
              </span>
            </Link>
          </CardContent>
        </Card>
      </div>

      {contract.extractedData !== null ? (
        <Card>
          <CardHeader>
            <CardTitle>Dữ liệu trích xuất</CardTitle>
            <CardDescription>
              Dữ liệu hiện có trong response của hợp đồng; frontend không tự tạo
              nội dung này.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="bg-muted max-h-96 overflow-auto rounded-lg p-4 text-xs">
              {JSON.stringify(contract.extractedData, null, 2)}
            </pre>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

interface DetailItemProps {
  icon: typeof CalendarDays;
  label: string;
  value: string;
}

function DetailItem({ icon: Icon, label, value }: DetailItemProps) {
  return (
    <div className="bg-muted/60 rounded-lg p-4">
      <p className="text-muted-foreground flex items-center gap-2 text-xs font-medium">
        <Icon aria-hidden="true" className="size-4" />
        {label}
      </p>
      <p className="mt-2 text-sm font-medium">{value}</p>
    </div>
  );
}

export function ContractDetailPage() {
  const { contractId } = useParams();
  return contractId ? (
    <ContractDetail contractId={contractId} />
  ) : (
    <ErrorState message="Đường dẫn hợp đồng không hợp lệ." />
  );
}
