import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, FileCheck2, LoaderCircle, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

import { CopyableValue } from '@/components/common/copyable-value';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { FinalizationStatus } from '@/features/contracts/types/contract';
import { appendixKeys } from '@/features/appendices/api/appendix-keys';
import { contractKeys } from '@/features/contracts/api/contract-keys';
import { ApiError } from '@/lib/api/api-error';
import { formatDateTime } from '@/lib/formatters/date';

import {
  generateFinalArtifact,
  getFinalArtifact,
  type FinalArtifactTarget,
} from '../api/final-artifact-api';
import { finalArtifactKeys } from '../api/final-artifact-keys';
import { PADES_FORMAT_VERSION } from '../types/final-artifact';
import { DemoRootCertificateHelp } from '@/features/blockchain/components/demo-root-certificate-help';
import { FinalArtifactVerificationPanel } from './final-artifact-verification-panel';
import { GuestDocumentDeliveryButton } from '@/features/guest-documents/components/guest-document-delivery-button';

interface FinalArtifactCardProps {
  documentId: string;
  documentLabel: string;
  finalizationAttempts: number;
  finalizationError: string | null;
  finalizationStatus: FinalizationStatus;
  targetType: FinalArtifactTarget;
}

export function FinalArtifactCard(props: FinalArtifactCardProps) {
  const queryClient = useQueryClient();
  const queryKey = finalArtifactKeys.detail(props.targetType, props.documentId);
  const artifactQuery = useQuery({
    queryKey,
    queryFn: () => getFinalArtifact(props.targetType, props.documentId),
    enabled: props.finalizationStatus !== 'NOT_STARTED',
    refetchInterval: (query) => (query.state.data ? false : 5_000),
    retry: false,
  });
  const artifact =
    artifactQuery.error instanceof ApiError &&
    artifactQuery.error.status === 404
      ? undefined
      : artifactQuery.data;
  const isPades = artifact?.formatVersion === PADES_FORMAT_VERSION;
  const generation = useMutation({
    mutationFn: () => generateFinalArtifact(props.targetType, props.documentId),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKey, data);
      toast.success('PDF ký cuối đã sẵn sàng.');
    },
    onError: () => toast.error('Không thể tạo PDF ký cuối. Vui lòng thử lại.'),
    onSettled: async () => {
      await queryClient.invalidateQueries({
        queryKey:
          props.targetType === 'contract'
            ? contractKeys.detail(props.documentId)
            : appendixKeys.detail(props.documentId),
      });
    },
  });

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-start gap-3">
            <span className="bg-primary/10 text-primary flex size-10 items-center justify-center rounded-xl">
              <FileCheck2 aria-hidden="true" className="size-5" />
            </span>
            <div>
              <CardTitle>
                {isPades ? 'PDF đã ký số' : 'Gói PDF bằng chứng ký'}
              </CardTitle>
              <CardDescription>
                {isPades
                  ? `PDF của ${props.documentLabel} mang chữ ký số của từng người ký.`
                  : `Tài liệu nguồn cùng hồ sơ bằng chứng ký của ${props.documentLabel}.`}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {isPades ? (
            <Alert className="border-info/30 bg-info-soft/30">
              <AlertTitle>Chữ ký số dùng chứng thư do CA nội bộ cấp</AlertTitle>
              <AlertDescription>
                Mỗi người ký thêm một chữ ký số PAdES (kèm dấu thời gian) vào ô
                ký trên trang người ký của mình ngay khi ký. Chữ ký sau được nối
                tiếp nên chữ ký trước vẫn hợp lệ, và mọi chỉnh sửa sau khi ký
                đều bị phát hiện. Chứng thư do CA nội bộ của hệ thống cấp, không
                phải tổ chức chứng thực được cấp phép. File nguồn nguyên byte
                được đính kèm trong PDF để đối chiếu hash.
              </AlertDescription>
            </Alert>
          ) : artifact ? (
            <Alert className="border-info/30 bg-info-soft/30">
              <AlertTitle>Phạm vi của chữ ký điện tử</AlertTitle>
              <AlertDescription>
                Hệ thống ghi nhận ảnh chữ ký, danh tính/phương thức xác thực,
                thời điểm và hash ở các trang bằng chứng riêng; không chèn chữ
                ký vào một tọa độ trên tài liệu và không tạo chữ ký số PAdES
                bằng chứng thư số. File nguồn nguyên byte cũng được đính kèm
                trong PDF để đối chiếu hash.
              </AlertDescription>
            </Alert>
          ) : null}
          {artifact ? (
            <>
              <Alert>
                <AlertTitle>Đã hoàn tất</AlertTitle>
                <AlertDescription>
                  Tạo lúc {formatDateTime(artifact.generatedAt)} ·{' '}
                  {artifact.evidence.length} người ký.
                </AlertDescription>
              </Alert>
              <CopyableValue
                label="SHA-256 tài liệu nguồn"
                value={artifact.sourceFileHash}
              />
              <CopyableValue
                label="SHA-256 PDF cuối"
                value={artifact.fileHash}
              />
              <CopyableValue
                label="SHA-256 bằng chứng"
                value={artifact.evidenceHash}
              />
              <div className="space-y-2">
                <p className="text-sm font-medium">
                  {isPades ? 'Người ký và chứng thư số' : 'Bằng chứng người ký'}
                </p>
                <div className="divide-border overflow-hidden rounded-xl border">
                  {artifact.evidence.map((evidence) => (
                    <div
                      className="space-y-1 px-3 py-2.5 text-sm"
                      key={evidence.id}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-medium">{evidence.fullName}</span>
                        <span className="text-muted-foreground">
                          {formatDateTime(evidence.signedAt)}
                        </span>
                      </div>
                      <p className="text-muted-foreground">
                        {evidence.email}
                        {evidence.signerRole ? ` · ${evidence.signerRole}` : ''}
                        {' · '}
                        {evidence.authorizationMethod === 'GUEST_OTP'
                          ? 'Khách xác thực OTP'
                          : 'Tài khoản đăng nhập'}
                      </p>
                      {evidence.certificateSerial ? (
                        <p className="text-muted-foreground text-xs break-all">
                          Chứng thư số: {evidence.certificateSerial}
                          {evidence.padesLevel
                            ? ` · PAdES ${evidence.padesLevel}`
                            : ''}
                          {evidence.timestampAt
                            ? ` · Dấu thời gian ${formatDateTime(evidence.timestampAt)}`
                            : ''}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
              <Button asChild>
                <a href={artifact.fileUrl} rel="noreferrer" target="_blank">
                  <Download aria-hidden="true" />
                  Xem hoặc tải PDF cuối
                </a>
              </Button>
              <GuestDocumentDeliveryButton
                key={artifact.id}
                artifactId={artifact.id}
              />
              {isPades ? <DemoRootCertificateHelp /> : null}
            </>
          ) : (
            <>
              <Alert
                className={
                  props.finalizationStatus === 'FAILED'
                    ? 'border-destructive/30 bg-destructive/10'
                    : undefined
                }
              >
                <AlertTitle>
                  {props.finalizationStatus === 'FAILED'
                    ? 'Tạo PDF cuối thất bại'
                    : 'PDF cuối đang được tạo'}
                </AlertTitle>
                <AlertDescription>
                  {props.finalizationError ??
                    'Hệ thống sẽ tạo PDF sau khi tất cả người ký hoàn tất.'}
                  {props.finalizationAttempts > 0
                    ? ` Đã thử ${props.finalizationAttempts} lần.`
                    : ''}
                </AlertDescription>
              </Alert>
              {props.finalizationStatus === 'FAILED' ? (
                <Button
                  disabled={generation.isPending}
                  onClick={() => generation.mutate()}
                  variant="outline"
                >
                  {generation.isPending ? (
                    <LoaderCircle aria-hidden="true" className="animate-spin" />
                  ) : (
                    <RefreshCw aria-hidden="true" />
                  )}
                  Tạo lại PDF cuối
                </Button>
              ) : null}
            </>
          )}
        </CardContent>
      </Card>
      {artifact ? (
        <FinalArtifactVerificationPanel
          key={artifact.id}
          artifactId={artifact.id}
        />
      ) : null}
    </div>
  );
}
