import { zodResolver } from '@hookform/resolvers/zod';
import {
  ExternalLink,
  FileCheck2,
  Files,
  FileUp,
  LoaderCircle,
  Save,
} from 'lucide-react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Link } from 'react-router-dom';

import { FormField } from '@/components/common/form-field';
import { FormSection } from '@/components/common/form-section';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { FileInput } from '@/components/ui/file-input';
import { Input } from '@/components/ui/input';
import { FormApiError } from '@/features/auth/components/form-api-error';
import { formatFileSize } from '@/lib/formatters/file-size';
import { documentFileAccept } from '@/lib/validation/document-file';

import {
  createAppendixSchema,
  updateAppendixSchema,
  type AppendixFormValues,
} from '../schemas/appendix-schema';
import { getAppendixErrorMessage } from '../utils/appendix-error-message';

interface AppendixFormProps {
  title: string;
  description: string;
  submitLabel: string;
  cancelTo: string;
  defaultValues?: AppendixFormValues;
  currentFile?: { url: string; hash: string };
  fileRequired?: boolean;
  onSubmit: (values: AppendixFormValues) => Promise<void>;
}

const emptyValues: AppendixFormValues = {
  code: '',
  title: '',
  file: undefined,
  effectiveDate: '',
};

export function AppendixForm({
  title,
  description,
  submitLabel,
  cancelTo,
  defaultValues = emptyValues,
  currentFile,
  fileRequired = false,
  onSubmit,
}: AppendixFormProps) {
  const form = useForm<AppendixFormValues>({
    resolver: zodResolver(
      fileRequired ? createAppendixSchema : updateAppendixSchema,
    ),
    defaultValues,
  });
  const selectedFile = useWatch({ control: form.control, name: 'file' });

  const handleSubmit = form.handleSubmit(async (values) => {
    form.clearErrors('root');
    try {
      await onSubmit(values);
    } catch (error) {
      form.setError('root', {
        message: getAppendixErrorMessage(
          error,
          'Không thể lưu phụ lục. Vui lòng thử lại.',
        ),
      });
    }
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <form
          className="space-y-5"
          id="appendix-form"
          noValidate
          onSubmit={handleSubmit}
        >
          <FormApiError message={form.formState.errors.root?.message} />
          <FormSection
            description="Mã, tên và ngày hiệu lực giúp phân biệt phụ lục trong hợp đồng."
            icon={Files}
            title="Thông tin phụ lục"
          >
            <div className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField
                  error={form.formState.errors.code?.message}
                  hint="Duy nhất trong hợp đồng và được chuẩn hoá thành chữ hoa."
                  id="appendix-code"
                  label="Mã phụ lục"
                >
                  <Input
                    aria-invalid={Boolean(form.formState.errors.code)}
                    autoCapitalize="characters"
                    id="appendix-code"
                    maxLength={100}
                    placeholder="APP-001"
                    {...form.register('code')}
                  />
                </FormField>
                <FormField
                  error={form.formState.errors.effectiveDate?.message}
                  hint="Không bắt buộc"
                  id="appendix-effective-date"
                  label="Ngày hiệu lực"
                >
                  <Input
                    aria-invalid={Boolean(form.formState.errors.effectiveDate)}
                    id="appendix-effective-date"
                    type="date"
                    {...form.register('effectiveDate')}
                  />
                </FormField>
              </div>
              <FormField
                error={form.formState.errors.title?.message}
                id="appendix-title"
                label="Tên phụ lục"
              >
                <Input
                  aria-invalid={Boolean(form.formState.errors.title)}
                  id="appendix-title"
                  maxLength={500}
                  placeholder="Phụ lục điều chỉnh phạm vi công việc"
                  {...form.register('title')}
                />
              </FormField>
            </div>
          </FormSection>

          <FormSection
            description="Hệ thống lưu nguyên bản tệp và tự tính mã SHA-256 từ chính nội dung tệp."
            icon={FileUp}
            title="Tài liệu xác thực"
          >
            <div className="space-y-5">
              <Alert>
                <AlertTitle>
                  {fileRequired
                    ? 'File là bắt buộc'
                    : 'Có thể giữ file hiện tại'}
                </AlertTitle>
                <AlertDescription>
                  {fileRequired
                    ? 'Chọn PDF, PNG hoặc JPEG tối đa 20 MiB. Không cần nhập URL hay hash thủ công.'
                    : 'Chỉ chọn file mới khi muốn thay tài liệu. Hệ thống sẽ thay tệp và mã băm cùng lúc để tránh dữ liệu không khớp.'}
                </AlertDescription>
              </Alert>
              {currentFile ? (
                <div className="bg-surface-subtle/70 border-border/60 rounded-xl border p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm font-medium">File hiện tại</p>
                    <Button asChild size="sm" variant="outline">
                      <a
                        href={currentFile.url}
                        rel="noreferrer"
                        target="_blank"
                      >
                        Mở file
                        <ExternalLink aria-hidden="true" />
                      </a>
                    </Button>
                  </div>
                  <code className="bg-muted mt-3 block overflow-x-auto rounded p-2 text-xs">
                    {currentFile.hash}
                  </code>
                </div>
              ) : null}
              <Controller
                control={form.control}
                name="file"
                render={({ field }) => (
                  <FormField
                    error={form.formState.errors.file?.message}
                    hint={`${fileRequired ? 'Bắt buộc. ' : 'Không bắt buộc khi chỉnh sửa. '}PDF, PNG hoặc JPEG; tối đa 20 MiB.`}
                    id="appendix-file"
                    label={fileRequired ? 'Tệp phụ lục' : 'Tệp thay thế'}
                  >
                    <FileInput
                      accept={documentFileAccept}
                      aria-invalid={Boolean(form.formState.errors.file)}
                      disabled={form.formState.isSubmitting}
                      id="appendix-file"
                      name={field.name}
                      onBlur={field.onBlur}
                      onChange={(event) =>
                        field.onChange(event.target.files?.[0])
                      }
                      ref={field.ref}
                      fileName={
                        selectedFile instanceof File
                          ? selectedFile.name
                          : undefined
                      }
                    />
                  </FormField>
                )}
              />
              {selectedFile instanceof File ? (
                <div className="bg-primary/5 border-primary/20 flex items-center gap-3 rounded-xl border p-4">
                  <FileCheck2
                    aria-hidden="true"
                    className="text-primary size-5 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {selectedFile.name}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {selectedFile.type || 'Không rõ loại file'} ·{' '}
                      {formatFileSize(selectedFile.size)}
                    </p>
                  </div>
                </div>
              ) : null}
            </div>
          </FormSection>
        </form>
      </CardContent>
      <CardFooter className="bg-card/95 border-border/70 sticky bottom-0 z-10 flex-col-reverse gap-3 border-t py-4 backdrop-blur sm:static sm:flex-row sm:justify-end sm:border-t-0 sm:py-0 sm:backdrop-blur-none">
        <Button asChild className="w-full sm:w-auto" variant="outline">
          <Link to={cancelTo}>Huỷ</Link>
        </Button>
        <Button
          className="w-full sm:w-auto"
          disabled={form.formState.isSubmitting}
          form="appendix-form"
          type="submit"
        >
          {form.formState.isSubmitting ? (
            <LoaderCircle aria-hidden="true" className="animate-spin" />
          ) : (
            <Save aria-hidden="true" />
          )}
          {form.formState.isSubmitting ? 'Đang tải lên…' : submitLabel}
        </Button>
      </CardFooter>
    </Card>
  );
}
