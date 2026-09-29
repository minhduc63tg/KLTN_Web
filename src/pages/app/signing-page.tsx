import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CircleAlert, Clock3, FileCheck2, Files } from 'lucide-react';
import { toast } from 'sonner';

import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { PageSkeleton } from '@/components/common/loading-state';
import { PageHeader } from '@/components/common/page-header';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { appendixKeys } from '@/features/appendices/api/appendix-keys';
import { contractKeys } from '@/features/contracts/api/contract-keys';
import {
  listMySigningAssignments,
  signAsRegistered,
} from '@/features/signers/api/signer-api';
import { signerKeys } from '@/features/signers/api/signer-keys';
import { SigningAssignmentList } from '@/features/signers/components/signing-assignment-list';
import type { SignDocumentFormValues } from '@/features/signers/schemas/sign-document-schema';
import type { SigningAssignment } from '@/features/signers/types/signer';
import { getSignerErrorMessage } from '@/features/signers/utils/signer-error-message';
import {
  canSignAsRegistered,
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
}

function SummaryCard({ label, value, icon: Icon }: SummaryCardProps) {
  return (
    <Card className="border-border/80 overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.03),0_8px_24px_rgba(15,23,42,0.025)]">
      <CardHeader className="flex-row items-center justify-between gap-3 pb-2">
        <CardTitle className="text-muted-foreground text-sm font-medium">
          {label}
        </CardTitle>
        <span className="bg-primary/10 text-primary ring-primary/10 flex size-9 items-center justify-center rounded-xl ring-1">
          <Icon aria-hidden="true" className="size-4" />
        </span>
      </CardHeader>
      <CardContent>
        <p className="text-3xl font-semibold tracking-tight">{value}</p>
      </CardContent>
    </Card>
  );
}

export function SigningPage() {
  const queryClient = useQueryClient();
  const assignmentsQuery = useQuery({
    queryKey: signerKeys.mine(),
    queryFn: listMySigningAssignments,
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

  const assignments = prioritizeSigningAssignments(assignmentsQuery.data);
  const pendingCount = assignments.filter(canSignAsRegistered).length;
  const signedCount = assignments.filter(
    (assignment) => assignment.status === 'SIGNED',
  ).length;

  const handleSign = async (
    signer: SigningAssignment,
    values: SignDocumentFormValues,
  ) => {
    const updatedSigner = await signMutation.mutateAsync({ signer, values });
    const document = getSignerDocumentReference(updatedSigner);

    queryClient.setQueryData<SigningAssignment[]>(
      signerKeys.mine(),
      (current) =>
        current?.map((item) =>
          item.id === updatedSigner.id
            ? { ...item, ...updatedSigner, canSign: false }
            : item,
        ),
    );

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
              Danh sách hiện hiển thị mã định danh của hợp đồng hoặc phụ lục.
              Tên, mã nghiệp vụ và file tài liệu sẽ xuất hiện khi hệ thống cung
              cấp đầy đủ thông tin.
            </AlertDescription>
          </div>
        </div>
      </Alert>

      <div className="grid gap-4 sm:grid-cols-3">
        <SummaryCard
          icon={Files}
          label="Tổng lượt ký"
          value={assignments.length}
        />
        <SummaryCard icon={Clock3} label="Đang chờ ký" value={pendingCount} />
        <SummaryCard icon={FileCheck2} label="Đã ký" value={signedCount} />
      </div>

      {assignments.length === 0 ? (
        <EmptyState
          description="Hiện chưa có lượt ký nào được giao cho tài khoản của bạn."
          icon={FileCheck2}
          title="Không có tài liệu cần ký"
        />
      ) : (
        <SigningAssignmentList assignments={assignments} onSign={handleSign} />
      )}
    </div>
  );
}
