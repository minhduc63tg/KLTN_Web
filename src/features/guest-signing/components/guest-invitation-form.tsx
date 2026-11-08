import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound, LoaderCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';

import { FormField } from '@/components/common/form-field';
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

import {
  guestInvitationSchema,
  type GuestInvitationFormValues,
} from '../schemas/guest-signing-schema';
import { getGuestSigningErrorMessage } from '../utils/guest-signing-error-message';

interface GuestInvitationFormProps {
  initialToken: string;
  onRequestOtp: (values: GuestInvitationFormValues) => Promise<void>;
}

export function GuestInvitationForm({
  initialToken,
  onRequestOtp,
}: GuestInvitationFormProps) {
  const form = useForm<GuestInvitationFormValues>({
    resolver: zodResolver(guestInvitationSchema),
    defaultValues: { invitationToken: initialToken },
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    form.clearErrors('root');
    try {
      await onRequestOtp(values);
      form.reset({ invitationToken: '' });
    } catch (error) {
      form.setError('root', {
        message: getGuestSigningErrorMessage(
          error,
          'Không thể yêu cầu OTP. Vui lòng thử lại.',
        ),
      });
    }
  });

  return (
    <Card>
      <CardHeader>
        <div className="bg-primary/10 text-primary mb-2 flex size-10 items-center justify-center rounded-lg">
          <KeyRound aria-hidden="true" className="size-5" />
        </div>
        <CardTitle>Xác nhận lời mời ký</CardTitle>
        <CardDescription className="leading-6">
          Dán mã trong lời mời hoặc mở liên kết được người quản lý tài liệu gửi
          cho bạn. Mã này chỉ dùng để yêu cầu OTP.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-5" noValidate onSubmit={handleSubmit}>
          <FormApiError message={form.formState.errors.root?.message} />
          <FormField
            error={form.formState.errors.invitationToken?.message}
            hint="Có thể dán mã hoặc cả liên kết trong email. Mã có từ 32 đến 256 ký tự và phân biệt chữ hoa, chữ thường."
            id="guest-invitation-token"
            label="Mã lời mời"
          >
            <Input
              aria-invalid={Boolean(form.formState.errors.invitationToken)}
              autoComplete="off"
              className="font-mono text-xs"
              id="guest-invitation-token"
              maxLength={2048}
              placeholder="Dán mã từ lời mời"
              type="password"
              {...form.register('invitationToken')}
            />
          </FormField>
          <Button
            className="w-full"
            disabled={form.formState.isSubmitting}
            type="submit"
          >
            {form.formState.isSubmitting ? (
              <LoaderCircle aria-hidden="true" className="animate-spin" />
            ) : (
              <KeyRound aria-hidden="true" />
            )}
            {form.formState.isSubmitting ? 'Đang yêu cầu…' : 'Yêu cầu OTP'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
