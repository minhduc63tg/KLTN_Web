import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import {
  CheckCircle2,
  ClockAlert,
  LoaderCircle,
  RefreshCw,
} from 'lucide-react';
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
import {
  resendRegistrationOtp,
  verifyRegistration,
} from '@/features/auth/api/auth-api';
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

function readDateParameter(
  searchParams: URLSearchParams,
  name: string,
): string | null {
  const value = searchParams.get(name);
  return value && Number.isFinite(Date.parse(value)) ? value : null;
}

function readPendingRegistration(
  searchParams: URLSearchParams,
): RegistrationPending | null {
  const email = searchParams.get('email')?.trim().toLowerCase();
  const stored = registrationPendingStorage.read();

  if (!email) return stored;
  if (stored?.email === email) return stored;

  return {
    email,
    expiresAt: readDateParameter(searchParams, 'expiresAt'),
    resendAvailableAt: readDateParameter(searchParams, 'resendAvailableAt'),
  };
}

export function VerifyRegistrationForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [pending, setPending] = useState(() =>
    readPendingRegistration(searchParams),
  );
  const [now, setNow] = useState(() => Date.now());
  const { startSession } = useAuth();
  const form = useForm<VerifyRegistrationFormValues>({
    resolver: zodResolver(verifyRegistrationSchema),
    defaultValues: {
      email: pending?.email ?? '',
      otp: '',
    },
  });
  const remainingSeconds = pending?.expiresAt
    ? getOtpRemainingSeconds(pending.expiresAt, now)
    : 0;
  const resendRemainingSeconds = pending?.resendAvailableAt
    ? getOtpRemainingSeconds(pending.resendAvailableAt, now)
    : 0;
  const isExpired = pending?.expiresAt === null || remainingSeconds === 0;
  const canResend = pending !== null && resendRemainingSeconds === 0;

  useEffect(() => {
    if (!pending) return;

    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [pending]);

  const verifyMutation = useMutation({ mutationFn: verifyRegistration });
  const resendMutation = useMutation({ mutationFn: resendRegistrationOtp });
  const isPending = verifyMutation.isPending || resendMutation.isPending;

  const handleSubmit = form.handleSubmit(async (values) => {
    if (!pending || isExpired) return;

    form.clearErrors('root');

    try {
      const response = await verifyMutation.mutateAsync({
        email: pending.email,
        otp: values.otp,
      });
      registrationPendingStorage.clear();
      startSession(response);
      toast.success(
        'Email đã được xác minh. Chào mừng bạn đến với ContractHub.',
      );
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

  const handleResend = async () => {
    if (!pending || !canResend) return;

    form.clearErrors('root');
    try {
      const response = await resendMutation.mutateAsync({
        email: pending.email,
      });
      const nextPending: RegistrationPending = {
        email: pending.email,
        expiresAt: response.expiresAt,
        resendAvailableAt: response.resendAvailableAt,
      };
      registrationPendingStorage.write(nextPending);
      setPending(nextPending);
      setNow(Date.now());
      form.reset({ email: pending.email, otp: '' });
      toast.success('Mã OTP mới đã được gửi. Vui lòng kiểm tra email.');
    } catch (error) {
      form.setError('root', {
        message: getAuthErrorMessage(
          error,
          'Không thể gửi lại OTP. Vui lòng thử lại.',
        ),
      });
    }
  };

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
            ? 'Mã OTP đã hết hạn hoặc chưa được cấp. Hãy yêu cầu gửi lại mã mới.'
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
              disabled={isPending || isExpired}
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
            disabled={isPending || isExpired}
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
        <Button
          className="w-full"
          disabled={!canResend || isPending}
          onClick={() => void handleResend()}
          type="button"
          variant="outline"
        >
          {resendMutation.isPending ? (
            <LoaderCircle aria-hidden="true" className="animate-spin" />
          ) : (
            <RefreshCw aria-hidden="true" />
          )}
          {resendMutation.isPending
            ? 'Đang gửi lại…'
            : resendRemainingSeconds > 0
              ? `Gửi lại sau ${formatOtpRemainingTime(resendRemainingSeconds)}`
              : 'Gửi lại mã OTP'}
        </Button>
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
