import { zodResolver } from '@hookform/resolvers/zod';
import { FileCheck2, FileUp, LoaderCircle } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';

import { FormField } from '@/components/common/form-field';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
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
import { cn } from '@/lib/utils';
import { documentFileAccept } from '@/lib/validation/document-file';

import {
  hashingFileSchema,
  type HashingFileFormValues,
} from '../schemas/hashing-file-schema';
import { formatFileSize } from '../utils/file-size';
import { getHashingErrorMessage } from '../utils/hashing-error-message';

interface HashingFileFormProps {
  onFileChange: () => void;
  onHash: (file: File) => Promise<void>;
}

export function HashingFileForm({
  onFileChange,
  onHash,
}: HashingFileFormProps) {
  const [isDragging, setIsDragging] = useState(false);
  const form = useForm<HashingFileFormValues>({
    resolver: zodResolver(hashingFileSchema),
    defaultValues: { file: undefined },
    mode: 'onChange',
  });
  const selectedFile = useWatch({ control: form.control, name: 'file' });

  const handleSubmit = form.handleSubmit(async ({ file }) => {
    form.clearErrors('root');
    try {
      await onHash(file);
    } catch (error) {
      form.setError('root', {
        message: getHashingErrorMessage(error),
      });
    }
  });

  return (
    <Card>
      <CardHeader>
        <div className="bg-primary/10 text-primary mb-2 flex size-10 items-center justify-center rounded-lg">
          <FileUp aria-hidden="true" className="size-5" />
        </div>
        <CardTitle>Chọn tệp cần tính hash</CardTitle>
        <CardDescription className="leading-6">
          Hỗ trợ PDF, PNG và JPEG, dung lượng tối đa 20 MiB.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-5" noValidate onSubmit={handleSubmit}>
          <Alert>
            <AlertTitle>File không được lưu lại</AlertTitle>
            <AlertDescription>
              Nội dung file chỉ được dùng để tính SHA-256. Công cụ không lưu
              file hoặc tự tạo phiên bản hợp đồng.
            </AlertDescription>
          </Alert>

          <FormApiError message={form.formState.errors.root?.message} />

          <Controller
            control={form.control}
            name="file"
            render={({ field }) => (
              <FormField
                error={form.formState.errors.file?.message}
                hint="Hỗ trợ PDF, PNG và JPEG; hệ thống sẽ kiểm tra nội dung file trước khi tính hash."
                id="hashing-file"
                label="Tệp tài liệu"
              >
                <div
                  className={cn(
                    'border-border bg-surface-subtle/50 hover:border-primary/40 focus-within:ring-ring/40 relative flex min-h-48 flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-colors focus-within:ring-3',
                    isDragging && 'border-primary bg-primary/5',
                    form.formState.errors.file && 'border-destructive/60',
                  )}
                  onDragEnter={(event) => {
                    event.preventDefault();
                    if (!form.formState.isSubmitting) setIsDragging(true);
                  }}
                  onDragLeave={(event) => {
                    event.preventDefault();
                    setIsDragging(false);
                  }}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    event.preventDefault();
                    setIsDragging(false);
                    if (form.formState.isSubmitting) return;
                    form.clearErrors('root');
                    field.onChange(event.dataTransfer.files?.[0]);
                    onFileChange();
                  }}
                >
                  <Input
                    accept={documentFileAccept}
                    aria-describedby={
                      form.formState.errors.file
                        ? 'hashing-file-error'
                        : 'hashing-file-hint'
                    }
                    aria-invalid={Boolean(form.formState.errors.file)}
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    disabled={form.formState.isSubmitting}
                    id="hashing-file"
                    name={field.name}
                    onBlur={field.onBlur}
                    onChange={(event) => {
                      form.clearErrors('root');
                      field.onChange(event.target.files?.[0]);
                      onFileChange();
                    }}
                    ref={field.ref}
                    type="file"
                  />
                  <span className="bg-primary/10 text-primary ring-primary/10 flex size-12 items-center justify-center rounded-2xl ring-1">
                    {selectedFile instanceof File ? (
                      <FileCheck2 aria-hidden="true" className="size-6" />
                    ) : (
                      <FileUp aria-hidden="true" className="size-6" />
                    )}
                  </span>
                  {selectedFile instanceof File ? (
                    <>
                      <p className="mt-4 max-w-full truncate font-medium">
                        {selectedFile.name}
                      </p>
                      <p className="text-muted-foreground mt-1 text-xs">
                        {selectedFile.type || 'Không có thông tin loại file'} ·{' '}
                        {formatFileSize(selectedFile.size)}
                      </p>
                      <p className="text-primary mt-3 text-sm font-medium">
                        Chọn file khác
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="mt-4 font-medium">Kéo thả file vào đây</p>
                      <p className="text-muted-foreground mt-1 text-sm">
                        hoặc nhấn để chọn từ thiết bị
                      </p>
                    </>
                  )}
                </div>
              </FormField>
            )}
          />

          <Button
            className="w-full"
            disabled={
              form.formState.isSubmitting ||
              !selectedFile ||
              !form.formState.isValid
            }
            type="submit"
          >
            {form.formState.isSubmitting ? (
              <LoaderCircle aria-hidden="true" className="animate-spin" />
            ) : (
              <FileUp aria-hidden="true" />
            )}
            {form.formState.isSubmitting ? 'Đang tính hash…' : 'Tính SHA-256'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
