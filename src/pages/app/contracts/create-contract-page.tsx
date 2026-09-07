import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

import { PageHeader } from '@/components/common/page-header';
import { Button } from '@/components/ui/button';
import { createContract } from '@/features/contracts/api/contract-api';
import { contractKeys } from '@/features/contracts/api/contract-keys';
import { ContractForm } from '@/features/contracts/components/contract-form';
import type { ContractFormValues } from '@/features/contracts/schemas/contract-schema';
import { toCreateContractPayload } from '@/features/contracts/utils/contract-mappers';
import { listPartners } from '@/features/partners/api/partner-api';
import { partnerKeys } from '@/features/partners/api/partner-keys';

const partnerParams = { page: 1, limit: 100 } as const;

export function CreateContractPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const partnersQuery = useQuery({
    queryKey: partnerKeys.list(partnerParams),
    queryFn: () => listPartners(partnerParams),
  });
  const createMutation = useMutation({ mutationFn: createContract });

  const handleSubmit = async (values: ContractFormValues) => {
    const contract = await createMutation.mutateAsync(
      toCreateContractPayload(values),
    );
    queryClient.setQueryData(contractKeys.detail(contract.id), contract);
    await queryClient.invalidateQueries({ queryKey: contractKeys.lists() });
    toast.success(`Đã tạo hợp đồng “${contract.code}”.`);
    await navigate(`/app/contracts/${contract.id}`, { replace: true });
  };

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost">
        <Link to="/app/contracts">
          <ArrowLeft aria-hidden="true" />
          Danh sách hợp đồng
        </Link>
      </Button>
      <PageHeader
        description="Bắt đầu với thông tin cơ bản; hợp đồng mới sẽ ở trạng thái bản nháp."
        title="Tạo hợp đồng"
      />
      <ContractForm
        cancelTo="/app/contracts"
        description="Sau khi tạo, bước tiếp theo là thêm phiên bản tài liệu và thiết lập người ký."
        mode="create"
        onSubmit={handleSubmit}
        partnerOptionsUnavailable={partnersQuery.isError}
        partners={partnersQuery.data?.data ?? []}
        submitLabel="Tạo hợp đồng"
        title="Thông tin hợp đồng"
      />
    </div>
  );
}
