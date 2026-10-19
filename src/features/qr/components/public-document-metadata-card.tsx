import { FileText, Files, Hash, Layers3, QrCode } from 'lucide-react';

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

import type { PublicVerificationResponse } from '../types/qr';
import {
  getVerificationPresentation,
  getVerificationTargetLabel,
} from '@/features/blockchain/utils/verification-result';

export function PublicDocumentMetadataCard({
  code,
  result,
}: {
  code: string;
  result: PublicVerificationResponse;
}) {
  const targetLabel = getVerificationTargetLabel(result.targetType);
  const presentation = getVerificationPresentation(result);
  const statusLabel = presentation.badgeLabel;

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle>{result.title}</CardTitle>
            <CardDescription className="mt-1">
              Metadata công khai dùng để nhận diện tài liệu trước khi xem kết
              quả xác minh.
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="info">{targetLabel}</Badge>
            <Badge
              variant={
                result.verified
                  ? 'success'
                  : presentation.tone === 'warning'
                    ? 'warning'
                    : 'destructive'
              }
            >
              {statusLabel}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <MetadataGrid>
          <MetadataItem icon={QrCode} label="Mã xác minh" value={code} />
          <MetadataItem
            icon={Files}
            label="Mã hợp đồng"
            value={result.contractCode}
          />
          <MetadataItem
            icon={FileText}
            label="Mã tài liệu"
            value={result.documentCode}
          />
          <MetadataItem
            icon={Layers3}
            label="Phiên bản"
            value={
              result.versionNumber === null
                ? result.targetType === 'FINAL_ARTIFACT'
                  ? 'PDF kết quả ký phụ lục'
                  : 'Không áp dụng cho phụ lục'
                : `Phiên bản ${result.versionNumber}`
            }
          />
          <MetadataItem
            icon={Hash}
            label="Loại kết quả"
            value="Đối chiếu blockchain công khai"
          />
        </MetadataGrid>
        <CopyableValue label="Mã xác minh" value={code} />
        <CopyableValue
          label={
            result.targetType === 'FINAL_ARTIFACT'
              ? 'SHA-256 PDF cuối đã lưu'
              : 'SHA-256 tài liệu gốc đã lưu'
          }
          value={result.fileHash}
        />
      </CardContent>
    </Card>
  );
}
