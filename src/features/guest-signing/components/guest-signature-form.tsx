import { zodResolver } from '@hookform/resolvers/zod';
import { FileSignature, LoaderCircle, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { FormField } from '@/components/common/form-field';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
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
  signDocumentSchema,
  type SignDocumentFormValues,
} from '@/features/signers/schemas/sign-document-schema';
import { formatDateTime } from '@/lib/formatters/date';

import type { GuestSigningAuthorization } from '../types/guest-signing';
import { getGuestSigningErrorMessage } from '../utils/guest-signing-error-message';

interface GuestSignatureFormProps {
  authorization: GuestSigningAuthorization;
  onSign: (values: SignDocumentFormValues) => Promise<void>;
  onUseAnotherInvitation: () => void;
}

export function GuestSignatureForm({
  authorization,
  onSign,
  onUseAnotherInvitation,
}: GuestSignatureFormProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const form = useForm<SignDocumentFormValues>({
    resolver: zodResolver(signDocumentSchema),
    defaultValues: { signatureImageUrl: '' },
  });
  const isAppendix = authorization.appendixId !== null;
  const documentId = authorization.appendixId ?? authorization.contractId;

  const handleSubmit = form.handleSubmit(() => setConfirmOpen(true));

  const handleConfirm = form.handleSubmit(async (values) => {
    form.clearErrors('root');
    try {
      await onSign(values);
      form.reset({ signatureImageUrl: '' });
      setConfirmOpen(false);
    } catch (error) {
      form.setError('root', {
        message: getGuestSigningErrorMessage(
          error,
          'Không thể hoàn tất ký tài liệu. Vui lòng thử lại.',
        ),
      });
    }
  });

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="bg-primary/10 text-primary flex size-10 items-center justify-center rounded-lg">
            <FileSignature aria-hidden="true" className="size-5" />
          </div>
          <Badge variant="secondary">
            <ShieldCheck aria-hidden="true" />
            OTP đã xác minh
          </Badge>
        </div>
        <CardTitle>Ký {isAppendix ? 'phụ lục' : 'hợp đồng'}</CardTitle>
        <CardDescription className="leading-6">
          Phiên ký hết hạn lúc {formatDateTime(authorization.expiresAt)}.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="bg-surface-subtle/70 border-border/60 space-y-2 rounded-xl border p-4 text-sm">
          <p>
            <span className="text-muted-foreground">Mã tài liệu: </span>
            <code className="text-xs break-all">{documentId}</code>
          </p>
          {isAppendix ? (
            <p>
              <span className="text-muted-foreground">Mã hợp đồng: </span>
              <code className="text-xs break-all">
                {authorization.contractId}
              </code>
            </p>
          ) : null}
        </div>

        <Alert>
          <AlertTitle>Chỉ xác nhận khi bạn nhận đúng tài liệu</AlertTitle>
          <AlertDescription>
            Phiên này chỉ có quyền ký tài liệu mang mã định danh nêu trên. Vì
            chưa có tên và nội dung tài liệu trong màn hình này, hãy đối chiếu
            file trực tiếp với người gửi trước khi tiếp tục.
          </AlertDescription>
        </Alert>

        <form className="space-y-5" noValidate onSubmit={handleSubmit}>
          <FormApiError message={form.formState.errors.root?.message} />
          <FormField
            error={form.formState.errors.signatureImageUrl?.message}
            hint="URL http/https tới ảnh chữ ký đã được lưu trên dịch vụ bên ngoài."
            id="guest-signature-image-url"
            label="URL ảnh chữ ký"
          >
            <Input
              aria-invalid={Boolean(form.formState.errors.signatureImageUrl)}
              autoComplete="url"
              id="guest-signature-image-url"
              maxLength={2048}
              placeholder="https://storage.example.com/signature.png"
              type="url"
              {...form.register('signatureImageUrl')}
            />
          </FormField>

          <p className="text-muted-foreground text-xs leading-5">
            Bước tiếp theo sẽ cho bạn kiểm tra lại thông tin trước khi ký.
          </p>

          <Button
            className="w-full"
            disabled={form.formState.isSubmitting}
            type="submit"
          >
            {form.formState.isSubmitting ? (
              <LoaderCircle aria-hidden="true" className="animate-spin" />
            ) : (
              <FileSignature aria-hidden="true" />
            )}
            {form.formState.isSubmitting ? 'Đang ký…' : 'Kiểm tra và ký'}
          </Button>
        </form>

        <AlertDialog
          onOpenChange={(nextOpen) => {
            if (form.formState.isSubmitting && !nextOpen) return;
            setConfirmOpen(nextOpen);
          }}
          open={confirmOpen}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Xác nhận chữ ký của bạn</AlertDialogTitle>
              <AlertDialogDescription>
                Kiểm tra lần cuối trước khi ghi nhận chữ ký. Thao tác này không
                thể thực hiện lại cho cùng lượt ký.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <dl className="bg-surface-subtle/70 border-border/60 grid gap-3 rounded-xl border p-4 text-sm">
              <div className="grid gap-1 sm:grid-cols-[8rem_1fr]">
                <dt className="text-muted-foreground">Loại tài liệu</dt>
                <dd className="font-medium">
                  {isAppendix ? 'Phụ lục' : 'Hợp đồng'}
                </dd>
              </div>
              <div className="grid gap-1 sm:grid-cols-[8rem_1fr]">
                <dt className="text-muted-foreground">Mã tài liệu</dt>
                <dd className="font-mono text-xs break-all">{documentId}</dd>
              </div>
              <div className="grid gap-1 sm:grid-cols-[8rem_1fr]">
                <dt className="text-muted-foreground">Ảnh chữ ký</dt>
                <dd className="break-all">
                  {form.getValues('signatureImageUrl')}
                </dd>
              </div>
            </dl>
            <FormApiError message={form.formState.errors.root?.message} />
            <AlertDialogFooter>
              <AlertDialogCancel disabled={form.formState.isSubmitting}>
                Quay lại kiểm tra
              </AlertDialogCancel>
              <AlertDialogAction
                disabled={form.formState.isSubmitting}
                onClick={(event) => {
                  event.preventDefault();
                  void handleConfirm();
                }}
              >
                {form.formState.isSubmitting ? (
                  <LoaderCircle aria-hidden="true" className="animate-spin" />
                ) : (
                  <FileSignature aria-hidden="true" />
                )}
                {form.formState.isSubmitting ? 'Đang ký…' : 'Ký tài liệu'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              className="w-full"
              disabled={form.formState.isSubmitting}
              type="button"
              variant="ghost"
            >
              Dùng lời mời khác
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Huỷ phiên ký hiện tại?</AlertDialogTitle>
              <AlertDialogDescription>
                Mã OTP đã được sử dụng và lời mời cũ không còn hiệu lực. Nếu xoá
                phiên này, bạn cần một lời mời mới để quay lại tài liệu hiện
                tại.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Tiếp tục ký</AlertDialogCancel>
              <AlertDialogAction onClick={onUseAnotherInvitation}>
                Xoá phiên và bắt đầu lại
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
}
