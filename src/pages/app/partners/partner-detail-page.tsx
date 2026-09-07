import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  FilePlus2,
  Mail,
  MapPin,
  Pencil,
  Phone,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { ErrorState } from '@/components/common/error-state';
import { PageSkeleton } from '@/components/common/loading-state';
import { MetadataGrid, MetadataItem } from '@/components/common/metadata-grid';
import { PageHeader } from '@/components/common/page-header';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { getPartner } from '@/features/partners/api/partner-api';
import { partnerKeys } from '@/features/partners/api/partner-keys';
import { DeletePartnerDialog } from '@/features/partners/components/delete-partner-dialog';
import { getPartnerErrorMessage } from '@/features/partners/utils/partner-error-message';
import { formatDate } from '@/lib/formatters/date';

function PartnerDetail({ partnerId }: { partnerId: string }) {
  const navigate = useNavigate();
  const partnerQuery = useQuery({
    queryKey: partnerKeys.detail(partnerId),
    queryFn: () => getPartner(partnerId),
  });

  if (partnerQuery.isPending) {
    return <PageSkeleton variant="detail" />;
  }

  if (partnerQuery.isError) {
    return (
      <ErrorState
        message={getPartnerErrorMessage(
          partnerQuery.error,
          'Không thể tải thông tin đối tác.',
        )}
        onRetry={() => void partnerQuery.refetch()}
      />
    );
  }

  const partner = partnerQuery.data;

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost">
        <Link to="/app/partners">
          <ArrowLeft aria-hidden="true" />
          Danh sách đối tác
        </Link>
      </Button>

      <PageHeader
        actions={
          <div className="flex flex-wrap justify-end gap-2">
            <Button asChild>
              <Link to="/app/contracts/new">
                <FilePlus2 aria-hidden="true" />
                Tạo hợp đồng
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to={`/app/partners/${partner.id}/edit`}>
                <Pencil aria-hidden="true" />
                Chỉnh sửa
              </Link>
            </Button>
            <DeletePartnerDialog
              onDeleted={() =>
                void navigate('/app/partners', { replace: true })
              }
              partner={partner}
            />
          </div>
        }
        description={`Cập nhật lần cuối ${formatDate(partner.updatedAt)}`}
        title={partner.name}
      />

      <Card>
        <CardHeader>
          <CardTitle>Thông tin liên hệ</CardTitle>
          <CardDescription>
            Các kênh liên hệ được sử dụng khi làm việc với đối tác này.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <MetadataGrid>
            <MetadataItem
              className="[&_dd]:break-all"
              icon={Mail}
              label="Email"
              value={partner.email ?? 'Chưa cung cấp'}
            />
            <MetadataItem
              icon={Phone}
              label="Số điện thoại"
              value={partner.phone ?? 'Chưa cung cấp'}
            />
            <MetadataItem
              className="sm:col-span-2 [&_dd]:whitespace-pre-wrap"
              icon={MapPin}
              label="Địa chỉ"
              value={partner.address ?? 'Chưa cung cấp'}
            />
          </MetadataGrid>
        </CardContent>
      </Card>
    </div>
  );
}

export function PartnerDetailPage() {
  const { partnerId } = useParams();

  if (!partnerId) {
    return <ErrorState message="Đường dẫn đối tác không hợp lệ." />;
  }

  return <PartnerDetail partnerId={partnerId} />;
}
