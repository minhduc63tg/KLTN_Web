import { zodResolver } from '@hookform/resolvers/zod';
import { FileCheck2, FileSearch2, LoaderCircle } from 'lucide-react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useId } from 'react';

import { FormField } from '@/components/common/form-field';
import { OperationError } from '@/components/common/operation-error';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { FileInput } from '@/components/ui/file-input';
import { formatFileSize } from '@/lib/formatters/file-size';
import {
  documentFileAccept,
  documentFileSchema,
  finalPdfFileAccept,
  finalPdfFileSchema,
  type DocumentFileFormValues,
} from '@/lib/validation/document-file';

import { getBlockchainErrorMessage } from '../utils/blockchain-error-message';

interface VerifyDocumentFileFormProps {
  disabled?: boolean;
  documentLabel: string;
  fileKind?: 'document' | 'final-pdf';
  getErrorMessage?: (error: unknown) => string;
  onFileChange?: () => void;
  onVerify: (file: File) => Promise<void>;
}

export function VerifyDocumentFileForm({
  disabled = false,
  documentLabel,
  fileKind = 'document',
  getErrorMessage = getBlockchainErrorMessage,
  onFileChange,
  onVerify,
}: VerifyDocumentFileFormProps) {
  const inputId = useId();
  const isFinalPdf = fileKind === 'final-pdf';
  const form = useForm<DocumentFileFormValues>({
    resolver: zodResolver(isFinalPdf ? finalPdfFileSchema : documentFileSchema),
    defaultValues: { file: undefined },
    mode: 'onChange',
  });
  const selectedFile = useWatch({ control: form.control, name: 'file' });

  const handleSubmit = form.handleSubmit(async ({ file }) => {
    form.clearErrors('root');
    try {
      await onVerify(file);
    } catch (error) {
      form.setError('root', { message: getErrorMessage(error) });
    }
  });

  return (
    <Card>
      <CardHeader>
        <div className="bg-primary/10 text-primary mb-2 flex size-10 items-center justify-center rounded-xl">
          <FileSearch2 aria-hidden="true" className="size-5" />
        </div>
        <CardTitle>
          {isFinalPdf ? 'Đối chiếu file PDF cuối' : 'Đối chiếu file tài liệu'}
        </CardTitle>
        <CardDescription>
          Tải file {documentLabel} lên để hệ thống tính SHA-256 và đối chiếu với
          bản ghi blockchain đã xác nhận. File không được lưu lại.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-5" noValidate onSubmit={handleSubmit}>
          <OperationError
            message={form.formState.errors.root?.message ?? null}
          />
          <Controller
            control={form.control}
            name="file"
            render={({ field }) => (
              <FormField
                error={form.formState.errors.file?.message}
                hint={
                  isFinalPdf
                    ? 'Chọn PDF cuối đã tải từ hệ thống; tối đa 50 MiB. File nguồn trước khi ký có hash khác.'
                    : 'Hỗ trợ PDF, PNG và JPEG; dung lượng tối đa 20 MiB.'
                }
                id={inputId}
                label="File cần đối chiếu"
              >
                <FileInput
                  accept={isFinalPdf ? finalPdfFileAccept : documentFileAccept}
                  disabled={disabled || form.formState.isSubmitting}
                  id={inputId}
                  name={field.name}
                  onBlur={field.onBlur}
                  onChange={(event) => {
                    form.clearErrors('root');
                    field.onChange(event.target.files?.[0]);
                    onFileChange?.();
                  }}
                  ref={field.ref}
                  fileName={
                    selectedFile instanceof File ? selectedFile.name : undefined
                  }
                />
              </FormField>
            )}
          />

          {selectedFile instanceof File ? (
            <div className="bg-surface-subtle/70 border-border/60 flex items-start gap-3 rounded-xl border p-4">
              <FileCheck2
                aria-hidden="true"
                className="text-success mt-0.5 size-5 shrink-0"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  {selectedFile.name}
                </p>
                <p className="text-muted-foreground mt-1 text-xs">
                  {selectedFile.type || 'Không có thông tin loại file'} ·{' '}
                  {formatFileSize(selectedFile.size)}
                </p>
              </div>
            </div>
          ) : null}

          <Button
            className="w-full"
            disabled={
              form.formState.isSubmitting ||
              disabled ||
              !selectedFile ||
              !form.formState.isValid
            }
            type="submit"
          >
            {form.formState.isSubmitting ? (
              <LoaderCircle aria-hidden="true" className="animate-spin" />
            ) : (
              <FileSearch2 aria-hidden="true" />
            )}
            {form.formState.isSubmitting ? 'Đang xác minh…' : 'Xác minh file'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
