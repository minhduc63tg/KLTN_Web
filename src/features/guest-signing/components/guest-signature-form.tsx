import { zodResolver } from '@hookform/resolvers/zod';
import { FileSignature, LoaderCircle, ShieldCheck } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';

import { FormField } from '@/components/common/form-field';
import { DeclineSigningDialog } from '@/features/signers/components/decline-signing-dialog';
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
import { SigningDocumentViewer } from '@/features/signers/components/signing-document-viewer';
import { SignatureImagePreview } from '@/features/signers/components/signature-image-preview';
import { formatDateTime } from '@/lib/formatters/date';
import { signatureImageAccept } from '@/lib/validation/signature-image';

import { loadGuestSigningDocument } from '../api/guest-signing-api';
import type { GuestSigningAuthorization } from '../types/guest-signing';
import { getGuestSigningErrorMessage } from '../utils/guest-signing-error-message';

interface GuestSignatureFormProps {
  onDecline: (reason: string) => Promise<void>;
  authorization: GuestSigningAuthorization;
  onSign: (values: SignDocumentFormValues) => Promise<void>;
  onUseAnotherInvitation: () => void;
  onRecoverSession: () => Promise<void>;
}

export function GuestSignatureForm({
  authorization,
  onDecline,
  onSign,
  onUseAnotherInvitation,
  onRecoverSession,
}: GuestSignatureFormProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [documentReady, setDocumentReady] = useState(false);
  const form = useForm<SignDocumentFormValues>({
    resolver: zodResolver(signDocumentSchema),
    defaultValues: { signature: undefined, consent: false },
  });
  const selectedSignature = useWatch({
    control: form.control,
    name: 'signature',
  });
  const isAppendix = authorization.appendixId !== null;
  const documentId = authorization.appendixId ?? authorization.contractId;
  const loadDocument = useCallback(
    () =>
      loadGuestSigningDocument(
        authorization.signerId,
        authorization.guestSigningToken,
      ),
    [authorization.guestSigningToken, authorization.signerId],
  );

  const handleSubmit = form.handleSubmit(() => {
    if (documentReady) setConfirmOpen(true);
  });

  const handleConfirm = form.handleSubmit(async (values) => {
    form.clearErrors('root');
    try {
      await onSign(values);
      form.reset();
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

        <SigningDocumentViewer
          document={authorization.document}
          loadFile={loadDocument}
          onReadyChange={setDocumentReady}
        />

        <Alert>
          <AlertTitle>Chỉ xác nhận khi bạn nhận đúng tài liệu</AlertTitle>
          <AlertDescription>
            Phiên này chỉ có quyền ký {authorization.document.code} ·{' '}
            {authorization.document.title}. Hãy đọc nội dung file và đối chiếu
            SHA-256 trước khi tiếp tục.
          </AlertDescription>
        </Alert>

        <form className="space-y-5" noValidate onSubmit={handleSubmit}>
          <FormApiError message={form.formState.errors.root?.message} />
          <Controller
            control={form.control}
            name="signature"
            render={({ field }) => (
              <FormField
                error={form.formState.errors.signature?.message}
                hint="PNG hoặc JPEG, tối đa 5 MiB. Backend lưu và hash chính bytes này."
                id="guest-signature-file"
                label="Ảnh chữ ký"
              >
                <Input
                  accept={signatureImageAccept}
                  aria-invalid={Boolean(form.formState.errors.signature)}
                  disabled={!documentReady || form.formState.isSubmitting}
                  id="guest-signature-file"
                  name={field.name}
                  onBlur={field.onBlur}
                  onChange={(event) => field.onChange(event.target.files?.[0])}
                  ref={field.ref}
                  type="file"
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
            id="guest-signature-consent"
            label="Xác nhận đồng ý"
          >
            <label className="flex items-start gap-3 text-sm leading-6">
              <input
                className="mt-1 size-4"
                id="guest-signature-consent"
                type="checkbox"
                disabled={!documentReady || form.formState.isSubmitting}
                {...form.register('consent')}
              />
              <span>
                Tôi đồng ý gắn chữ ký này với đúng tài liệu của phiên OTP và ghi
                nhận bằng chứng xác thực kỹ thuật.
              </span>
            </label>
          </FormField>

          <p className="text-muted-foreground text-xs leading-5">
            Bước tiếp theo sẽ cho bạn kiểm tra lại thông tin trước khi ký.
          </p>

          <Button
            className="w-full"
            disabled={!documentReady || form.formState.isSubmitting}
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
        <div className="border-border flex justify-end border-t pt-4">
          <DeclineSigningDialog
            documentLabel={authorization.document.code}
            onDecline={onDecline}
            disabled={form.formState.isSubmitting || confirmOpen}
          />
        </div>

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
                  {form.getValues('signature')?.name ?? 'Chưa chọn'}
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
                OTP cũ đã được sử dụng. Liên kết lời mời vẫn có thể dùng để yêu
                cầu OTP mới cho tới khi hết hạn hoặc tài liệu đã được ký.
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
        <Button
          className="w-full"
          onClick={() => void onRecoverSession()}
          type="button"
          variant="outline"
        >
          Phiên sắp hết hạn? Xác minh lại OTP
        </Button>
      </CardContent>
    </Card>
  );
}
