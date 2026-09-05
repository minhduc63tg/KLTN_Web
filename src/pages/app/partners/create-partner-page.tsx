import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

import { PageHeader } from '@/components/common/page-header';
import { Button } from '@/components/ui/button';
import { createPartner } from '@/features/partners/api/partner-api';
import { partnerKeys } from '@/features/partners/api/partner-keys';
import { PartnerForm } from '@/features/partners/components/partner-form';
import type { PartnerFormValues } from '@/features/partners/schemas/partner-schema';
import { toCreatePartnerPayload } from '@/features/partners/utils/partner-mappers';

export function CreatePartnerPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const createMutation = useMutation({ mutationFn: createPartner });

  const handleSubmit = async (values: PartnerFormValues) => {
    const partner = await createMutation.mutateAsync(
      toCreatePartnerPayload(values),
    );
    queryClient.setQueryData(partnerKeys.detail(partner.id), partner);
    await queryClient.invalidateQueries({ queryKey: partnerKeys.lists() });
    toast.success(`Đã tạo đối tác “${partner.name}”.`);
    await navigate(`/app/partners/${partner.id}`, { replace: true });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        actions={
          <Button asChild variant="ghost">
            <Link to="/app/partners">
              <ArrowLeft aria-hidden="true" />
              Danh sách đối tác
            </Link>
          </Button>
        }
        description="Chỉ tên đối tác là bắt buộc. Thông tin liên hệ có thể bổ sung sau."
        title="Thêm đối tác"
      />
      <PartnerForm
        cancelTo="/app/partners"
        description="Thông tin này sẽ được sử dụng để nhận diện đối tác trong các hợp đồng của bạn."
        onSubmit={handleSubmit}
        submitLabel="Tạo đối tác"
        title="Thông tin đối tác"
      />
    </div>
  );
}
