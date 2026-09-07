import { zodResolver } from '@hookform/resolvers/zod';
import {
  FileKey2,
  FilePlus2,
  LoaderCircle,
  MessageSquareText,
} from 'lucide-react';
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
import { Textarea } from '@/components/ui/textarea';
import { FormApiError } from '@/features/auth/components/form-api-error';

import {
  contractVersionSchema,
  type ContractVersionFormValues,
} from '../schemas/contract-version-schema';
import { getContractErrorMessage } from '../utils/contract-error-message';

interface ContractVersionFormProps {
  cancelTo: string;
  onSubmit: (values: ContractVersionFormValues) => Promise<void>;
}

const emptyValues: ContractVersionFormValues = {
  fileUrl: '',
  fileHash: '',
  changeNote: '',
};

export function ContractVersionForm({
  cancelTo,
  onSubmit,
}: ContractVersionFormProps) {
  const form = useForm<ContractVersionFormValues>({
    resolver: zodResolver(contractVersionSchema),
    defaultValues: emptyValues,
  });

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
        <CardTitle>Tài liệu phiên bản</CardTitle>
        <CardDescription>
          Số phiên bản được cấp tự động sau khi tạo thành công.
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
            description="Liên kết file đã lưu với mã SHA-256 được tính từ chính file đó."
            icon={FileKey2}
            title="Tài liệu xác thực"
          >
            <div className="space-y-5">
              <Alert>
                <AlertTitle>Chuẩn bị file trước khi tạo phiên bản</AlertTitle>
                <AlertDescription>
                  Công cụ hiện chỉ lưu URL và mã hash, không tải file lên kho
                  lưu trữ. Bạn có thể dùng trang Tính hash tài liệu để lấy
                  SHA-256.
                </AlertDescription>
              </Alert>
              <FormField
                error={form.formState.errors.fileUrl?.message}
                hint="Bắt buộc, dùng giao thức http hoặc https."
                id="version-file-url"
                label="URL tài liệu"
              >
                <Input
                  aria-invalid={Boolean(form.formState.errors.fileUrl)}
                  autoComplete="url"
                  id="version-file-url"
                  maxLength={2048}
                  placeholder="https://storage.example.com/contracts/document.pdf"
                  type="url"
                  {...form.register('fileUrl')}
                />
              </FormField>
              <FormField
                error={form.formState.errors.fileHash?.message}
                hint="Định dạng 0x + 64 ký tự hex chữ thường."
                id="version-file-hash"
                label="SHA-256 của tài liệu"
              >
                <Input
                  aria-invalid={Boolean(form.formState.errors.fileHash)}
                  autoCapitalize="none"
                  autoComplete="off"
                  className="font-mono text-xs"
                  id="version-file-hash"
                  maxLength={66}
                  placeholder="0x0123456789abcdef…"
                  spellCheck={false}
                  {...form.register('fileHash')}
                />
              </FormField>
            </div>
          </FormSection>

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
        </form>
      </CardContent>
      <CardFooter className="bg-card/95 border-border/70 sticky bottom-0 z-10 flex-col-reverse gap-3 border-t py-4 backdrop-blur sm:static sm:flex-row sm:justify-end sm:border-t-0 sm:py-0 sm:backdrop-blur-none">
        <Button asChild className="w-full sm:w-auto" variant="outline">
          <Link to={cancelTo}>Huỷ</Link>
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
          {form.formState.isSubmitting ? 'Đang tạo…' : 'Tạo phiên bản'}
        </Button>
      </CardFooter>
    </Card>
  );
}
