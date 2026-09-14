import { FileText, Files, Hash, Layers3 } from 'lucide-react';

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

export function PublicDocumentMetadataCard({
  result,
}: {
  result: PublicVerificationResponse;
}) {
  const targetLabel =
    result.targetType === 'CONTRACT_VERSION' ? 'Phiên bản hợp đồng' : 'Phụ lục';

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
          <Badge variant="info">{targetLabel}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <MetadataGrid>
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
                ? 'Không áp dụng cho phụ lục'
                : `Phiên bản ${result.versionNumber}`
            }
          />
          <MetadataItem
            icon={Hash}
            label="Loại kết quả"
            value="Đối chiếu blockchain công khai"
          />
        </MetadataGrid>
      </CardContent>
    </Card>
  );
}
