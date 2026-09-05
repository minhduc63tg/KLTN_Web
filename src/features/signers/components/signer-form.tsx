import { zodResolver } from '@hookform/resolvers/zod';
import { LoaderCircle, UserPlus } from 'lucide-react';
import { useForm } from 'react-hook-form';

import { FormField } from '@/components/common/form-field';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { FormApiError } from '@/features/auth/components/form-api-error';

import { signerSchema, type SignerFormValues } from '../schemas/signer-schema';
import { getSignerErrorMessage } from '../utils/signer-error-message';

interface SignerFormProps {
  onSubmit: (values: SignerFormValues) => Promise<void>;
}

const emptyValues: SignerFormValues = {
  fullName: '',
  email: '',
  signerRole: '',
};

export function SignerForm({ onSubmit }: SignerFormProps) {
  const form = useForm<SignerFormValues>({
    resolver: zodResolver(signerSchema),
    defaultValues: emptyValues,
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    form.clearErrors('root');
    try {
      await onSubmit(values);
      form.reset(emptyValues);
    } catch (error) {
      form.setError('root', {
        message: getSignerErrorMessage(
          error,
          'Không thể thêm người ký. Vui lòng thử lại.',
        ),
      });
    }
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Thêm người ký</CardTitle>
        <CardDescription>
          Backend tự liên kết tài khoản đã đăng ký bằng email chuẩn hoá. Email
          chưa có tài khoản sẽ nhận invitation token dành cho khách.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="grid gap-4 lg:grid-cols-[minmax(12rem,1fr)_minmax(14rem,1fr)_minmax(10rem,0.8fr)_auto] lg:items-start"
          noValidate
          onSubmit={handleSubmit}
        >
          {form.formState.errors.root?.message ? (
            <div className="lg:col-span-4">
              <FormApiError message={form.formState.errors.root.message} />
            </div>
          ) : null}
          <FormField
            error={form.formState.errors.fullName?.message}
            id="signer-full-name"
            label="Họ tên"
          >
            <Input
              aria-invalid={Boolean(form.formState.errors.fullName)}
              autoComplete="name"
              id="signer-full-name"
              maxLength={255}
              placeholder="Nguyễn Văn A"
              {...form.register('fullName')}
            />
          </FormField>
          <FormField
            error={form.formState.errors.email?.message}
            id="signer-email"
            label="Email"
          >
            <Input
              aria-invalid={Boolean(form.formState.errors.email)}
              autoComplete="email"
              id="signer-email"
              maxLength={320}
              placeholder="signer@example.com"
              type="email"
              {...form.register('email')}
            />
          </FormField>
          <FormField
            error={form.formState.errors.signerRole?.message}
            hint="Không bắt buộc"
            id="signer-role"
            label="Vai trò ký"
          >
            <Input
              aria-invalid={Boolean(form.formState.errors.signerRole)}
              id="signer-role"
              maxLength={100}
              placeholder="Đại diện pháp luật"
              {...form.register('signerRole')}
            />
          </FormField>
          <Button
            className="w-full lg:mt-7 lg:w-auto"
            disabled={form.formState.isSubmitting}
            type="submit"
          >
            {form.formState.isSubmitting ? (
              <LoaderCircle aria-hidden="true" className="animate-spin" />
            ) : (
              <UserPlus aria-hidden="true" />
            )}
            {form.formState.isSubmitting ? 'Đang thêm…' : 'Thêm người ký'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
