import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound, LoaderCircle, RotateCcw } from 'lucide-react';
import { useState } from 'react';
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
import { formatDateTime } from '@/lib/formatters/date';

import {
  guestOtpSchema,
  type GuestOtpFormValues,
} from '../schemas/guest-signing-schema';
import type { OtpChallenge } from '../types/guest-signing';
import { getGuestSigningErrorMessage } from '../utils/guest-signing-error-message';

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
  const form = useForm<GuestOtpFormValues>({
    resolver: zodResolver(guestOtpSchema),
    defaultValues: { otp: '' },
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    form.clearErrors('root');
    try {
      await onVerify(values);
      form.reset({ otp: '' });
    } catch (error) {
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
          Nhập mã gồm 6 chữ số. Mã hiện tại hết hạn lúc{' '}
          {formatDateTime(challenge.expiresAt)}.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {challenge.developmentOtp ? (
          <Alert className="border-amber-300 bg-amber-50">
            <AlertTitle className="flex items-center gap-2 text-amber-900">
              OTP môi trường phát triển
              <Badge variant="outline">Local only</Badge>
            </AlertTitle>
            <AlertDescription className="text-amber-900">
              Backend đang bật chế độ kiểm thử và trả OTP trực tiếp:{' '}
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
              className="text-center font-mono text-lg tracking-[0.35em]"
              id="guest-otp"
              inputMode="numeric"
              maxLength={6}
              pattern="[0-9]*"
              placeholder="000000"
              {...form.register('otp')}
            />
          </FormField>
          <Button className="w-full" disabled={isBusy} type="submit">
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
            disabled={isBusy}
            onClick={() => void handleResend()}
            type="button"
            variant="outline"
          >
            {isResending ? (
              <LoaderCircle aria-hidden="true" className="animate-spin" />
            ) : (
              <RotateCcw aria-hidden="true" />
            )}
            {isResending ? 'Đang gửi lại…' : 'Gửi lại OTP'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
