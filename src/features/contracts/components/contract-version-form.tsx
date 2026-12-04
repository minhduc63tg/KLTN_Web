import { zodResolver } from '@hookform/resolvers/zod';
import {
  FileCheck2,
  FilePlus2,
  FileUp,
  LoaderCircle,
  MessageSquareText,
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
import { Textarea } from '@/components/ui/textarea';
import { FormApiError } from '@/features/auth/components/form-api-error';
import { formatFileSize } from '@/lib/formatters/file-size';
import { documentFileAccept } from '@/lib/validation/document-file';

import {
  contractVersionSchema,
  type ContractVersionFormValues,
} from '../schemas/contract-version-schema';
import { getContractErrorMessage } from '../utils/contract-error-message';

interface ContractVersionFormProps {
  cancelTo: string;
  initialVersion?: boolean;
  onSubmit: (values: ContractVersionFormValues) => Promise<void>;
}

export function ContractVersionForm({
  cancelTo,
  initialVersion = false,
  onSubmit,
}: ContractVersionFormProps) {
  const form = useForm<ContractVersionFormValues>({
    resolver: zodResolver(contractVersionSchema),
    defaultValues: { file: undefined, changeNote: '' },
  });
  const selectedFile = useWatch({ control: form.control, name: 'file' });

  const handleSubmit = form.handleSubmit(async (values) => {
    form.clearErrors('root');
    try {
      await onSubmit(values);
    } catch (error) {
      form.setError('root', {
        message: getContractErrorMessage(
          error,
          'Không thể tạo phiên bản hợp đồng. Vui lòng thử lại.',
        ),
      });
    }
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {initialVersion ? 'Tài liệu hợp đồng' : 'Tài liệu phiên bản'}
        </CardTitle>
        <CardDescription>
          {initialVersion
            ? 'Tải tài liệu đầu tiên để hoàn tất việc tạo hợp đồng. Tệp được lưu nguyên bản và hệ thống tự tính mã SHA-256.'
            : 'Hệ thống sẽ lưu nguyên bản tệp, tính mã SHA-256 và tự cấp số phiên bản.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <form
          className="space-y-5"
          id="contract-version-form"
          noValidate
          onSubmit={handleSubmit}
        >
          <FormApiError message={form.formState.errors.root?.message} />
          <FormSection
            description="Chọn file PDF, PNG hoặc JPEG. URL và SHA-256 do backend tạo từ chính bytes được tải lên."
            icon={FileUp}
            title="Tài liệu xác thực"
          >
            <div className="space-y-5">
              <Alert>
                <AlertTitle>File được xử lý ở máy chủ</AlertTitle>
                <AlertDescription>
                  Không cần nhập URL hoặc hash thủ công. Dung lượng tối đa 20
                  MiB và nội dung file sẽ được kiểm tra trước khi lưu.
                </AlertDescription>
              </Alert>
              <Controller
                control={form.control}
                name="file"
                render={({ field }) => (
                  <FormField
                    error={form.formState.errors.file?.message}
                    hint="PDF, PNG hoặc JPEG; tối đa 20 MiB."
                    id="version-file"
                    label="Tệp tài liệu"
                  >
                    <FileInput
                      accept={documentFileAccept}
                      aria-invalid={Boolean(form.formState.errors.file)}
                      disabled={form.formState.isSubmitting}
                      id="version-file"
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
                <div className="bg-surface-subtle/70 border-border/60 flex items-center gap-3 rounded-xl border p-4">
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

          {!initialVersion ? (
            <FormSection
              description="Ghi lại điểm khác biệt để người xem hiểu mục đích của phiên bản mới."
              icon={MessageSquareText}
              title="Nội dung thay đổi"
            >
              <FormField
                error={form.formState.errors.changeNote?.message}
                hint="Không bắt buộc, tối đa 1000 ký tự."
                id="version-change-note"
                label="Ghi chú thay đổi"
              >
                <Textarea
                  aria-invalid={Boolean(form.formState.errors.changeNote)}
                  id="version-change-note"
                  maxLength={1000}
                  placeholder="Mô tả nội dung thay đổi của phiên bản này"
                  {...form.register('changeNote')}
                />
              </FormField>
            </FormSection>
          ) : null}
        </form>
      </CardContent>
      <CardFooter className="bg-card/95 border-border/70 sticky bottom-0 z-10 flex-col-reverse gap-3 border-t py-4 backdrop-blur sm:static sm:flex-row sm:justify-end sm:border-t-0 sm:py-0 sm:backdrop-blur-none">
        <Button asChild className="w-full sm:w-auto" variant="outline">
          <Link to={cancelTo}>
            {initialVersion ? 'Lưu bản nháp, làm sau' : 'Huỷ'}
          </Link>
        </Button>
        <Button
          className="w-full sm:w-auto"
          disabled={form.formState.isSubmitting}
          form="contract-version-form"
          type="submit"
        >
          {form.formState.isSubmitting ? (
            <LoaderCircle aria-hidden="true" className="animate-spin" />
          ) : (
            <FilePlus2 aria-hidden="true" />
          )}
          {form.formState.isSubmitting
            ? 'Đang tải lên…'
            : initialVersion
              ? 'Hoàn tất tạo hợp đồng'
              : 'Tạo phiên bản'}
        </Button>
      </CardFooter>
    </Card>
  );
}
