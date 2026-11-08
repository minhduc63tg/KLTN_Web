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
import {
  signerRoleSuggestions,
  type SignerSuggestion,
} from '../utils/signer-suggestions';

interface SignerFormProps {
  onSubmit: (values: SignerFormValues) => Promise<void>;
  /** Optional one-click prefill, such as the contract's partner. Never submitted automatically. */
  suggestion?: SignerSuggestion | null;
}

const emptyValues: SignerFormValues = {
  fullName: '',
  email: '',
  signerRole: '',
};

export function SignerForm({ onSubmit, suggestion = null }: SignerFormProps) {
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

  const applySuggestion = () => {
    if (!suggestion) return;
    form.reset(suggestion.values);
    form.setFocus('fullName');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Thêm người ký</CardTitle>
        <CardDescription>
          Nếu email đã có tài khoản, người đó nhận lượt ký trực tiếp. Nếu chưa,
          bạn sẽ nhận một liên kết mời dành cho khách.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {suggestion ? (
          <div className="bg-surface-subtle/70 border-border/70 flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 text-sm">
              <p className="font-medium">
                {suggestion.source} của hợp đồng: {suggestion.name}
              </p>
              <p className="text-muted-foreground break-all">
                {suggestion.email}
              </p>
              <p className="text-muted-foreground mt-1 text-xs leading-5">
                Người ký phải là cá nhân có thẩm quyền ký. Hãy kiểm tra lại họ
                tên trước khi thêm; hệ thống không tự thêm đối tác vào danh sách
                người ký.
              </p>
            </div>
            <Button
              onClick={applySuggestion}
              size="sm"
              type="button"
              variant="outline"
            >
              <UserPlus aria-hidden="true" />
              Điền vào form
            </Button>
          </div>
        ) : null}
        <form
          className="grid gap-4 lg:grid-cols-3"
          noValidate
          onSubmit={handleSubmit}
        >
          {form.formState.errors.root?.message ? (
            <div className="lg:col-span-3">
              <FormApiError message={form.formState.errors.root.message} />
            </div>
          ) : null}
          <FormField
            error={form.formState.errors.fullName?.message}
            hint="Họ tên đúng như trong hợp đồng."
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
            hint="Dùng để gửi lời mời hoặc liên kết với tài khoản."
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
            hint="Không bắt buộc. Chọn gợi ý hoặc tự nhập."
            id="signer-role"
            label="Vai trò ký"
          >
            <Input
              aria-invalid={Boolean(form.formState.errors.signerRole)}
              autoComplete="off"
              id="signer-role"
              list="signer-role-suggestions"
              maxLength={100}
              placeholder="Ví dụ: Bên B"
              {...form.register('signerRole')}
            />
            <datalist id="signer-role-suggestions">
              {signerRoleSuggestions.map((role) => (
                <option key={role} value={role} />
              ))}
            </datalist>
          </FormField>
          <div className="flex justify-end lg:col-span-3">
            <Button
              className="w-full sm:w-auto"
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
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
