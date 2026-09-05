import { zodResolver } from '@hookform/resolvers/zod';
import { LoaderCircle, Save } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';

import { FormField } from '@/components/common/form-field';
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
        <Alert>
          <AlertTitle>Phụ lục lưu metadata tài liệu trực tiếp</AlertTitle>
          <AlertDescription>
            API không có appendix version hoặc dịch vụ upload. URL phải trỏ tới
            file đã lưu bên ngoài; SHA-256 phải thuộc đúng file đó.
          </AlertDescription>
        </Alert>

        <form
          className="space-y-5"
          id="appendix-form"
          noValidate
          onSubmit={handleSubmit}
        >
          <FormApiError message={form.formState.errors.root?.message} />
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              error={form.formState.errors.code?.message}
              hint="Duy nhất trong hợp đồng; backend chuẩn hoá thành chữ hoa."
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
        </form>
      </CardContent>
      <CardFooter className="flex-col-reverse gap-3 sm:flex-row sm:justify-end">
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
