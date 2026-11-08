import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import {
  ChevronRight,
  FileSignature,
  LoaderCircle,
  LogIn,
  ShieldCheck,
} from 'lucide-react';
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

const guestLinks = [
  {
    to: '/guest-signing',
    icon: FileSignature,
    title: 'Tôi được mời ký tài liệu',
    description: 'Dùng mã lời mời trong email và OTP.',
  },
  {
    to: '/verify',
    icon: ShieldCheck,
    title: 'Xác minh một tài liệu',
    description: 'Dán mã hoặc liên kết xác minh.',
  },
] as const;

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
      <CardHeader className="gap-3">
        <div className="bg-primary/10 text-primary ring-primary/10 flex size-11 items-center justify-center rounded-xl ring-1">
          <LogIn aria-hidden="true" className="size-5" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-[-0.025em]">
            Đăng nhập
          </h1>
          <CardDescription className="leading-6">
            Truy cập không gian hợp đồng và tiếp tục công việc của bạn.
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-4"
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

          <div className="space-y-2">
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
            <div className="text-right">
              <Link
                className="text-primary text-sm font-medium hover:underline"
                to="/forgot-password"
              >
                Quên mật khẩu?
              </Link>
            </div>
          </div>

          <Button
            className="w-full"
            disabled={loginMutation.isPending}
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
        </form>
      </CardContent>
      <CardFooter className="flex-col gap-5">
        <p className="text-muted-foreground text-center text-sm">
          Chưa có tài khoản?{' '}
          <Link
            className="text-primary font-semibold hover:underline"
            to="/register"
          >
            Đăng ký
          </Link>
        </p>

        <section
          aria-labelledby="login-guest-title"
          className="w-full space-y-3"
        >
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="bg-border h-px flex-1" />
            <h2
              className="text-muted-foreground text-xs font-medium tracking-wide uppercase"
              id="login-guest-title"
            >
              Không cần tài khoản
            </h2>
            <span aria-hidden="true" className="bg-border h-px flex-1" />
          </div>
          <ul className="bg-surface-subtle/70 border-border/70 divide-border/70 divide-y overflow-hidden rounded-xl border">
            {guestLinks.map(({ to, icon: Icon, title, description }) => (
              <li key={to}>
                <Link
                  className="hover:bg-accent focus-visible:ring-ring flex items-center gap-3 px-4 py-3 transition-colors focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
                  to={to}
                >
                  <span className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-lg">
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{title}</span>
                    <span className="text-muted-foreground block text-xs leading-5">
                      {description}
                    </span>
                  </span>
                  <ChevronRight
                    aria-hidden="true"
                    className="text-muted-foreground size-4 shrink-0"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </CardFooter>
    </Card>
  );
}
