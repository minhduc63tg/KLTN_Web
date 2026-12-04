import { CopyableValue } from '@/components/common/copyable-value';
import { MetadataGrid, MetadataItem } from '@/components/common/metadata-grid';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { formatDateTime } from '@/lib/formatters/date';
import type { AnchorOperation } from '../api/anchor-operations-api';
import { getAnchorStatusPresentation } from '../utils/blockchain-status';
import { getAnchorOperationsMessage } from '../utils/anchor-operations-message';

export function AnchorOperationCard({
  operation,
  busy,
  maxRebroadcastAttempts,
  onAction,
}: {
  operation: AnchorOperation;
  busy: boolean;
  maxRebroadcastAttempts: number;
  onAction: (id: string, action: 'check' | 'rebroadcast') => void;
}) {
  const { batch } = operation;
  const status = getAnchorStatusPresentation(batch.status);
  const unidentified =
    !batch.chainId ||
    !batch.contractAddress ||
    (batch.chainId === '31337' && !batch.chainInstanceId);
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <CardTitle className="min-w-0 break-words">
            {operation.documentLabel ?? 'Bản ghi chưa có thông tin tài liệu'}
          </CardTitle>
          <div className="flex flex-wrap gap-2">
            <Badge
              variant={
                batch.isCurrentDeployment === false ? 'warning' : status.variant
              }
            >
              {batch.status === 'CONFIRMED' &&
              batch.isCurrentDeployment === false
                ? 'Xác nhận lưu trong lịch sử'
                : status.label}
            </Badge>
            {operation.needsAttention ? (
              <Badge variant="warning">Cần kiểm tra</Badge>
            ) : null}
            {batch.isCurrentDeployment === false ? (
              <Badge variant="outline">
                {unidentified
                  ? 'Chưa xác định mạng/lần chạy'
                  : 'Mạng/lần chạy node khác'}
              </Badge>
            ) : null}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {batch.isCurrentDeployment === false ? (
          <p className="text-muted-foreground text-sm" role="status">
            {unidentified
              ? 'Bản ghi cũ thiếu thông tin nhận diện mạng hoặc lần chạy Hardhat. Trạng thái lưu trong database không xác nhận bằng chứng trên node hiện tại.'
              : 'Bản ghi thuộc mạng hoặc lần chạy node khác. Không gửi lại giao dịch cũ trên node hiện tại; chủ hồ sơ có thể xác nhận ghi nhận mới, giữ nguyên lịch sử.'}
          </p>
        ) : null}
        {batch.failureCode || batch.errorMessage ? (
          <div
            className="bg-warning-soft rounded-lg border p-3 text-sm"
            role="status"
          >
            <p>{getAnchorOperationsMessage(batch.failureCode)}</p>
            <p className="mt-1 font-mono text-xs break-all">
              {batch.failureCode ?? 'RPC_CHECK_UNAVAILABLE'}
            </p>
          </div>
        ) : null}
        <MetadataGrid>
          <MetadataItem
            label="Mạng / Chain ID"
            value={`${batch.networkKey ?? 'Chưa rõ'} / ${batch.chainId ?? '—'}`}
          />
          <MetadataItem
            label="Nonce · Số xác nhận"
            value={`${batch.walletNonce ?? '—'} · ${batch.observedConfirmations}/${batch.requiredConfirmations}`}
          />
          <MetadataItem
            label="Tạo bản ghi"
            value={formatDateTime(batch.createdAt)}
          />
          <MetadataItem
            label="Kiểm tra gần nhất"
            value={
              batch.lastCheckedAt
                ? formatDateTime(batch.lastCheckedAt)
                : 'Chưa kiểm tra'
            }
          />
          <MetadataItem
            label="Gửi lại cùng hash"
            value={`${batch.rebroadcastAttempts ?? 0}/${maxRebroadcastAttempts}`}
          />
          <MetadataItem
            label="Theo dõi sau xác nhận đến"
            value={
              batch.monitorUntil
                ? formatDateTime(batch.monitorUntil)
                : 'Chưa bắt đầu'
            }
          />
        </MetadataGrid>
        <div className="flex flex-wrap gap-2">
          <Button
            disabled={busy || !operation.canCheck}
            onClick={() => onAction(batch.id, 'check')}
            variant="outline"
          >
            {busy ? 'Đang xử lý…' : 'Kiểm tra lại (không gửi giao dịch)'}
          </Button>
          {operation.canRebroadcast ? (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button disabled={busy}>Gửi lại cùng giao dịch</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Gửi lại giao dịch đã lưu?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Áp dụng cho {operation.documentLabel ?? batch.id}. Hệ thống
                    sẽ kiểm tra lại rồi chỉ gửi nguyên giao dịch đã ký: cùng
                    hash, nonce và phí. Không tạo anchor mới, không tự tăng phí;
                    gửi lại có thể không giải quyết được phí quá thấp hoặc nonce
                    trước bị kẹt.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Để sau</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => onAction(batch.id, 'rebroadcast')}
                  >
                    Kiểm tra và gửi lại
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          ) : null}
        </div>
        {batch.status === 'FAILED' ? (
          <p className="text-muted-foreground text-sm">
            Không thể đổi thủ công thành “đã xác nhận”. Chủ hồ sơ cần xem nguyên
            nhân trước khi thử ghi nhận mới.
          </p>
        ) : null}
        <details className="rounded-lg border p-3">
          <summary className="cursor-pointer text-sm font-medium">
            Thông tin kỹ thuật và lịch sử
          </summary>
          <div className="mt-4 space-y-3">
            <CopyableValue label="Mã bản ghi" value={batch.id} />
            {batch.chainInstanceId ? (
              <CopyableValue
                label="Mã lần chạy Hardhat"
                value={batch.chainInstanceId}
              />
            ) : null}
            {batch.txHash ? (
              <CopyableValue
                label="Transaction hash hiện tại"
                value={batch.txHash}
              />
            ) : null}
            <CopyableValue label="Merkle root" value={batch.merkleRoot} />
            {batch.executorAddress ? (
              <CopyableValue
                label="Ví thực thi"
                value={batch.executorAddress}
              />
            ) : null}
            {batch.contractAddress ? (
              <CopyableValue label="Registry" value={batch.contractAddress} />
            ) : null}
            <p className="text-muted-foreground text-sm">
              Số lần kiểm tra: {batch.reconciliationAttempts} · Mất dấu liên
              tiếp: {batch.missingChecks ?? 0} · Reorg: {batch.reorgCount ?? 0}
            </p>
            <p className="text-muted-foreground text-sm">
              Kiểm tra tiếp:{' '}
              {!batch.isCurrentDeployment
                ? 'Không theo dõi trên node hiện tại'
                : batch.nextCheckAt
                  ? formatDateTime(batch.nextCheckAt)
                  : 'Không có lịch kiểm tra'}
            </p>
            {batch.transactionHistory?.map((entry, index) => (
              <div
                className="space-y-2 rounded-lg border p-3"
                key={`${entry.at}-${index}`}
              >
                <p className="text-sm">
                  {entry.kind === 'REPLACED'
                    ? 'Thay thế giao dịch'
                    : entry.kind === 'REORG'
                      ? 'Thay đổi bằng chứng block'
                      : 'Đã lưu giao dịch trước khi gửi'}{' '}
                  · {formatDateTime(entry.at)}
                </p>
                {entry.txHash ? (
                  <CopyableValue
                    label="Hash được ghi nhận"
                    value={entry.txHash}
                  />
                ) : null}
                {entry.replacementTxHash ? (
                  <CopyableValue
                    label="Hash thay thế"
                    value={entry.replacementTxHash}
                  />
                ) : null}
                {entry.blockHash ? (
                  <CopyableValue
                    label="Block hash trước đó"
                    value={entry.blockHash}
                  />
                ) : null}
              </div>
            ))}
          </div>
        </details>
      </CardContent>
    </Card>
  );
}
