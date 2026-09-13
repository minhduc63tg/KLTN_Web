import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  CalendarDays,
  FileClock,
  FilePlus2,
  Files,
  LockKeyhole,
  Pencil,
  UsersRound,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { ErrorState } from '@/components/common/error-state';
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
import { getContract } from '@/features/contracts/api/contract-api';
import { contractKeys } from '@/features/contracts/api/contract-keys';
import { ContractStatusBadge } from '@/features/contracts/components/contract-status-badge';
import { ContractNextStepCard } from '@/features/contracts/components/contract-next-step-card';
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

  if (contractQuery.isPending) return <PageSkeleton variant="detail" />;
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
              <Button
                asChild
                variant={contract.versionCount === 0 ? 'default' : 'outline'}
              >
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
            Hợp đồng đã rời trạng thái bản nháp nên nội dung và phiên bản không
            thể thay đổi.
          </p>
        ) : null}
      </div>

      <ContractWorkspaceNav contractId={contract.id} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(18rem,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Tổng quan hợp đồng</CardTitle>
            <CardDescription>
              Các mốc thời gian và đối tác được liên kết với hợp đồng.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <MetadataGrid>
              <MetadataItem
                icon={UsersRound}
                label="Đối tác"
                value={contract.partner?.name ?? 'Chưa chọn đối tác'}
              />
              <MetadataItem
                icon={CalendarDays}
                label="Ngày hiệu lực"
                value={formatDateOnly(contract.effectiveDate)}
              />
              <MetadataItem
                icon={CalendarDays}
                label="Ngày hết hạn"
                value={formatDateOnly(contract.expiryDate)}
              />
              <MetadataItem
                icon={FileClock}
                label="Ngày tạo"
                value={formatDate(contract.createdAt)}
              />
              {contract.signingVersionId ? (
                <MetadataItem
                  className="sm:col-span-2"
                  icon={LockKeyhole}
                  label="Phiên bản ký đã cố định"
                  value={
                    <Link
                      className="text-primary font-semibold hover:underline"
                      to={`/app/contracts/${contract.id}/versions/${contract.signingVersionId}`}
                    >
                      Mở phiên bản dùng trong quy trình ký
                    </Link>
                  }
                />
              ) : null}
            </MetadataGrid>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <ContractNextStepCard contract={contract} />
          <Card>
            <CardHeader>
              <CardTitle>Thành phần hồ sơ</CardTitle>
              <CardDescription>
                Mở nhanh tài liệu và phụ lục của hợp đồng.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
              <Link
                className="bg-surface-subtle/70 border-border/60 hover:border-primary/20 hover:bg-accent flex items-center gap-3 rounded-xl border p-4 transition-colors"
                to={`/app/contracts/${contract.id}/versions`}
              >
                <FileClock aria-hidden="true" className="text-primary size-5" />
                <span>
                  <span className="block text-2xl font-semibold">
                    {contract.versionCount}
                  </span>
                  <span className="text-muted-foreground text-sm">
                    Phiên bản
                  </span>
                </span>
              </Link>
              <Link
                className="bg-surface-subtle/70 border-border/60 hover:border-primary/20 hover:bg-accent flex items-center gap-3 rounded-xl border p-4 transition-colors"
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
      </div>

      {contract.extractedData !== null ? (
        <Card>
          <CardHeader>
            <CardTitle>Dữ liệu trích xuất</CardTitle>
            <CardDescription>
              Nội dung cấu trúc đã được lưu cùng hợp đồng, hiển thị nguyên trạng
              để đối chiếu.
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

export function ContractDetailPage() {
  const { contractId } = useParams();
  return contractId ? (
    <ContractDetail contractId={contractId} />
  ) : (
    <ErrorState message="Đường dẫn hợp đồng không hợp lệ." />
  );
}
