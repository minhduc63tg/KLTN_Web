import { zodResolver } from '@hookform/resolvers/zod';
import { FileUp, LoaderCircle } from 'lucide-react';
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
            <AlertTitle>
              Chỉ tính hash, không tải file lên kho lưu trữ
            </AlertTitle>
            <AlertDescription>
              Backend đọc bytes trong bộ nhớ để tính SHA-256 rồi trả kết quả.
              Endpoint này không lưu file hoặc tạo contract version.
            </AlertDescription>
          </Alert>

          <FormApiError message={form.formState.errors.root?.message} />

          <Controller
            control={form.control}
            name="file"
            render={({ field }) => (
              <FormField
                error={form.formState.errors.file?.message}
                hint="Frontend lọc metadata để hỗ trợ thao tác; backend vẫn kiểm tra chữ ký bytes thật của file."
                id="hashing-file"
                label="Tệp tài liệu"
              >
                <Input
                  accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
                  aria-invalid={Boolean(form.formState.errors.file)}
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
              </FormField>
            )}
          />

          {selectedFile instanceof File ? (
            <div className="bg-muted/60 grid gap-2 rounded-lg border p-4 text-sm sm:grid-cols-[1fr_auto] sm:items-center">
              <div className="min-w-0">
                <p className="truncate font-medium">{selectedFile.name}</p>
                <p className="text-muted-foreground mt-1 text-xs">
                  {selectedFile.type || 'Không có MIME metadata'}
                </p>
              </div>
              <p className="text-muted-foreground text-xs font-medium">
                {formatFileSize(selectedFile.size)}
              </p>
            </div>
          ) : null}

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
