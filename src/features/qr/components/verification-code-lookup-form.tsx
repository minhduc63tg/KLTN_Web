import { zodResolver } from '@hookform/resolvers/zod';
import { Search } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { FormField } from '@/components/common/form-field';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';

import { extractVerificationCode } from '../utils/verification-code';

const lookupSchema = z.object({
  input: z
    .string()
    .trim()
    .min(1, 'Hãy dán mã hoặc liên kết xác minh.')
    .max(2048, 'Nội dung dán vào quá dài.')
    .refine(
      (value) => extractVerificationCode(value) !== null,
      'Không nhận ra mã xác minh. Hãy dán đúng mã hoặc liên kết có dạng …/verify/<mã>.',
    ),
});

type LookupValues = z.infer<typeof lookupSchema>;

interface VerificationCodeLookupFormProps {
  onSubmitCode: (code: string) => void;
}

export function VerificationCodeLookupForm({
  onSubmitCode,
}: VerificationCodeLookupFormProps) {
  const form = useForm<LookupValues>({
    resolver: zodResolver(lookupSchema),
    defaultValues: { input: '' },
  });

  const handleSubmit = form.handleSubmit((values) => {
    const code = extractVerificationCode(values.input);
    if (code) onSubmitCode(code);
  });

  return (
    <Card>
      <CardHeader>
        <div className="bg-primary/10 text-primary mb-2 flex size-10 items-center justify-center rounded-lg">
          <Search aria-hidden="true" className="size-5" />
        </div>
        <CardTitle>Nhập mã xác minh</CardTitle>
        <CardDescription className="leading-6">
          Mã xác minh nằm trong mã QR hoặc liên kết do người gửi tài liệu cung
          cấp. Bạn có thể dán cả liên kết hoặc chỉ phần mã.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-5" noValidate onSubmit={handleSubmit}>
          <FormField
            error={form.formState.errors.input?.message}
            hint="Ví dụ: https://…/verify/AbC123… hoặc chỉ AbC123…"
            id="verification-code-input"
            label="Mã hoặc liên kết xác minh"
          >
            <Input
              aria-invalid={Boolean(form.formState.errors.input)}
              autoComplete="off"
              autoFocus
              className="font-mono text-xs"
              id="verification-code-input"
              maxLength={2048}
              placeholder="Dán mã hoặc liên kết xác minh"
              {...form.register('input')}
            />
          </FormField>
          <Button className="w-full" type="submit">
            <Search aria-hidden="true" />
            Xác minh tài liệu
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
