import { zodResolver } from '@hookform/resolvers/zod';
import { Building2, ContactRound, LoaderCircle, Save } from 'lucide-react';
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
import { Textarea } from '@/components/ui/textarea';
import { FormApiError } from '@/features/auth/components/form-api-error';

import {
  partnerSchema,
  type PartnerFormValues,
} from '../schemas/partner-schema';
import { getPartnerErrorMessage } from '../utils/partner-error-message';

interface PartnerFormProps {
  title: string;
  description: string;
  submitLabel: string;
  cancelTo: string;
  defaultValues?: PartnerFormValues;
  onSubmit: (values: PartnerFormValues) => Promise<void>;
}

const emptyValues: PartnerFormValues = {
  name: '',
  email: '',
  phone: '',
  address: '',
};

export function PartnerForm({
  title,
  description,
  submitLabel,
  cancelTo,
  defaultValues = emptyValues,
  onSubmit,
}: PartnerFormProps) {
  const form = useForm<PartnerFormValues>({
    resolver: zodResolver(partnerSchema),
    defaultValues,
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    form.clearErrors('root');

    try {
      await onSubmit(values);
    } catch (error) {
      form.setError('root', {
        message: getPartnerErrorMessage(
          error,
          'Không thể lưu thông tin đối tác. Vui lòng thử lại.',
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
          id="partner-form"
          noValidate
          onSubmit={handleSubmit}
        >
          <FormApiError message={form.formState.errors.root?.message} />

          <FormSection
            description="Tên này sẽ xuất hiện trong danh sách và khi liên kết với hợp đồng."
            icon={Building2}
            title="Thông tin chính"
          >
            <FormField
              error={form.formState.errors.name?.message}
              id="partner-name"
              label="Tên đối tác"
            >
              <Input
                aria-describedby={
                  form.formState.errors.name ? 'partner-name-error' : undefined
                }
                aria-invalid={Boolean(form.formState.errors.name)}
                autoComplete="organization"
                id="partner-name"
                placeholder="Công ty TNHH Ví dụ"
                {...form.register('name')}
              />
            </FormField>
          </FormSection>

          <FormSection
            description="Thông tin liên hệ không bắt buộc và có thể cập nhật bất cứ lúc nào."
            icon={ContactRound}
            title="Liên hệ"
          >
            <div className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField
                  error={form.formState.errors.email?.message}
                  hint="Không bắt buộc"
                  id="partner-email"
                  label="Email"
                >
                  <Input
                    aria-describedby={
                      form.formState.errors.email
                        ? 'partner-email-error'
                        : 'partner-email-hint'
                    }
                    aria-invalid={Boolean(form.formState.errors.email)}
                    autoComplete="email"
                    id="partner-email"
                    inputMode="email"
                    placeholder="contact@example.com"
                    {...form.register('email')}
                  />
                </FormField>

                <FormField
                  error={form.formState.errors.phone?.message}
                  hint="Không bắt buộc"
                  id="partner-phone"
                  label="Số điện thoại"
                >
                  <Input
                    aria-describedby={
                      form.formState.errors.phone
                        ? 'partner-phone-error'
                        : 'partner-phone-hint'
                    }
                    aria-invalid={Boolean(form.formState.errors.phone)}
                    autoComplete="tel"
                    id="partner-phone"
                    inputMode="tel"
                    placeholder="+84901234567"
                    {...form.register('phone')}
                  />
                </FormField>
              </div>

              <FormField
                error={form.formState.errors.address?.message}
                hint="Không bắt buộc, tối đa 500 ký tự"
                id="partner-address"
                label="Địa chỉ"
              >
                <Textarea
                  aria-describedby={
                    form.formState.errors.address
                      ? 'partner-address-error'
                      : 'partner-address-hint'
                  }
                  aria-invalid={Boolean(form.formState.errors.address)}
                  autoComplete="street-address"
                  id="partner-address"
                  placeholder="Địa chỉ liên hệ của đối tác"
                  {...form.register('address')}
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
          form="partner-form"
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
