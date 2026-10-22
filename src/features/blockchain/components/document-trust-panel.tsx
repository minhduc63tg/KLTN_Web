import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LoaderCircle, ShieldCheck } from 'lucide-react';
import { useState } from 'react';

import { OperationError } from '@/components/common/operation-error';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ApiError } from '@/lib/api/api-error';

import type {
  AnchorBatchResponse,
  AuthenticatedVerificationResponse,
  VerificationResult,
} from '../types/blockchain';
import { getAnchorBatch, releaseMissingAnchor } from '../api/blockchain-api';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { getBlockchainErrorMessage } from '../utils/blockchain-error-message';
import { getAnchorActionState } from '../utils/anchor-action-state';
import { normalizeVerificationResult } from '../utils/verification-result';
import { AnchorBatchResultCard } from './anchor-batch-result-card';
import { AnchorDocumentDialog } from './anchor-document-dialog';
import { VerificationResultCard } from './verification-result-card';
import { VerifyDocumentFileForm } from './verify-document-file-form';

interface DocumentTrustPanelProps {
  anchorDisabledReason?: string;
  anchorTargetId: string;
  documentLabel: string;
  loadCurrentAnchor: () => Promise<AnchorBatchResponse>;
  onAnchor: () => Promise<AnchorBatchResponse>;
  onVerifyFile: (file: File) => Promise<AuthenticatedVerificationResponse>;
  onVerifyStored: () => Promise<AuthenticatedVerificationResponse>;
}

