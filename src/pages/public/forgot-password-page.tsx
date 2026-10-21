import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { LoaderCircle, Mail } from 'lucide-react';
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
import { Input } from '@/components/ui/input';
import { requestPasswordReset } from '@/features/auth/api/password-reset-api';
import { FormApiError } from '@/features/auth/components/form-api-error';
import {
  forgotPasswordSchema,
  type ForgotPasswordValues,
} from '@/features/auth/schemas/password-reset-schema';
import { getAuthErrorMessage } from '@/features/auth/utils/auth-error-message';

export function ForgotPasswordPage() {
  const form = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });
  const mutation = useMutation({ mutationFn: requestPasswordReset });
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const remaining = mutation.data
    ? Math.max(
        0,
        Math.ceil((Date.parse(mutation.data.resendAvailableAt) - now) / 1000),
      )
    : 0;
  const submit = form.handleSubmit(async (values) => {
    form.clearErrors('root');
    try {
      await mutation.mutateAsync(values.email);
    } catch (error) {
      form.setError('root', {
        message: getAuthErrorMessage(
          error,
          'Không thể gửi yêu cầu lúc này. Vui lòng thử lại sau.',
        ),
      });
    }
  });
  return (
    <Card>
      <CardHeader>
        <h1 className="text-2xl font-semibold">Quên mật khẩu</h1>
        <CardDescription>
          Nhập email đã đăng ký để nhận liên kết đặt lại mật khẩu. Bạn không cần
          tạo tài khoản mới.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {mutation.isSuccess ? (
          <Alert role="status">
            <AlertTitle>Kiểm tra hộp thư của bạn</AlertTitle>
            <AlertDescription>
              Nếu email thuộc tài khoản đã xác minh, hệ thống sẽ gửi liên kết có
              hiệu lực 15 phút. Kiểm tra cả thư rác. Khi yêu cầu lại thành công,
              chỉ liên kết mới nhất dùng được; hệ thống giới hạn tối đa 5
              email/giờ. Thông báo này không xác nhận email có tài khoản hay
              không.
            </AlertDescription>
          </Alert>
        ) : null}
        <form className="space-y-4" noValidate onSubmit={submit}>
          <FormApiError message={form.formState.errors.root?.message} />
          <FormField
            id="recovery-email"
            label="Email đã đăng ký"
            error={form.formState.errors.email?.message}
          >
            <Input
              id="recovery-email"
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(form.formState.errors.email)}
              aria-describedby={
                form.formState.errors.email ? 'recovery-email-error' : undefined
              }
              {...form.register('email')}
            />
          </FormField>
          <Button
            className="w-full"
            disabled={mutation.isPending || remaining > 0}
            type="submit"
          >
            {mutation.isPending ? (
              <LoaderCircle aria-hidden="true" className="animate-spin" />
            ) : (
              <Mail aria-hidden="true" />
            )}
            {mutation.isPending
              ? 'Đang gửi yêu cầu…'
              : remaining > 0
                ? `Có thể yêu cầu lại sau ${remaining}s`
                : mutation.isSuccess
                  ? 'Yêu cầu gửi lại liên kết'
                  : 'Gửi yêu cầu khôi phục'}
          </Button>
        </form>
        <Link
          className="text-primary block text-center text-sm hover:underline"
          to="/login"
        >
          Quay lại đăng nhập
        </Link>
      </CardContent>
    </Card>
  );
}
