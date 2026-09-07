import { zodResolver } from '@hookform/resolvers/zod';
import { FileKey2, Files, LoaderCircle, Save } from 'lucide-react';
import { useForm } from 'react-hook-form';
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
import { Input } from '@/components/ui/input';
import { FormApiError } from '@/features/auth/components/form-api-error';

import {
  appendixSchema,
  type AppendixFormValues,
} from '../schemas/appendix-schema';
import { getAppendixErrorMessage } from '../utils/appendix-error-message';

interface AppendixFormProps {
  title: string;
  description: string;
  submitLabel: string;
  cancelTo: string;
  defaultValues?: AppendixFormValues;
  onSubmit: (values: AppendixFormValues) => Promise<void>;
}

const emptyValues: AppendixFormValues = {
  code: '',
  title: '',
  fileUrl: '',
  fileHash: '',
  effectiveDate: '',
};

export function AppendixForm({
  title,
  description,
  submitLabel,
  cancelTo,
  defaultValues = emptyValues,
  onSubmit,
}: AppendixFormProps) {
  const form = useForm<AppendixFormValues>({
    resolver: zodResolver(appendixSchema),
    defaultValues,
  });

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
            description="Dùng URL của file đã lưu và mã SHA-256 được tính từ chính file đó."
            icon={FileKey2}
            title="Tài liệu xác thực"
          >
            <div className="space-y-5">
              <Alert>
                <AlertTitle>Chuẩn bị file trước khi lưu</AlertTitle>
                <AlertDescription>
                  Công cụ hiện chỉ lưu URL và mã hash, không tải file lên kho
                  lưu trữ. Phụ lục dùng trực tiếp thông tin file này và không có
                  phiên bản riêng.
                </AlertDescription>
              </Alert>
              <FormField
                error={form.formState.errors.fileUrl?.message}
                hint="Bắt buộc, dùng giao thức http hoặc https."
                id="appendix-file-url"
                label="URL tài liệu"
              >
                <Input
                  aria-invalid={Boolean(form.formState.errors.fileUrl)}
                  autoComplete="url"
                  id="appendix-file-url"
                  maxLength={2048}
                  placeholder="https://storage.example.com/appendices/document.pdf"
                  type="url"
                  {...form.register('fileUrl')}
                />
              </FormField>
              <FormField
                error={form.formState.errors.fileHash?.message}
                hint="Định dạng 0x + 64 ký tự hex chữ thường."
                id="appendix-file-hash"
                label="SHA-256 của tài liệu"
              >
                <Input
                  aria-invalid={Boolean(form.formState.errors.fileHash)}
                  autoCapitalize="none"
                  autoComplete="off"
                  className="font-mono text-xs"
                  id="appendix-file-hash"
                  maxLength={66}
                  placeholder="0x0123456789abcdef…"
                  spellCheck={false}
                  {...form.register('fileHash')}
                />
              </FormField>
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
          {form.formState.isSubmitting ? 'Đang lưu…' : submitLabel}
        </Button>
      </CardFooter>
    </Card>
  );
}
