import { z } from 'zod';

const canonicalSha256Pattern = /^0x[0-9a-f]{64}$/;

export const appendixSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, 'Mã phụ lục là bắt buộc.')
    .max(100, 'Mã phụ lục không được vượt quá 100 ký tự.'),
  title: z
    .string()
    .trim()
    .min(2, 'Tên phụ lục phải có ít nhất 2 ký tự.')
    .max(500, 'Tên phụ lục không được vượt quá 500 ký tự.'),
  fileUrl: z
    .string()
    .trim()
    .min(1, 'URL tài liệu là bắt buộc.')
    .max(2048, 'URL không được vượt quá 2048 ký tự.')
    .url('URL tài liệu không hợp lệ.')
    .refine(
      (value) => value.startsWith('http://') || value.startsWith('https://'),
      'URL phải sử dụng giao thức http hoặc https.',
    ),
  fileHash: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      canonicalSha256Pattern,
      'Hash phải là SHA-256 chữ thường gồm tiền tố 0x và 64 ký tự hex.',
    ),
  effectiveDate: z.string(),
});

export type AppendixFormValues = z.infer<typeof appendixSchema>;
