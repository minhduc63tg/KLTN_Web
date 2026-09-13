import { Box, CheckCircle2, Clock3, Fuel, Hash } from 'lucide-react';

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

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="bg-success-soft text-success-foreground ring-success/10 flex size-10 shrink-0 items-center justify-center rounded-xl ring-1">
              <CheckCircle2 aria-hidden="true" className="size-5" />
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
        </MetadataGrid>

        <CopyableValue label="Merkle root" value={result.merkleRoot} />
        {result.txHash ? (
          <CopyableValue label="Transaction hash" value={result.txHash} />
        ) : null}
      </CardContent>
    </Card>
  );
}
