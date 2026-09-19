import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, ClockAlert, LoaderCircle } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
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
import { verifyRegistration } from '@/features/auth/api/auth-api';
import { FormApiError } from '@/features/auth/components/form-api-error';
import { useAuth } from '@/features/auth/hooks/use-auth';
import {
  registrationPendingStorage,
  type RegistrationPending,
} from '@/features/auth/lib/registration-pending-storage';
import {
  verifyRegistrationSchema,
  type VerifyRegistrationFormValues,
} from '@/features/auth/schemas/auth-schemas';
import { getAuthErrorMessage } from '@/features/auth/utils/auth-error-message';
import {
  formatOtpRemainingTime,
  getOtpRemainingSeconds,
  normalizeOtpInput,
} from '@/features/guest-signing/utils/otp-expiry';

function readPendingRegistration(
  searchParams: URLSearchParams,
): RegistrationPending | null {
  const email = searchParams.get('email')?.trim().toLowerCase();
  const expiresAt = searchParams.get('expiresAt');

  if (
    email &&
    expiresAt &&
    Number.isFinite(Date.parse(expiresAt)) &&
    Date.parse(expiresAt) > Date.now()
  ) {
    return { email, expiresAt };
  }

  return registrationPendingStorage.read();
}

export function VerifyRegistrationForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [pending] = useState(() => readPendingRegistration(searchParams));
  const [now, setNow] = useState(() => Date.now());
  const { startSession } = useAuth();
  const form = useForm<VerifyRegistrationFormValues>({
    resolver: zodResolver(verifyRegistrationSchema),
    defaultValues: {
      email: pending?.email ?? '',
      otp: '',
    },
  });
  const remainingSeconds = pending
    ? getOtpRemainingSeconds(pending.expiresAt, now)
    : 0;
  const isExpired = pending === null || remainingSeconds === 0;

  useEffect(() => {
    if (!pending) return;

    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [pending]);

  const verifyMutation = useMutation({ mutationFn: verifyRegistration });

  const handleSubmit = form.handleSubmit(async (values) => {
    if (!pending || isExpired) return;

    form.clearErrors('root');

    try {
      const response = await verifyMutation.mutateAsync({
        email: values.email.trim().toLowerCase(),
        otp: values.otp,
      });
      registrationPendingStorage.clear();
      startSession(response);
      toast.success('Email đã được xác minh. Chào mừng bạn đến với ContractHub.');
      await navigate('/app/dashboard', { replace: true });
    } catch (error) {
      form.setError('root', {
        message: getAuthErrorMessage(
          error,
          'Không thể xác minh OTP. Vui lòng kiểm tra mã và thử lại.',
        ),
      });
    }
  });

  return (
    <Card>
      <CardHeader>
        <h1 className="text-2xl font-semibold tracking-[-0.025em]">
          Xác minh email
        </h1>
        <CardDescription>
          Nhập mã OTP gồm 6 chữ số đã gửi đến email đăng ký để hoàn tất tạo tài
          khoản.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div
          aria-live={isExpired ? 'polite' : undefined}
          className={
            isExpired
              ? 'bg-destructive/10 text-destructive flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium'
              : 'bg-info-soft text-info-foreground flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium'
          }
          role={isExpired ? 'status' : undefined}
        >
          <ClockAlert aria-hidden="true" className="size-4" />
          {isExpired
            ? 'Mã OTP đã hết hạn. Hãy đăng ký lại để nhận mã mới.'
            : `Mã còn hiệu lực ${formatOtpRemainingTime(remainingSeconds)}`}
        </div>

        <form className="space-y-5" noValidate onSubmit={handleSubmit}>
          <FormApiError message={form.formState.errors.root?.message} />
          <FormField id="registration-verification-email" label="Email">
            <Input
              autoComplete="email"
              disabled
              id="registration-verification-email"
              {...form.register('email')}
            />
          </FormField>
          <FormField
            error={form.formState.errors.otp?.message}
            hint="Không chia sẻ mã này với bất kỳ ai."
            id="registration-verification-otp"
            label="Mã OTP"
          >
            <Input
              aria-invalid={Boolean(form.formState.errors.otp)}
              autoComplete="one-time-code"
              autoFocus
              className="text-center font-mono text-xl tracking-[0.45em]"
              disabled={verifyMutation.isPending || isExpired}
              enterKeyHint="done"
              id="registration-verification-otp"
              inputMode="numeric"
              maxLength={6}
              pattern="[0-9]*"
              placeholder="000000"
              {...form.register('otp', {
                onChange: (event) => {
                  event.target.value = normalizeOtpInput(event.target.value);
                },
              })}
            />
          </FormField>
          <Button
            className="w-full"
            disabled={verifyMutation.isPending || isExpired}
            type="submit"
          >
            {verifyMutation.isPending ? (
              <LoaderCircle aria-hidden="true" className="animate-spin" />
            ) : (
              <CheckCircle2 aria-hidden="true" />
            )}
            {verifyMutation.isPending ? 'Đang xác minh…' : 'Xác minh email'}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="flex-col gap-3">
        <p className="text-muted-foreground text-center text-sm">
          Không nhận được mã hoặc mã đã hết hạn?{' '}
          <Link
            className="text-primary font-medium hover:underline"
            to="/register"
          >
            Đăng ký lại
          </Link>
        </p>
        <Link
          className="text-muted-foreground text-center text-sm hover:underline"
          to="/login"
        >
          Quay lại đăng nhập
        </Link>
      </CardFooter>
    </Card>
  );
}
