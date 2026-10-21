import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { LoaderCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { FormField } from '@/components/common/form-field';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from '@/components/ui/card';
import { resetPassword } from '@/features/auth/api/password-reset-api';
import { FormApiError } from '@/features/auth/components/form-api-error';
import { PasswordInput } from '@/features/auth/components/password-input';
import { useAuth } from '@/features/auth/hooks/use-auth';
import {
  readPasswordResetToken,
  resetPasswordSchema,
  type ResetPasswordValues,
} from '@/features/auth/schemas/password-reset-schema';
import { getAuthErrorMessage } from '@/features/auth/utils/auth-error-message';

export function ResetPasswordPage() {
  const [token, setToken] = useState(() =>
    readPasswordResetToken(window.location.hash),
  );
  const { endSession } = useAuth();
  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: '', confirmPassword: '' },
  });
  const mutation = useMutation({ mutationFn: resetPassword });
  useEffect(() => {
    // Keep recovery secrets out of history/referrers; never persist them in browser storage.
    window.history.replaceState(
      window.history.state,
      '',
      window.location.pathname + window.location.search,
    );
  }, []);
  const submit = form.handleSubmit(async (values) => {
    if (!token) return;
    form.clearErrors('root');
    try {
      await mutation.mutateAsync({ token, newPassword: values.newPassword });
      form.reset();
      setToken(null);
      endSession();
    } catch (error) {
      form.setError('root', {
        message: getAuthErrorMessage(
          error,
          'Không thể đặt lại mật khẩu. Vui lòng thử lại hoặc yêu cầu liên kết mới.',
        ),
      });
    }
  });
  return (
    <Card>
      <CardHeader>
        <h1 className="text-2xl font-semibold">Đặt lại mật khẩu</h1>
        <CardDescription>
          Mật khẩu từ 12–128 ký tự. Khi thành công, mọi phiên đăng nhập cũ sẽ bị
          thu hồi; bạn cần đăng nhập lại.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {mutation.isSuccess ? (
          <Alert role="status">
            <AlertTitle>Đã đổi mật khẩu</AlertTitle>
            <AlertDescription>
              Liên kết đã được sử dụng. Hãy đăng nhập bằng mật khẩu mới.
            </AlertDescription>
          </Alert>
        ) : !token ? (
          <Alert role="alert">
            <AlertTitle>Thiếu hoặc sai liên kết khôi phục</AlertTitle>
            <AlertDescription>
              Hãy mở lại liên kết mới nhất trong email. Nếu đã tải lại trang,
              liên kết một lần không còn được giữ trong trình duyệt.
            </AlertDescription>
          </Alert>
        ) : (
          <form className="space-y-4" noValidate onSubmit={submit}>
            <FormApiError message={form.formState.errors.root?.message} />
            <FormField
              id="new-password"
              label="Mật khẩu mới"
              error={form.formState.errors.newPassword?.message}
            >
              <PasswordInput
                id="new-password"
                autoComplete="new-password"
                aria-invalid={Boolean(form.formState.errors.newPassword)}
                aria-describedby={
                  form.formState.errors.newPassword
                    ? 'new-password-error'
                    : undefined
                }
                {...form.register('newPassword')}
              />
            </FormField>
            <FormField
              id="confirm-password"
              label="Xác nhận mật khẩu mới"
              error={form.formState.errors.confirmPassword?.message}
            >
              <PasswordInput
                id="confirm-password"
                autoComplete="new-password"
                aria-invalid={Boolean(form.formState.errors.confirmPassword)}
                aria-describedby={
                  form.formState.errors.confirmPassword
                    ? 'confirm-password-error'
                    : undefined
                }
                {...form.register('confirmPassword')}
              />
            </FormField>
            <Button
              className="w-full"
              disabled={mutation.isPending}
              type="submit"
            >
              {mutation.isPending ? (
                <LoaderCircle aria-hidden="true" className="animate-spin" />
              ) : null}
              {mutation.isPending ? 'Đang đặt lại…' : 'Lưu mật khẩu mới'}
            </Button>
          </form>
        )}
        {!mutation.isSuccess ? (
          <Link
            className="text-primary block text-sm hover:underline"
            to="/forgot-password"
          >
            Yêu cầu liên kết mới
          </Link>
        ) : null}
        <Link
          className="text-primary block text-sm hover:underline"
          to="/login"
        >
          Quay lại đăng nhập
        </Link>
      </CardContent>
    </Card>
  );
}
