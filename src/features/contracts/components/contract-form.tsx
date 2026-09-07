import { zodResolver } from '@hookform/resolvers/zod';
import { Building2, CalendarRange, LoaderCircle, Save } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';

import { FormField } from '@/components/common/form-field';
import { FormSection } from '@/components/common/form-section';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { FormApiError } from '@/features/auth/components/form-api-error';

import {
  contractSchema,
  type ContractFormValues,
} from '../schemas/contract-schema';
import type { ContractPartner } from '../types/contract';
import { getContractErrorMessage } from '../utils/contract-error-message';

interface ContractFormProps {
  mode: 'create' | 'edit';
  title: string;
  description: string;
  submitLabel: string;
  cancelTo: string;
  partners: ContractPartner[];
  partnerOptionsUnavailable?: boolean;
  defaultValues?: ContractFormValues;
  onSubmit: (values: ContractFormValues) => Promise<void>;
}

const emptyValues: ContractFormValues = {
  code: '',
  title: '',
  partnerId: '',
  effectiveDate: '',
  expiryDate: '',
};

export function ContractForm({
  mode,
  title,
  description,
  submitLabel,
  cancelTo,
  partners,
  partnerOptionsUnavailable = false,
  defaultValues = emptyValues,
  onSubmit,
}: ContractFormProps) {
  const form = useForm<ContractFormValues>({
    resolver: zodResolver(contractSchema),
    defaultValues,
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    form.clearErrors('root');
    try {
      await onSubmit(values);
    } catch (error) {
      form.setError('root', {
        message: getContractErrorMessage(
          error,
          'Không thể lưu hợp đồng. Vui lòng thử lại.',
        ),
      });
    }
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-5"
          id="contract-form"
          noValidate
          onSubmit={handleSubmit}
        >
          <FormApiError message={form.formState.errors.root?.message} />

          <FormSection
            description="Thông tin giúp nhận diện và tìm kiếm hợp đồng trong không gian làm việc."
            icon={Building2}
            title="Thông tin chính"
          >
            <div className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField
                  error={form.formState.errors.code?.message}
                  hint={
                    mode === 'create'
                      ? 'Mã được chuẩn hoá thành chữ hoa và không thể sửa sau khi tạo.'
                      : 'Mã hợp đồng không thể thay đổi.'
                  }
                  id="contract-code"
                  label="Mã hợp đồng"
                >
                  <Input
                    aria-describedby={
                      form.formState.errors.code
                        ? 'contract-code-error'
                        : 'contract-code-hint'
                    }
                    aria-invalid={Boolean(form.formState.errors.code)}
                    autoCapitalize="characters"
                    id="contract-code"
                    maxLength={100}
                    placeholder="CTR-2026-001"
                    readOnly={mode === 'edit'}
                    {...form.register('code')}
                  />
                </FormField>

                <FormField
                  error={form.formState.errors.partnerId?.message}
                  hint={
                    partnerOptionsUnavailable
                      ? 'Không tải được danh sách đối tác; bạn vẫn có thể lưu mà không chọn đối tác.'
                      : 'Không bắt buộc. Hiển thị tối đa 100 đối tác gần nhất.'
                  }
                  id="contract-partner"
                  label="Đối tác"
                >
                  <Select id="contract-partner" {...form.register('partnerId')}>
                    <option value="">Không chọn đối tác</option>
                    {partners.map((partner) => (
                      <option key={partner.id} value={partner.id}>
                        {partner.name}
                        {partner.email ? ` — ${partner.email}` : ''}
                      </option>
                    ))}
                  </Select>
                </FormField>
              </div>

              <FormField
                error={form.formState.errors.title?.message}
                id="contract-title"
                label="Tên hợp đồng"
              >
                <Input
                  aria-describedby={
                    form.formState.errors.title
                      ? 'contract-title-error'
                      : undefined
                  }
                  aria-invalid={Boolean(form.formState.errors.title)}
                  id="contract-title"
                  maxLength={500}
                  placeholder="Hợp đồng cung cấp dịch vụ"
                  {...form.register('title')}
                />
              </FormField>
            </div>
          </FormSection>

          <FormSection
            description="Có thể bổ sung sau; ngày hết hạn phải sau hoặc trùng ngày hiệu lực."
            icon={CalendarRange}
            title="Thời hạn hợp đồng"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                error={form.formState.errors.effectiveDate?.message}
                hint="Không bắt buộc"
                id="contract-effective-date"
                label="Ngày hiệu lực"
              >
                <Input
                  aria-invalid={Boolean(form.formState.errors.effectiveDate)}
                  id="contract-effective-date"
                  type="date"
                  {...form.register('effectiveDate')}
                />
              </FormField>
              <FormField
                error={form.formState.errors.expiryDate?.message}
                hint="Không bắt buộc"
                id="contract-expiry-date"
                label="Ngày hết hạn"
              >
                <Input
                  aria-invalid={Boolean(form.formState.errors.expiryDate)}
                  id="contract-expiry-date"
                  type="date"
                  {...form.register('expiryDate')}
                />
              </FormField>
            </div>
          </FormSection>
        </form>
      </CardContent>
      <CardFooter className="bg-card/95 border-border/70 sticky bottom-0 z-10 flex-col-reverse gap-3 border-t py-4 backdrop-blur sm:static sm:flex-row sm:justify-end sm:border-t-0 sm:py-0 sm:backdrop-blur-none">
        <Button asChild className="w-full sm:w-auto" variant="outline">
          <Link to={cancelTo}>Huỷ</Link>
        </Button>
        <Button
          className="w-full sm:w-auto"
          disabled={form.formState.isSubmitting}
          form="contract-form"
          type="submit"
        >
          {form.formState.isSubmitting ? (
            <LoaderCircle aria-hidden="true" className="animate-spin" />
          ) : (
            <Save aria-hidden="true" />
          )}
          {form.formState.isSubmitting ? 'Đang lưu…' : submitLabel}
        </Button>
      </CardFooter>
    </Card>
  );
}
