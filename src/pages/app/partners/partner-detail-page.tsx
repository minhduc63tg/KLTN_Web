import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Mail, MapPin, Pencil, Phone } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { ErrorState } from '@/components/common/error-state';
import { PageSkeleton } from '@/components/common/loading-state';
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
    return <PageSkeleton />;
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
      <PageHeader
        actions={
          <div className="flex flex-wrap justify-end gap-2">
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

      <Button asChild variant="ghost">
        <Link to="/app/partners">
          <ArrowLeft aria-hidden="true" />
          Danh sách đối tác
        </Link>
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Thông tin liên hệ</CardTitle>
          <CardDescription>
            Thông tin được lưu trong phạm vi tài khoản sở hữu đối tác.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="bg-muted/60 rounded-lg p-4">
            <p className="text-muted-foreground flex items-center gap-2 text-xs font-medium">
              <Mail aria-hidden="true" className="size-4" />
              Email
            </p>
            <p className="mt-2 text-sm font-medium break-all">
              {partner.email ?? 'Chưa cung cấp'}
            </p>
          </div>
          <div className="bg-muted/60 rounded-lg p-4">
            <p className="text-muted-foreground flex items-center gap-2 text-xs font-medium">
              <Phone aria-hidden="true" className="size-4" />
              Số điện thoại
            </p>
            <p className="mt-2 text-sm font-medium">
              {partner.phone ?? 'Chưa cung cấp'}
            </p>
          </div>
          <div className="bg-muted/60 rounded-lg p-4 sm:col-span-2">
            <p className="text-muted-foreground flex items-center gap-2 text-xs font-medium">
              <MapPin aria-hidden="true" className="size-4" />
              Địa chỉ
            </p>
            <p className="mt-2 text-sm font-medium whitespace-pre-wrap">
              {partner.address ?? 'Chưa cung cấp'}
            </p>
          </div>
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
