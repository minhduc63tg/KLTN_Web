import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { KeyRound, LoaderCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

import { FormField } from '@/components/common/form-field';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { changePassword } from '@/features/auth/api/auth-api';
import { useAuth } from '@/features/auth/hooks/use-auth';
import {
  changePasswordSchema,
  type ChangePasswordFormValues,
} from '@/features/auth/schemas/auth-schemas';
import { getAuthErrorMessage } from '@/features/auth/utils/auth-error-message';

import { FormApiError } from './form-api-error';
import { PasswordInput } from './password-input';

export function ChangePasswordForm() {
  const navigate = useNavigate();
  const { endSession } = useAuth();
  const form = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmNewPassword: '',
    },
  });
  const passwordMutation = useMutation({ mutationFn: changePassword });

  const handleSubmit = form.handleSubmit(async (values) => {
    form.clearErrors('root');

    try {
      await passwordMutation.mutateAsync({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      endSession();
      toast.success('Đã đổi mật khẩu. Vui lòng đăng nhập lại.');
      await navigate('/login', { replace: true });
    } catch (error) {
      form.setError('root', {
        message: getAuthErrorMessage(
          error,
          'Không thể đổi mật khẩu. Vui lòng thử lại.',
        ),
      });
    }
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Đổi mật khẩu</CardTitle>
        <CardDescription>
          Đổi mật khẩu sẽ thu hồi toàn bộ phiên đăng nhập hiện có.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-5"
          id="change-password-form"
          noValidate
          onSubmit={handleSubmit}
        >
          <FormApiError message={form.formState.errors.root?.message} />

          <Alert>
            <KeyRound aria-hidden="true" className="size-4" />
            <AlertTitle>Sau khi đổi mật khẩu</AlertTitle>
            <AlertDescription>
              Tất cả phiên trên mọi thiết bị sẽ kết thúc. Bạn cần đăng nhập lại
              bằng mật khẩu mới.
            </AlertDescription>
          </Alert>

          <FormField
            error={form.formState.errors.currentPassword?.message}
            id="current-password"
            label="Mật khẩu hiện tại"
          >
            <PasswordInput
              aria-describedby={
                form.formState.errors.currentPassword
                  ? 'current-password-error'
                  : undefined
              }
              aria-invalid={Boolean(form.formState.errors.currentPassword)}
              autoComplete="current-password"
              id="current-password"
              {...form.register('currentPassword')}
            />
          </FormField>

          <FormField
            error={form.formState.errors.newPassword?.message}
            hint="Từ 12 đến 128 ký tự."
            id="new-password"
            label="Mật khẩu mới"
          >
            <PasswordInput
              aria-describedby={
                form.formState.errors.newPassword
                  ? 'new-password-error'
                  : 'new-password-hint'
              }
              aria-invalid={Boolean(form.formState.errors.newPassword)}
              autoComplete="new-password"
              id="new-password"
              {...form.register('newPassword')}
            />
          </FormField>

          <FormField
            error={form.formState.errors.confirmNewPassword?.message}
            id="confirm-new-password"
            label="Xác nhận mật khẩu mới"
          >
            <PasswordInput
              aria-describedby={
                form.formState.errors.confirmNewPassword
                  ? 'confirm-new-password-error'
                  : undefined
              }
              aria-invalid={Boolean(form.formState.errors.confirmNewPassword)}
              autoComplete="new-password"
              id="confirm-new-password"
              {...form.register('confirmNewPassword')}
            />
          </FormField>
        </form>
      </CardContent>
      <CardFooter className="justify-end">
        <Button
          className="w-full sm:w-auto"
          disabled={passwordMutation.isPending}
          form="change-password-form"
          type="submit"
        >
          {passwordMutation.isPending ? (
            <LoaderCircle aria-hidden="true" className="animate-spin" />
          ) : (
            <KeyRound aria-hidden="true" />
          )}
          {passwordMutation.isPending ? 'Đang cập nhật…' : 'Đổi mật khẩu'}
        </Button>
      </CardFooter>
    </Card>
  );
}
