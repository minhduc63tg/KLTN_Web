import { z } from 'zod';

export const contractSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(1, 'Mã hợp đồng là bắt buộc.')
      .max(100, 'Mã hợp đồng không được vượt quá 100 ký tự.'),
    title: z
      .string()
      .trim()
      .min(2, 'Tên hợp đồng phải có ít nhất 2 ký tự.')
      .max(500, 'Tên hợp đồng không được vượt quá 500 ký tự.'),
    partnerId: z.string(),
    effectiveDate: z.string(),
    expiryDate: z.string(),
  })
  .superRefine((values, context) => {
    if (
      values.effectiveDate &&
      values.expiryDate &&
      values.expiryDate < values.effectiveDate
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Ngày hết hạn phải từ ngày hiệu lực trở đi.',
        path: ['expiryDate'],
      });
    }
  });

export type ContractFormValues = z.infer<typeof contractSchema>;
