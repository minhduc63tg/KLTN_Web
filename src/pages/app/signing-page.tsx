import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CircleAlert, Clock3, FileCheck2, Files } from 'lucide-react';
import { toast } from 'sonner';
import { useState } from 'react';

import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { PageSkeleton } from '@/components/common/loading-state';
import { PageHeader } from '@/components/common/page-header';
import { Pagination } from '@/components/common/pagination';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { appendixKeys } from '@/features/appendices/api/appendix-keys';
import { contractKeys } from '@/features/contracts/api/contract-keys';
import {
  listMySigningAssignments,
  getMySigningAssignmentSummary,
  signAsRegistered,
  declineAsRegistered,
} from '@/features/signers/api/signer-api';
import { signerKeys } from '@/features/signers/api/signer-keys';
import { SigningAssignmentList } from '@/features/signers/components/signing-assignment-list';
import type { SignDocumentFormValues } from '@/features/signers/schemas/sign-document-schema';
import type { SigningAssignment } from '@/features/signers/types/signer';
import { toneIconBoxClass, type StatusTone } from '@/lib/status-tone';
import { cn } from '@/lib/utils';
import { getSignerErrorMessage } from '@/features/signers/utils/signer-error-message';
import {
  getSignerDocumentReference,
  prioritizeSigningAssignments,
} from '@/features/signers/utils/signing-assignment';

interface SignRequest {
  signer: SigningAssignment;
  values: SignDocumentFormValues;
}

interface SummaryCardProps {
  label: string;
  value: number;
  icon: typeof Files;
  tone: StatusTone;
  highlight?: boolean;
}

function SummaryCard({
  label,
  value,
  icon: Icon,
  tone,
  highlight = false,
}: SummaryCardProps) {
  return (
    <Card
      className={cn(
        'border-border/80 overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.03),0_8px_24px_rgba(15,23,42,0.025)]',
        highlight && 'border-warning/45 bg-warning-soft/30',
      )}
    >
      <CardHeader className="flex-row items-center justify-between gap-3 pb-2">
        <CardTitle className="text-muted-foreground text-sm font-medium">
          {label}
        </CardTitle>
        <span
          className={cn(
            'flex size-9 items-center justify-center rounded-xl ring-1',
            toneIconBoxClass[tone],
          )}
        >
          <Icon aria-hidden="true" className="size-4" />
        </span>
      </CardHeader>
      <CardContent>
        <p
          className={cn(
            'text-3xl font-semibold tracking-tight',
            highlight && 'text-warning-foreground',
          )}
        >
          {value}
        </p>
      </CardContent>
    </Card>
  );
}

export function SigningPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const listParams = { page, limit: 10 } as const;
  const assignmentsQuery = useQuery({
    queryKey: signerKeys.mineList(listParams),
    queryFn: () => listMySigningAssignments(listParams),
    refetchInterval: 30_000,
  });
  const summaryQuery = useQuery({
    queryKey: signerKeys.mineSummary(),
    queryFn: getMySigningAssignmentSummary,
    refetchInterval: 30_000,
  });
  const signMutation = useMutation({
    mutationFn: ({ signer, values }: SignRequest) =>
      signAsRegistered(signer.id, {
        signature: values.signature,
        consent: true,
      }),
  });

  if (assignmentsQuery.isPending) return <PageSkeleton />;
  if (assignmentsQuery.isError) {
    return (
      <ErrorState
        message={getSignerErrorMessage(
          assignmentsQuery.error,
          'Không thể tải danh sách tài liệu cần ký.',
        )}
        onRetry={() => void assignmentsQuery.refetch()}
      />
    );
  }

  const assignments = prioritizeSigningAssignments(assignmentsQuery.data.data);
  const pendingCount = summaryQuery.data?.pending ?? 0;
  const signedCount = summaryQuery.data?.signed ?? 0;

  const handleSign = async (
    signer: SigningAssignment,
    values: SignDocumentFormValues,
  ) => {
    const updatedSigner = await signMutation.mutateAsync({ signer, values });
    const document = getSignerDocumentReference(updatedSigner);

    const refreshes = [
      queryClient.invalidateQueries({ queryKey: signerKeys.mine() }),
      queryClient.invalidateQueries({
        queryKey: signerKeys.document(document.type, document.documentId),
      }),
    ];

    if (document.type === 'appendix') {
      refreshes.push(
        queryClient.invalidateQueries({
          queryKey: appendixKeys.detail(document.documentId),
        }),
        queryClient.invalidateQueries({
          queryKey: appendixKeys.contractLists(updatedSigner.contractId),
        }),
      );
    } else {
      refreshes.push(
        queryClient.invalidateQueries({
          queryKey: contractKeys.detail(updatedSigner.contractId),
        }),
        queryClient.invalidateQueries({ queryKey: contractKeys.lists() }),
      );
    }

    await Promise.all(refreshes);
    toast.success(`Đã ký ${document.label.toLowerCase()} thành công.`);
  };

  const handleDecline = async (signer: SigningAssignment, reason: string) => {
    await declineAsRegistered(signer.id, reason);
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: signerKeys.all }),
      queryClient.invalidateQueries({ queryKey: contractKeys.all }),
      queryClient.invalidateQueries({ queryKey: appendixKeys.all }),
      queryClient.invalidateQueries({ queryKey: ['audit-logs'] }),
    ]);
    toast.success('Đã ghi nhận từ chối. Yêu cầu ký này đã kết thúc.');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        description="Xem các lượt ký được giao cho bạn và ưu tiên xử lý những tài liệu đang chờ xác nhận."
        title="Tài liệu cần ký"
      />

      <Alert>
        <div className="flex items-start gap-3">
          <CircleAlert
            aria-hidden="true"
            className="text-primary mt-0.5 size-4 shrink-0"
          />
          <div>
            <AlertTitle>Thông tin hiển thị</AlertTitle>
            <AlertDescription>
              Mỗi lượt ký hiển thị mã, tên, phiên bản và hash của tài liệu đã
              được đóng băng. Hãy đối chiếu các thông tin này trước khi ký.
            </AlertDescription>
          </div>
        </div>
      </Alert>

      <div className="grid gap-4 sm:grid-cols-3">
        <SummaryCard
          icon={Files}
          label="Tổng lượt ký"
          tone="primary"
          value={summaryQuery.data?.total ?? assignmentsQuery.data.total}
        />
        <SummaryCard
          highlight={pendingCount > 0}
          icon={Clock3}
          label="Đang chờ ký"
          tone="warning"
          value={pendingCount}
        />
        <SummaryCard
          icon={FileCheck2}
          label="Đã ký"
          tone="success"
          value={signedCount}
        />
      </div>

      {assignments.length === 0 ? (
        <EmptyState
          description="Hiện chưa có lượt ký nào được giao cho tài khoản của bạn."
          icon={FileCheck2}
          title="Không có tài liệu cần ký"
        />
      ) : (
        <div className="space-y-4">
          <SigningAssignmentList
            assignments={assignments}
            onDecline={handleDecline}
            onSign={handleSign}
          />
          <Pagination
            itemLabel="lượt ký"
            onPageChange={setPage}
            page={assignmentsQuery.data.page}
            total={assignmentsQuery.data.total}
            totalPages={assignmentsQuery.data.totalPages}
          />
        </div>
      )}
    </div>
  );
}
