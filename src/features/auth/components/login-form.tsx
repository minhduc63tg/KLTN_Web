import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { LoaderCircle, LogIn } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';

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
import { login } from '@/features/auth/api/auth-api';
import { FormApiError } from '@/features/auth/components/form-api-error';
import { PasswordInput } from '@/features/auth/components/password-input';
import { useAuth } from '@/features/auth/hooks/use-auth';
import {
  loginSchema,
  type LoginFormValues,
} from '@/features/auth/schemas/auth-schemas';
import { getAuthErrorMessage } from '@/features/auth/utils/auth-error-message';
import { registrationPendingStorage } from '@/features/auth/lib/registration-pending-storage';
import { ApiError } from '@/lib/api/api-error';

interface RedirectState {
  from?: {
    pathname?: string;
    search?: string;
    hash?: string;
  };
}

function readSafeRedirect(state: unknown): string {
  const redirectState = state as RedirectState | null;
  const from = redirectState?.from;
  const pathname = from?.pathname;

  if (!pathname?.startsWith('/app')) {
    return '/app/dashboard';
  }

  return `${pathname}${from?.search ?? ''}${from?.hash ?? ''}`;
}

export function LoginForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const { startSession } = useAuth();
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });
  const loginMutation = useMutation({ mutationFn: login });

  const handleSubmit = form.handleSubmit(async (values) => {
    form.clearErrors('root');

    try {
      const response = await loginMutation.mutateAsync({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });
      startSession(response);
      await navigate(readSafeRedirect(location.state), { replace: true });
    } catch (error) {
      if (error instanceof ApiError && error.code === 'EMAIL_NOT_VERIFIED') {
        const email = values.email.trim().toLowerCase();
        registrationPendingStorage.write({
          email,
          expiresAt: null,
          resendAvailableAt: null,
        });
        await navigate(`/register/verify?email=${encodeURIComponent(email)}`, {
          replace: true,
        });
        return;
      }

      form.setError('root', {
        message: getAuthErrorMessage(
          error,
          'Không thể đăng nhập. Vui lòng kiểm tra thông tin và thử lại.',
        ),
      });
    }
  });

  return (
    <Card>
      <CardHeader>
        <h1 className="text-2xl font-semibold tracking-[-0.025em]">
          Đăng nhập
        </h1>
        <CardDescription>
          Truy cập không gian hợp đồng và tiếp tục công việc của bạn.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-5"
          id="login-form"
          noValidate
          onSubmit={handleSubmit}
        >
          <FormApiError message={form.formState.errors.root?.message} />

          <FormField
            error={form.formState.errors.email?.message}
            id="login-email"
            label="Email"
          >
            <Input
              aria-describedby={
                form.formState.errors.email ? 'login-email-error' : undefined
              }
              aria-invalid={Boolean(form.formState.errors.email)}
              autoComplete="email"
              id="login-email"
              inputMode="email"
              placeholder="name@example.com"
              {...form.register('email')}
            />
          </FormField>

          <FormField
            error={form.formState.errors.password?.message}
            id="login-password"
            label="Mật khẩu"
          >
            <PasswordInput
              aria-describedby={
                form.formState.errors.password
                  ? 'login-password-error'
                  : undefined
              }
              aria-invalid={Boolean(form.formState.errors.password)}
              autoComplete="current-password"
              id="login-password"
              {...form.register('password')}
            />
          </FormField>
          <Link
            className="text-primary block text-right text-sm hover:underline"
            to="/forgot-password"
          >
            Quên mật khẩu?
          </Link>
        </form>
      </CardContent>
      <CardFooter className="flex-col gap-4">
        <Button
          className="w-full"
          disabled={loginMutation.isPending}
          form="login-form"
          size="lg"
          type="submit"
        >
          {loginMutation.isPending ? (
            <LoaderCircle aria-hidden="true" className="animate-spin" />
          ) : (
            <LogIn aria-hidden="true" />
          )}
          {loginMutation.isPending ? 'Đang đăng nhập…' : 'Đăng nhập'}
        </Button>
        <p className="text-muted-foreground text-center text-sm">
          Chưa có tài khoản?{' '}
          <Link
            className="text-primary font-medium hover:underline"
            to="/register"
          >
            Đăng ký
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
