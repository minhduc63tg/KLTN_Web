import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { LoaderCircle, UserPlus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

import { FormField } from '@/components/common/form-field';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { register as registerAccount } from '@/features/auth/api/auth-api';
import { FormApiError } from '@/features/auth/components/form-api-error';
import { PasswordInput } from '@/features/auth/components/password-input';
import { registrationPendingStorage } from '@/features/auth/lib/registration-pending-storage';
import {
  registerSchema,
  type RegisterFormValues,
} from '@/features/auth/schemas/auth-schemas';
import { getAuthErrorMessage } from '@/features/auth/utils/auth-error-message';

export function RegisterForm() {
  const navigate = useNavigate();
  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    },
  });
  const registerMutation = useMutation({ mutationFn: registerAccount });

  const handleSubmit = form.handleSubmit(async (values) => {
    form.clearErrors('root');

    try {
      const phone = values.phone.trim();
      const email = values.email.trim().toLowerCase();
      const response = await registerMutation.mutateAsync({
        fullName: values.fullName.trim(),
        email,
        password: values.password,
        ...(phone ? { phone } : {}),
      });
      registrationPendingStorage.write({
        email,
        expiresAt: response.expiresAt,
        resendAvailableAt: response.resendAvailableAt,
      });
      toast.success(response.message);
      await navigate(
        `/register/verify?email=${encodeURIComponent(email)}&expiresAt=${encodeURIComponent(response.expiresAt)}&resendAvailableAt=${encodeURIComponent(response.resendAvailableAt)}`,
        { replace: true },
      );
    } catch (error) {
      form.setError('root', {
        message: getAuthErrorMessage(
          error,
          'Không thể tạo tài khoản. Vui lòng kiểm tra thông tin và thử lại.',
        ),
      });
    }
  });

  return (
    <Card>
      <CardHeader>
        <h1 className="text-2xl font-semibold tracking-[-0.025em]">
          Tạo tài khoản
        </h1>
        <CardDescription>
          Tạo không gian làm việc để quản lý hợp đồng và quy trình ký.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-4"
          id="register-form"
          noValidate
          onSubmit={handleSubmit}
        >
          <FormApiError message={form.formState.errors.root?.message} />

          <FormField
            error={form.formState.errors.fullName?.message}
            id="register-full-name"
            label="Họ và tên"
          >
            <Input
              aria-describedby={
                form.formState.errors.fullName
                  ? 'register-full-name-error'
                  : undefined
              }
              aria-invalid={Boolean(form.formState.errors.fullName)}
              autoComplete="name"
              id="register-full-name"
              {...form.register('fullName')}
            />
          </FormField>

          <FormField
            error={form.formState.errors.email?.message}
            id="register-email"
            label="Email"
          >
            <Input
              aria-describedby={
                form.formState.errors.email ? 'register-email-error' : undefined
              }
              aria-invalid={Boolean(form.formState.errors.email)}
              autoComplete="email"
              id="register-email"
              inputMode="email"
              placeholder="name@example.com"
              {...form.register('email')}
            />
          </FormField>

          <FormField
            error={form.formState.errors.phone?.message}
            hint="Không bắt buộc. Ví dụ: +84901234567"
            id="register-phone"
            label="Số điện thoại"
          >
            <Input
              aria-describedby={
                form.formState.errors.phone
                  ? 'register-phone-error'
                  : 'register-phone-hint'
              }
              aria-invalid={Boolean(form.formState.errors.phone)}
              autoComplete="tel"
              id="register-phone"
              inputMode="tel"
              {...form.register('phone')}
            />
          </FormField>

          <FormField
            error={form.formState.errors.password?.message}
            hint="Dùng từ 12 đến 128 ký tự và không chia sẻ mật khẩu với người khác."
            id="register-password"
            label="Mật khẩu"
          >
            <PasswordInput
              aria-describedby={
                form.formState.errors.password
                  ? 'register-password-error'
                  : 'register-password-hint'
              }
              aria-invalid={Boolean(form.formState.errors.password)}
              autoComplete="new-password"
              id="register-password"
              {...form.register('password')}
            />
          </FormField>

          <FormField
            error={form.formState.errors.confirmPassword?.message}
            id="register-confirm-password"
            label="Xác nhận mật khẩu"
          >
            <PasswordInput
              aria-describedby={
                form.formState.errors.confirmPassword
                  ? 'register-confirm-password-error'
                  : undefined
              }
              aria-invalid={Boolean(form.formState.errors.confirmPassword)}
              autoComplete="new-password"
              id="register-confirm-password"
              {...form.register('confirmPassword')}
            />
          </FormField>
        </form>
      </CardContent>
      <CardFooter className="flex-col gap-4">
        <Button
          className="w-full"
          disabled={registerMutation.isPending}
          form="register-form"
          size="lg"
          type="submit"
        >
          {registerMutation.isPending ? (
            <LoaderCircle aria-hidden="true" className="animate-spin" />
          ) : (
            <UserPlus aria-hidden="true" />
          )}
          {registerMutation.isPending ? 'Đang tạo tài khoản…' : 'Tạo tài khoản'}
        </Button>
        <p className="text-muted-foreground text-center text-sm">
          Đã có tài khoản?{' '}
          <Link
            className="text-primary font-medium hover:underline"
            to="/login"
          >
            Đăng nhập
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
