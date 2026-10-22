import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LoaderCircle, QrCode } from 'lucide-react';
import { useId } from 'react';

import { OperationError } from '@/components/common/operation-error';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { VerificationTargetType } from '@/features/blockchain/types/blockchain';
import { formatDateTime } from '@/lib/formatters/date';
import {
  ensureQrPublication,
  getQrPublication,
  revokeQrPublication,
  rotateQrPublication,
} from '../api/qr-api';
import { qrKeys } from '../api/qr-keys';
import { getQrErrorMessage } from '../utils/qr-error-message';
import { toQrCardResult } from '../utils/qr-publication';
import {
  IssuePublicVerificationDialog,
  type QrPublicationAction,
} from './issue-public-verification-dialog';
import { PublicVerificationQrCard } from './public-verification-qr-card';

export function PublicVerificationPanel({
  documentLabel,
  targetType,
  targetId,
}: {
  documentLabel: string;
  targetType: VerificationTargetType;
  targetId: string;
}) {
  const titleId = useId();
  const queryClient = useQueryClient();
  const queryKey = qrKeys.publication(targetType, targetId);
  const publicationQuery = useQuery({
    queryKey,
    queryFn: () => getQrPublication(targetType, targetId),
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
    retry: false,
  });
  const mutation = useMutation({
    mutationFn: async ({
      action,
      revision,
    }: {
      action: QrPublicationAction;
      revision: number | null;
    }) => {
      if (
        action === 'REVOKE' ||
        action === 'ROTATE' ||
        action === 'REPUBLISH'
      ) {
        if (revision === null) throw new Error('Missing publication revision.');
        return action === 'REVOKE'
          ? revokeQrPublication(targetType, targetId, revision)
          : rotateQrPublication(targetType, targetId, revision);
      }
      await ensureQrPublication(targetType, targetId);
      return getQrPublication(targetType, targetId);
    },
    onSuccess: async (publication) => {
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData(queryKey, publication);
      // Do not reuse a public result already cached before rotation/revocation.
      await queryClient.invalidateQueries({
        queryKey: [...qrKeys.all, 'public'],
      });
    },
    onError: () => {
      void publicationQuery.refetch();
    },
  });
  const publication = publicationQuery.data;
  const qrResult = publication ? toQrCardResult(publication) : null;
  const disabled = mutation.isPending || publicationQuery.isFetching;
  const actionButton = (action: QrPublicationAction) => (
    <IssuePublicVerificationDialog
      key={targetType + targetId + action}
      action={action}
      documentLabel={documentLabel}
      revision={publication?.revision ?? null}
      isPending={disabled}
      onConfirm={async (revision) => {
        await mutation.mutateAsync({ action, revision });
      }}
    />
  );

  return (
    <section className="space-y-6" aria-labelledby={titleId}>
      <Card className="border-info/20 bg-info-soft/30">
        <CardHeader>
          <div className="flex items-start gap-3">
            <span className="bg-info-soft text-info-foreground ring-info/10 flex size-10 shrink-0 items-center justify-center rounded-xl ring-1">
              <QrCode aria-hidden="true" className="size-5" />
            </span>
            <div>
              <CardTitle id={titleId}>Xác minh công khai bằng QR</CardTitle>
              <CardDescription className="mt-1">
                Quản lý QR của {documentLabel}. Người có liên kết có thể xác
                minh mà không cần tài khoản.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {publicationQuery.isPending ? (
            <p className="flex items-center gap-2 text-sm" role="status">
              <LoaderCircle
                aria-hidden="true"
                className="size-4 animate-spin"
              />
              Đang tải trạng thái QR…
            </p>
          ) : null}
          {publicationQuery.isError ? (
            <div className="space-y-3">
              <OperationError
                message={getQrErrorMessage(publicationQuery.error)}
              />
              <Button
                variant="outline"
                disabled={publicationQuery.isFetching}
                onClick={() => {
                  void publicationQuery.refetch();
                }}
              >
                Tải lại trạng thái QR
              </Button>
            </div>
          ) : publication ? (
            <>
              <Badge
                variant={
                  publication.status === 'ACTIVE' ? 'success' : 'outline'
                }
              >
                {publication.status === 'ACTIVE'
                  ? 'Đang công khai'
                  : publication.status === 'REVOKED'
                    ? 'Đã thu hồi'
                    : 'Chưa phát hành'}
              </Badge>
              {publication.status === 'NOT_ISSUED' ? (
                <Alert>
                  <AlertTitle>Chưa có QR công khai</AlertTitle>
                  <AlertDescription>
                    Chỉ phát hành cho tài liệu có anchor đã xác nhận. Sau khi
                    phát hành, quay lại trang sẽ hiển thị cùng QR; xem hoặc tải
                    lại không thay mã.
                  </AlertDescription>
                </Alert>
              ) : publication.status === 'REVOKED' ? (
                <Alert>
                  <AlertTitle>Đã ngừng xác minh qua QR</AlertTitle>
                  <AlertDescription>
                    Thu hồi lúc{' '}
                    {publication.revokedAt
                      ? formatDateTime(publication.revokedAt)
                      : '—'}
                    . Các liên kết cũ không còn dùng được. File, chữ ký và bằng
                    chứng blockchain vẫn được giữ; hợp đồng không bị hủy.
                  </AlertDescription>
                </Alert>
              ) : (
                <Alert>
                  <AlertTitle>
                    {qrResult
                      ? 'QR ổn định, không tự hết hạn'
                      : 'QR cũ vẫn hoạt động'}
                  </AlertTitle>
                  <AlertDescription>
                    {qrResult
                      ? 'Bạn có thể tải lại cùng ảnh QR bên dưới. Chỉ “Thay mã QR” hoặc “Thu hồi QR” mới làm liên kết cũ mất hiệu lực.'
                      : 'Mã phát hành trước bản cập nhật chỉ còn hash nên không thể dựng lại QR. Chọn “Tạo bản QR để xem lại” để có liên kết ổn định; mã cũ vẫn hoạt động.'}
                    {qrResult && publication.legacyLinkActive
                      ? ' Liên kết cũ trước bản cập nhật cũng đang được giữ hoạt động.'
                      : ''}
                  </AlertDescription>
                </Alert>
              )}
              <div className="flex flex-wrap justify-end gap-2">
                {publication.status === 'NOT_ISSUED' ? (
                  actionButton('ISSUE')
                ) : publication.status === 'REVOKED' ? (
                  actionButton('REPUBLISH')
                ) : (
                  <>
                    {!qrResult ? actionButton('UPGRADE') : null}
                    {actionButton('ROTATE')}
                    {actionButton('REVOKE')}
                  </>
                )}
              </div>
            </>
          ) : null}
        </CardContent>
      </Card>
      {!publicationQuery.isError && qrResult ? (
        <PublicVerificationQrCard result={qrResult} />
      ) : null}
    </section>
  );
}
