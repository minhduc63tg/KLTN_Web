import {
  AlertTriangle,
  Box,
  CheckCircle2,
  Clock3,
  Fuel,
  Hash,
  Network,
} from 'lucide-react';

import { CopyableValue } from '@/components/common/copyable-value';
import { MetadataGrid, MetadataItem } from '@/components/common/metadata-grid';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { formatDateTime } from '@/lib/formatters/date';

import type { AnchorBatchResponse } from '../types/blockchain';
import {
  getAnchoringStrategyLabel,
  getAnchorStatusPresentation,
} from '../utils/blockchain-status';

export function AnchorBatchResultCard({
  result,
}: {
  result: AnchorBatchResponse;
}) {
  const status = getAnchorStatusPresentation(result.status);
  const StatusIcon =
    result.status === 'CONFIRMED'
      ? CheckCircle2
      : result.status === 'FAILED'
        ? AlertTriangle
        : Clock3;
  const statusIconClass =
    result.status === 'CONFIRMED'
      ? 'bg-success-soft text-success-foreground ring-success/10'
      : result.status === 'FAILED'
        ? 'bg-destructive/10 text-destructive ring-destructive/10'
        : 'bg-primary/10 text-primary ring-primary/10';

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span
              className={`${statusIconClass} flex size-10 shrink-0 items-center justify-center rounded-xl ring-1`}
            >
              <StatusIcon aria-hidden="true" className="size-5" />
            </span>
            <div>
              <CardTitle>Kết quả ghi nhận blockchain</CardTitle>
              <CardDescription className="mt-1">
                {status.description}
              </CardDescription>
            </div>
          </div>
          <Badge variant={status.variant}>{status.label}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <MetadataGrid>
          <MetadataItem
            icon={Hash}
            label="Chiến lược"
            value={getAnchoringStrategyLabel(result.strategy)}
          />
          <MetadataItem
            icon={Box}
            label="Số block"
            value={result.blockNumber ?? 'Chưa ghi nhận'}
          />
          <MetadataItem
            icon={Fuel}
            label="Gas đã dùng"
            value={result.gasUsed ?? 'Chưa ghi nhận'}
          />
          <MetadataItem
            icon={Clock3}
            label="Thời điểm xác nhận"
            value={
              result.confirmedAt
                ? formatDateTime(result.confirmedAt)
                : 'Chưa xác nhận'
            }
          />
          <MetadataItem
            icon={Network}
            label="Mạng / Chain ID"
            value={
              result.networkKey && result.chainId
                ? `${result.networkKey} / ${result.chainId}`
                : 'Chưa ghi nhận'
            }
          />
          <MetadataItem
            icon={Clock3}
            label="Confirmations"
            value={`${result.observedConfirmations}/${result.requiredConfirmations}`}
          />
        </MetadataGrid>

        <CopyableValue label="Merkle root" value={result.merkleRoot} />
        {result.txHash ? (
          <CopyableValue label="Transaction hash" value={result.txHash} />
        ) : null}
        {result.contractAddress ? (
          <CopyableValue
            label="Contract registry"
            value={result.contractAddress}
          />
        ) : null}
        {result.errorMessage ? (
          <p className="text-destructive text-sm" role="alert">
            {result.failureCode ? `${result.failureCode}: ` : ''}
            {result.errorMessage}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
