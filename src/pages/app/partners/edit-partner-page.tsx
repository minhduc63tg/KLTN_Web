import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';

import { ErrorState } from '@/components/common/error-state';
import { PageSkeleton } from '@/components/common/loading-state';
import { PageHeader } from '@/components/common/page-header';
import { Button } from '@/components/ui/button';
import { getPartner, updatePartner } from '@/features/partners/api/partner-api';
import { partnerKeys } from '@/features/partners/api/partner-keys';
import { PartnerForm } from '@/features/partners/components/partner-form';
import type { PartnerFormValues } from '@/features/partners/schemas/partner-schema';
import { getPartnerErrorMessage } from '@/features/partners/utils/partner-error-message';
import { toUpdatePartnerPayload } from '@/features/partners/utils/partner-mappers';

function EditPartner({ partnerId }: { partnerId: string }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const partnerQuery = useQuery({
    queryKey: partnerKeys.detail(partnerId),
    queryFn: () => getPartner(partnerId),
  });
  const updateMutation = useMutation({
    mutationFn: async (input: { values: PartnerFormValues }) => {
      if (!partnerQuery.data) {
        throw new Error('Partner data is unavailable.');
      }

      const payload = toUpdatePartnerPayload(input.values, partnerQuery.data);
      return payload ? await updatePartner(partnerId, payload) : null;
    },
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

  const handleSubmit = async (values: PartnerFormValues) => {
    const updatedPartner = await updateMutation.mutateAsync({ values });

    if (!updatedPartner) {
      toast.info('Không có thông tin đối tác nào thay đổi.');
      return;
    }

    queryClient.setQueryData(partnerKeys.detail(partner.id), updatedPartner);
    await queryClient.invalidateQueries({ queryKey: partnerKeys.lists() });
    toast.success(`Đã cập nhật đối tác “${updatedPartner.name}”.`);
    await navigate(`/app/partners/${partner.id}`, { replace: true });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        actions={
          <Button asChild variant="ghost">
            <Link to={`/app/partners/${partner.id}`}>
              <ArrowLeft aria-hidden="true" />
              Chi tiết đối tác
            </Link>
          </Button>
        }
        description="Các trường liên hệ để trống sẽ được xoá khỏi hồ sơ đối tác."
        title={`Chỉnh sửa ${partner.name}`}
      />
      <PartnerForm
        cancelTo={`/app/partners/${partner.id}`}
        defaultValues={{
          name: partner.name,
          email: partner.email ?? '',
          phone: partner.phone ?? '',
          address: partner.address ?? '',
        }}
        description="Backend vẫn là nguồn xác thực cuối cùng cho mọi thay đổi."
        onSubmit={handleSubmit}
        submitLabel="Lưu thay đổi"
        title="Thông tin đối tác"
      />
    </div>
  );
}

export function EditPartnerPage() {
  const { partnerId } = useParams();

  if (!partnerId) {
    return <ErrorState message="Đường dẫn đối tác không hợp lệ." />;
  }

  return <EditPartner partnerId={partnerId} />;
}