export function DocumentTrustPanel({
  anchorDisabledReason,
  anchorTargetId,
  documentLabel,
  loadCurrentAnchor,
  onAnchor,
  onVerifyFile,
  onVerifyStored,
}: DocumentTrustPanelProps) {
  const queryClient = useQueryClient();
  const [verificationResult, setVerificationResult] =
    useState<VerificationResult | null>(null);
  const currentAnchorQuery = useQuery({
    queryKey: ['blockchain', 'current-anchor', anchorTargetId],
    queryFn: loadCurrentAnchor,
    retry: (failureCount, error) =>
      !(error instanceof ApiError && error.status === 404) && failureCount < 2,
  });

  const storedVerificationMutation = useMutation({
    mutationFn: onVerifyStored,
    onSuccess: (result) =>
      setVerificationResult(normalizeVerificationResult(result)),
  });
  const fileVerificationMutation = useMutation({
    mutationFn: onVerifyFile,
    onSuccess: (result) =>
      setVerificationResult(normalizeVerificationResult(result)),
  });
  const anchorMutation = useMutation({
    mutationFn: async () => {
      if (canRecoverMissingAnchor && displayedAnchorResult) {
        const released = await releaseMissingAnchor(displayedAnchorResult.id);
        queryClient.setQueryData(
          ['blockchain', 'current-anchor', anchorTargetId],
          released,
        );
        queryClient.setQueryData(
          ['blockchain', 'anchor-batch', released.id],
          released,
        );
      }
      return onAnchor();
    },
    onSuccess: (result) => {
      queryClient.setQueryData(
        ['blockchain', 'current-anchor', anchorTargetId],
        result,
      );
      void currentAnchorQuery.refetch();
      setVerificationResult(null);
      storedVerificationMutation.reset();
      fileVerificationMutation.reset();
    },
    onError: () => {
      void currentAnchorQuery.refetch();
    },
  });
  const anchorToPoll = currentAnchorQuery.data ?? null;
  const anchorStatusQuery = useQuery({
    queryKey: ['blockchain', 'anchor-batch', anchorToPoll?.id],
    queryFn: () => getAnchorBatch(anchorToPoll!.id),
    enabled:
      anchorToPoll?.isCurrentDeployment !== false &&
      (anchorToPoll?.status === 'PENDING' ||
        anchorToPoll?.status === 'SUBMITTED' ||
        (anchorToPoll?.status === 'CONFIRMED' &&
          Boolean(anchorToPoll.monitorUntil))),
    refetchInterval: (query) => {
      if (query.state.data?.isCurrentDeployment === false) return false;
      const status = query.state.data?.status ?? anchorToPoll?.status;
      if (status === 'PENDING' || status === 'SUBMITTED') return 3_000;
      const until =
        query.state.data?.monitorUntil ?? anchorToPoll?.monitorUntil;
      return status === 'CONFIRMED' && until && Date.parse(until) > Date.now()
        ? 60_000
        : false;
    },
  });
  const displayedAnchorResult =
    anchorStatusQuery.data &&
    anchorStatusQuery.dataUpdatedAt > currentAnchorQuery.dataUpdatedAt
      ? anchorStatusQuery.data
      : anchorToPoll;
  const anchorStateUnknown =
    currentAnchorQuery.isPending ||
    (currentAnchorQuery.isError &&
      !(
        currentAnchorQuery.error instanceof ApiError &&
        currentAnchorQuery.error.status === 404
      ));
  const {
    isHistoricalDeployment,
    canRecoverMissingAnchor,
    disabledReason: effectiveAnchorDisabledReason,
  } = getAnchorActionState(
    displayedAnchorResult,
    verificationResult,
    anchorStateUnknown,
    anchorDisabledReason,
  );
  const reanchorReason = isHistoricalDeployment
    ? 'Bản ghi cũ thuộc mạng/lần chạy node khác hoặc chưa xác định được lần chạy. Bạn đang yêu cầu tạo giao dịch mới trên node hiện tại, giữ nguyên file/chữ ký và lịch sử cũ. Thời điểm ghi nhận mới không khôi phục bằng chứng thời gian đã mất.'
    : canRecoverMissingAnchor
      ? 'Giao dịch cũ không còn tìm thấy. Sau khi kiểm tra lại RPC, hệ thống sẽ giữ lịch sử cũ, cho phép tạo giao dịch mới với thời điểm ghi nhận mới. Không khôi phục thời điểm của giao dịch đã mất.'
      : undefined;

  const storedVerificationError = storedVerificationMutation.error
    ? getBlockchainErrorMessage(storedVerificationMutation.error)
    : null;
  const isBusy =
    anchorMutation.isPending ||
    storedVerificationMutation.isPending ||
    fileVerificationMutation.isPending;

  return (
    <section className="space-y-6" aria-labelledby="document-trust-title">
      <Card className="border-primary/15 bg-primary/[0.035]">
        <CardHeader>
          <div className="flex items-start gap-3">
            <span className="bg-primary/10 text-primary ring-primary/10 flex size-10 shrink-0 items-center justify-center rounded-xl ring-1">
              <ShieldCheck aria-hidden="true" className="size-5" />
            </span>
            <div>
              <CardTitle id="document-trust-title">
                Xác thực và blockchain
              </CardTitle>
              <CardDescription className="mt-1">
                Ghi nhận {documentLabel} bằng hash đã lưu hoặc kiểm tra tính
                toàn vẹn với dữ liệu blockchain hiện tại.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-xl">
              <p className="text-sm font-semibold">Kiểm tra dữ liệu đã lưu</p>
              <p className="text-muted-foreground mt-1 text-xs leading-5">
                Đối chiếu hash tài liệu, Merkle proof, transaction receipt và
                root trong smart contract. Không cần tải file lên.
              </p>
            </div>
            <div className="flex flex-col items-stretch gap-2 sm:items-end">
              <Button
                disabled={isBusy}
                onClick={() => {
                  setVerificationResult(null);
                  fileVerificationMutation.reset();
                  storedVerificationMutation.reset();
                  storedVerificationMutation.mutate();
                }}
                type="button"
                variant="outline"
              >
                {storedVerificationMutation.isPending ? (
                  <LoaderCircle aria-hidden="true" className="animate-spin" />
                ) : (
                  <ShieldCheck aria-hidden="true" />
                )}
                {storedVerificationMutation.isPending
                  ? 'Đang xác minh…'
                  : 'Xác minh dữ liệu lưu'}
              </Button>
              <AnchorDocumentDialog
                reanchorReason={reanchorReason}
                disabled={
                  storedVerificationMutation.isPending ||
                  fileVerificationMutation.isPending
                }
                disabledReason={effectiveAnchorDisabledReason}
                documentLabel={documentLabel}
                isPending={anchorMutation.isPending}
                onAnchor={async () => {
                  await anchorMutation.mutateAsync();
                }}
              />
            </div>
          </div>
          <OperationError message={storedVerificationError} />
          {reanchorReason ? (
            <Alert>
              <AlertTitle>
                Cần ghi nhận mới để xác minh trên mạng hiện tại
              </AlertTitle>
              <AlertDescription>{reanchorReason}</AlertDescription>
            </Alert>
          ) : null}
          <OperationError
            message={
              currentAnchorQuery.isError &&
              !(
                currentAnchorQuery.error instanceof ApiError &&
                currentAnchorQuery.error.status === 404
              )
                ? getBlockchainErrorMessage(currentAnchorQuery.error)
                : null
            }
          />
        </CardContent>
      </Card>

      <VerifyDocumentFileForm
        disabled={
          anchorMutation.isPending || storedVerificationMutation.isPending
        }
        documentLabel={documentLabel}
        onFileChange={() => {
          fileVerificationMutation.reset();
          storedVerificationMutation.reset();
          setVerificationResult(null);
        }}
        onVerify={async (file) => {
          storedVerificationMutation.reset();
          setVerificationResult(null);
          await fileVerificationMutation.mutateAsync(file);
        }}
      />

      {displayedAnchorResult ? (
        <AnchorBatchResultCard
          result={displayedAnchorResult}
          evidenceMissing={canRecoverMissingAnchor}
        />
      ) : null}
      {verificationResult ? (
        <VerificationResultCard result={verificationResult} />
      ) : null}
    </section>
  );
}
