import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { LoaderCircle, Save } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormField } from '@/components/common/form-field';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { authKeys } from '@/features/auth/api/auth-keys';
import { FormApiError } from '@/features/auth/components/form-api-error';
import type { CurrentUser } from '@/features/auth/types/auth';
import { getAuthErrorMessage } from '@/features/auth/utils/auth-error-message';
import { updateCurrentUser } from '@/features/users/api/profile-api';
import {
  profileSchema,
  type ProfileFormValues,
} from '@/features/users/schemas/profile-schema';
import type { UpdateProfilePayload } from '@/features/users/types/profile';

interface ProfileFormProps {
  user: CurrentUser;
}

export function ProfileForm({ user }: ProfileFormProps) {
  const queryClient = useQueryClient();
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: user.fullName,
      phone: user.phone ?? '',
    },
  });
  const updateMutation = useMutation({ mutationFn: updateCurrentUser });

  useEffect(() => {
    form.reset({
      fullName: user.fullName,
      phone: user.phone ?? '',
    });
  }, [form, user]);

  const handleSubmit = form.handleSubmit(async (values) => {
    form.clearErrors('root');
    const fullName = values.fullName.trim();
    const phone = values.phone.trim();

    if (user.phone && !phone) {
      form.setError('phone', {
        message:
          'Số điện thoại đã lưu hiện chưa thể xoá. Hãy nhập một số hợp lệ.',
      });
      return;
    }

    const payload: UpdateProfilePayload = {};

    if (fullName !== user.fullName) {
      payload.fullName = fullName;
    }

    if (phone && phone !== user.phone) {
      payload.phone = phone;
    }

    if (Object.keys(payload).length === 0) {
      toast.info('Không có thông tin hồ sơ nào thay đổi.');
      form.reset(values);
      return;
    }

    try {
      const updatedUser = await updateMutation.mutateAsync(payload);
      queryClient.setQueryData(authKeys.session(), updatedUser);
      form.reset({
        fullName: updatedUser.fullName,
        phone: updatedUser.phone ?? '',
      });
      toast.success('Đã cập nhật hồ sơ.');
    } catch (error) {
      form.setError('root', {
        message: getAuthErrorMessage(
          error,
          'Không thể cập nhật hồ sơ. Vui lòng thử lại.',
        ),
      });
    }
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Thông tin cá nhân</CardTitle>
        <CardDescription>
          Email dùng để đăng nhập và hiện không thể thay đổi tại đây.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-5"
          id="profile-form"
          noValidate
          onSubmit={handleSubmit}
        >
          <FormApiError message={form.formState.errors.root?.message} />

          <FormField id="profile-email" label="Email">
            <Input
              disabled
              id="profile-email"
              readOnly
              type="email"
              value={user.email}
            />
          </FormField>

          <FormField
            error={form.formState.errors.fullName?.message}
            id="profile-full-name"
            label="Họ và tên"
          >
            <Input
              aria-describedby={
                form.formState.errors.fullName
                  ? 'profile-full-name-error'
                  : undefined
              }
              aria-invalid={Boolean(form.formState.errors.fullName)}
              autoComplete="name"
              id="profile-full-name"
              {...form.register('fullName')}
            />
          </FormField>

          <FormField
            error={form.formState.errors.phone?.message}
            hint="Không bắt buộc với tài khoản chưa có số điện thoại."
            id="profile-phone"
            label="Số điện thoại"
          >
            <Input
              aria-describedby={
                form.formState.errors.phone
                  ? 'profile-phone-error'
                  : 'profile-phone-hint'
              }
              aria-invalid={Boolean(form.formState.errors.phone)}
              autoComplete="tel"
              id="profile-phone"
              inputMode="tel"
              {...form.register('phone')}
            />
          </FormField>
        </form>
      </CardContent>
      <CardFooter className="justify-end">
        <Button
          className="w-full sm:w-auto"
          disabled={updateMutation.isPending || !form.formState.isDirty}
          form="profile-form"
          type="submit"
        >
          {updateMutation.isPending ? (
            <LoaderCircle aria-hidden="true" className="animate-spin" />
          ) : (
            <Save aria-hidden="true" />
          )}
          {updateMutation.isPending ? 'Đang lưu…' : 'Lưu thay đổi'}
        </Button>
      </CardFooter>
    </Card>
  );
}
