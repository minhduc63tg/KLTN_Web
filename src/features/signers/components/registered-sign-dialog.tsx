import { zodResolver } from '@hookform/resolvers/zod';
import { FileSignature, LoaderCircle } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { FormField } from '@/components/common/form-field';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormApiError } from '@/features/auth/components/form-api-error';

import {
  signDocumentSchema,
  type SignDocumentFormValues,
} from '../schemas/sign-document-schema';
import type { Signer } from '../types/signer';
import { getSignerErrorMessage } from '../utils/signer-error-message';
import { getSignerDocumentReference } from '../utils/signing-assignment';

interface RegisteredSignDialogProps {
  signer: Signer;
  onSign: (values: SignDocumentFormValues) => Promise<void>;
}

const emptyValues: SignDocumentFormValues = { signatureImageUrl: '' };

export function RegisteredSignDialog({
  signer,
  onSign,
}: RegisteredSignDialogProps) {
  const [open, setOpen] = useState(false);
  const document = getSignerDocumentReference(signer);
  const form = useForm<SignDocumentFormValues>({
    resolver: zodResolver(signDocumentSchema),
    defaultValues: emptyValues,
  });

  const handleOpenChange = (nextOpen: boolean) => {
    if (form.formState.isSubmitting && !nextOpen) return;
    setOpen(nextOpen);
    if (!nextOpen) form.reset(emptyValues);
  };

  const handleSubmit = form.handleSubmit(async (values) => {
    form.clearErrors('root');
    try {
      await onSign(values);
      form.reset(emptyValues);
      setOpen(false);
    } catch (error) {
      form.setError('root', {
        message: getSignerErrorMessage(
          error,
          'Không thể hoàn tất ký tài liệu. Vui lòng thử lại.',
        ),
      });
    }
  });

  return (
    <AlertDialog onOpenChange={handleOpenChange} open={open}>
      <AlertDialogTrigger asChild>
        <Button size="sm" type="button">
          <FileSignature aria-hidden="true" />
          Ký tài liệu
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            Xác nhận ký {document.label.toLowerCase()}
          </AlertDialogTitle>
          <AlertDialogDescription>
            Kiểm tra đúng tài liệu và tư cách ký trước khi xác nhận. Chữ ký sẽ
            được ghi nhận ngay khi thao tác thành công.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <form className="space-y-5" noValidate onSubmit={handleSubmit}>
          <FormApiError message={form.formState.errors.root?.message} />
          <dl className="bg-surface-subtle/70 border-border/60 grid gap-3 rounded-xl border p-4 text-sm">
            <div className="grid gap-1 sm:grid-cols-[7rem_1fr]">
              <dt className="text-muted-foreground">Tài liệu</dt>
              <dd className="font-medium">{document.label}</dd>
            </div>
            <div className="grid gap-1 sm:grid-cols-[7rem_1fr]">
              <dt className="text-muted-foreground">Mã định danh</dt>
              <dd className="font-mono text-xs break-all">
                {document.documentId}
              </dd>
            </div>
            <div className="grid gap-1 sm:grid-cols-[7rem_1fr]">
              <dt className="text-muted-foreground">Tư cách ký</dt>
              <dd className="font-medium">
                {signer.signerRole ?? signer.fullName}
              </dd>
            </div>
          </dl>
          <FormField
            error={form.formState.errors.signatureImageUrl?.message}
            hint="URL http/https tới ảnh chữ ký đã được lưu trên dịch vụ bên ngoài."
            id={`signature-image-url-${signer.id}`}
            label="URL ảnh chữ ký"
          >
            <Input
              aria-invalid={Boolean(form.formState.errors.signatureImageUrl)}
              autoComplete="url"
              id={`signature-image-url-${signer.id}`}
              maxLength={2048}
              placeholder="https://storage.example.com/signature.png"
              type="url"
              {...form.register('signatureImageUrl')}
            />
          </FormField>

          <p className="text-muted-foreground text-xs leading-5">
            Hành động này xác nhận chữ ký của bạn trên lượt ký được chỉ định và
            không thể thực hiện lại sau khi được ghi nhận thành công.
          </p>

          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={form.formState.isSubmitting}
              type="button"
            >
              Huỷ
            </AlertDialogCancel>
            <Button disabled={form.formState.isSubmitting} type="submit">
              {form.formState.isSubmitting ? (
                <LoaderCircle aria-hidden="true" className="animate-spin" />
              ) : (
                <FileSignature aria-hidden="true" />
              )}
              {form.formState.isSubmitting ? 'Đang ký…' : 'Xác nhận ký'}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
