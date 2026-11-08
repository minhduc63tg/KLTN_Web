import { zodResolver } from '@hookform/resolvers/zod';
import { ClockAlert, KeyRound, LoaderCircle, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';

import { FormField } from '@/components/common/form-field';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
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
import { ApiError } from '@/lib/api/api-error';
import { formatDateTime } from '@/lib/formatters/date';

import {
  guestOtpSchema,
  type GuestOtpFormValues,
} from '../schemas/guest-signing-schema';
import type { OtpChallenge } from '../types/guest-signing';
import { getGuestSigningErrorMessage } from '../utils/guest-signing-error-message';
import {
  formatOtpRemainingTime,
  getOtpRemainingSeconds,
  getResendCooldownSeconds,
  normalizeOtpInput,
} from '../utils/otp-expiry';

interface GuestOtpFormProps {
  challenge: OtpChallenge;
  onResend: () => Promise<void>;
  onUseAnotherInvitation: () => void;
  onVerify: (values: GuestOtpFormValues) => Promise<void>;
}

export function GuestOtpForm({
  challenge,
  onResend,
  onUseAnotherInvitation,
  onVerify,
}: GuestOtpFormProps) {
  const [isResending, setIsResending] = useState(false);
  const [attemptsExhausted, setAttemptsExhausted] = useState(false);
  const [now, setNow] = useState(() => Date.parse(challenge.expiresAt) - 1);
  const form = useForm<GuestOtpFormValues>({
    resolver: zodResolver(guestOtpSchema),
    defaultValues: { otp: '' },
  });
  const remainingSeconds = getOtpRemainingSeconds(challenge.expiresAt, now);
  const isExpired = remainingSeconds === 0;
  const cooldownSeconds = getResendCooldownSeconds(challenge.requestedAt, now);
  const verifyLocked = isExpired || attemptsExhausted;

  useEffect(() => {
    const initialUpdate = window.setTimeout(() => setNow(Date.now()), 0);
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => {
      window.clearTimeout(initialUpdate);
      window.clearInterval(timer);
    };
  }, [challenge.expiresAt]);

  const handleSubmit = form.handleSubmit(async (values) => {
    form.clearErrors('root');
    try {
      await onVerify(values);
      form.reset({ otp: '' });
    } catch (error) {
      if (error instanceof ApiError && error.code === 'OTP_ATTEMPTS_EXCEEDED') {
        setAttemptsExhausted(true);
        form.reset({ otp: '' });
      }
      form.setError('root', {
        message: getGuestSigningErrorMessage(
          error,
          'Không thể xác minh OTP. Vui lòng thử lại.',
        ),
      });
    }
  });

  const handleResend = async () => {
    form.clearErrors('root');
    setIsResending(true);
    try {
      await onResend();
      setAttemptsExhausted(false);
      form.reset({ otp: '' });
    } catch (error) {
      form.setError('root', {
        message: getGuestSigningErrorMessage(
          error,
          'Không thể gửi lại OTP. Vui lòng thử lại.',
        ),
      });
    } finally {
      setIsResending(false);
    }
  };

  const isBusy = form.formState.isSubmitting || isResending;

  return (
    <Card>
      <CardHeader>
        <div className="bg-primary/10 text-primary mb-2 flex size-10 items-center justify-center rounded-lg">
          <KeyRound aria-hidden="true" className="size-5" />
        </div>
        <CardTitle>Nhập mã OTP</CardTitle>
        <CardDescription className="leading-6">
          Nhập mã gồm 6 chữ số được gửi cho bạn. Hạn dùng:{' '}
          {formatDateTime(challenge.expiresAt)}.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div
          aria-live="polite"
          className={
            isExpired
              ? 'bg-destructive/10 text-destructive flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium'
              : 'bg-info-soft text-info-foreground flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium'
          }
          role="status"
        >
          <ClockAlert aria-hidden="true" className="size-4" />
          {attemptsExhausted
            ? 'Bạn đã nhập sai quá số lần cho phép. Hãy gửi lại OTP để nhận mã mới.'
            : isExpired
              ? 'Mã OTP đã hết hạn. Hãy gửi lại để nhận mã mới.'
              : `Mã còn hiệu lực ${formatOtpRemainingTime(remainingSeconds)}`}
        </div>

        {challenge.developmentOtp ? (
          <Alert className="border-warning/30 bg-warning-soft">
            <AlertTitle className="text-warning-foreground flex items-center gap-2">
              Mã kiểm thử
              <Badge variant="outline">Chỉ môi trường local</Badge>
            </AlertTitle>
            <AlertDescription className="text-warning-foreground">
              Môi trường hiện tại cung cấp mã OTP trực tiếp để kiểm thử:{' '}
              <code className="font-semibold tracking-[0.2em]">
                {challenge.developmentOtp}
              </code>
            </AlertDescription>
          </Alert>
        ) : null}

        <form className="space-y-5" noValidate onSubmit={handleSubmit}>
          <FormApiError message={form.formState.errors.root?.message} />
          <FormField
            error={form.formState.errors.otp?.message}
            hint="Mỗi lần gửi lại sẽ thay thế OTP trước đó."
            id="guest-otp"
            label="Mã OTP"
          >
            <Input
              aria-invalid={Boolean(form.formState.errors.otp)}
              autoComplete="one-time-code"
              autoFocus
              className="text-center font-mono text-xl tracking-[0.45em]"
              disabled={isBusy || verifyLocked}
              enterKeyHint="done"
              id="guest-otp"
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
            disabled={isBusy || verifyLocked}
            type="submit"
          >
            {form.formState.isSubmitting ? (
              <LoaderCircle aria-hidden="true" className="animate-spin" />
            ) : (
              <KeyRound aria-hidden="true" />
            )}
            {form.formState.isSubmitting ? 'Đang xác minh…' : 'Xác minh OTP'}
          </Button>
        </form>

        <div className="flex flex-col-reverse gap-2 border-t pt-5 sm:flex-row sm:justify-between">
          <Button
            disabled={isBusy}
            onClick={onUseAnotherInvitation}
            type="button"
            variant="ghost"
          >
            Dùng lời mời khác
          </Button>
          <Button
            disabled={isBusy || cooldownSeconds > 0}
            onClick={() => void handleResend()}
            type="button"
            variant="outline"
          >
            {isResending ? (
              <LoaderCircle aria-hidden="true" className="animate-spin" />
            ) : (
              <RotateCcw aria-hidden="true" />
            )}
            {isResending
              ? 'Đang gửi lại…'
              : cooldownSeconds > 0
                ? `Gửi lại OTP (${cooldownSeconds}s)`
                : 'Gửi lại OTP'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
