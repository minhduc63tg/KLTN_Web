import { zodResolver } from '@hookform/resolvers/zod';
import { FileSignature, LoaderCircle } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';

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
import { FileInput } from '@/components/ui/file-input';
import { FormApiError } from '@/features/auth/components/form-api-error';
import { loadRegisteredSigningDocument } from '@/features/signers/api/signer-api';
import { signatureImageAccept } from '@/lib/validation/signature-image';

import {
  signDocumentSchema,
  type SignDocumentFormValues,
} from '../schemas/sign-document-schema';
import type { ActionableSigningAssignment } from '../utils/signing-assignment';
import { getSignerErrorMessage } from '../utils/signer-error-message';
import { getSignerDocumentReference } from '../utils/signing-assignment';
import { SigningDocumentViewer } from './signing-document-viewer';
import { SignatureImagePreview } from './signature-image-preview';

interface RegisteredSignDialogProps {
  signer: ActionableSigningAssignment;
  onSign: (values: SignDocumentFormValues) => Promise<void>;
}

export function RegisteredSignDialog({
  signer,
  onSign,
}: RegisteredSignDialogProps) {
  const [open, setOpen] = useState(false);
  const [documentReady, setDocumentReady] = useState(false);
  const document = getSignerDocumentReference(signer);
  const form = useForm<SignDocumentFormValues>({
    resolver: zodResolver(signDocumentSchema),
    defaultValues: { signature: undefined, consent: false },
  });
  const selectedSignature = useWatch({
    control: form.control,
    name: 'signature',
  });
  const loadDocument = useCallback(
    () => loadRegisteredSigningDocument(signer.id),
    [signer.id],
  );

  const handleOpenChange = (nextOpen: boolean) => {
    if (form.formState.isSubmitting && !nextOpen) return;
    setOpen(nextOpen);
    if (!nextOpen) form.reset();
  };

  const handleSubmit = form.handleSubmit(async (values) => {
    if (!documentReady) return;
    form.clearErrors('root');
    try {
      await onSign(values);
      form.reset();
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
          Xem và ký
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className={'sm:max-w-4xl'}>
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
          <SigningDocumentViewer
            document={signer.document}
            loadFile={loadDocument}
            onReadyChange={setDocumentReady}
          />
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
          <Controller
            control={form.control}
            name="signature"
            render={({ field }) => (
              <FormField
                error={form.formState.errors.signature?.message}
                hint="PNG hoặc JPEG, tối đa 5 MiB. Hệ thống lưu nguyên ảnh và tính mã băm để làm bằng chứng ký."
                id={`signature-file-${signer.id}`}
                label="Ảnh chữ ký"
              >
                <FileInput
                  accept={signatureImageAccept}
                  aria-invalid={Boolean(form.formState.errors.signature)}
                  disabled={!documentReady || form.formState.isSubmitting}
                  id={`signature-file-${signer.id}`}
                  name={field.name}
                  onBlur={field.onBlur}
                  onChange={(event) => field.onChange(event.target.files?.[0])}
                  ref={field.ref}
                  fileName={
                    selectedSignature instanceof File
                      ? selectedSignature.name
                      : undefined
                  }
                />
              </FormField>
            )}
          />
          {selectedSignature instanceof File ? (
            <SignatureImagePreview
              file={selectedSignature}
              onRemove={() => form.resetField('signature')}
            />
          ) : null}

          <FormField
            error={form.formState.errors.consent?.message}
            id={`signature-consent-${signer.id}`}
            label="Xác nhận đồng ý"
          >
            <label className="flex items-start gap-3 text-sm leading-6">
              <input
                className="mt-1 size-4"
                id={`signature-consent-${signer.id}`}
                type="checkbox"
                disabled={!documentReady || form.formState.isSubmitting}
                {...form.register('consent')}
              />
              <span>
                Tôi đồng ý gắn chữ ký này với đúng tài liệu đã được đóng băng và
                ghi nhận thời gian, phương thức xác thực cùng bằng chứng kỹ
                thuật.
              </span>
            </label>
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
            {documentReady ? (
              <Button disabled={form.formState.isSubmitting} type="submit">
                {form.formState.isSubmitting ? (
                  <LoaderCircle aria-hidden="true" className="animate-spin" />
                ) : (
                  <FileSignature aria-hidden="true" />
                )}
                {form.formState.isSubmitting ? 'Đang ký…' : 'Xác nhận ký'}
              </Button>
            ) : null}
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
