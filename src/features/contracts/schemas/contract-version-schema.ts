import { z } from 'zod';

const canonicalSha256Pattern = /^0x[0-9a-f]{64}$/;

export const contractVersionSchema = z.object({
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
  changeNote: z
    .string()
    .trim()
    .max(1000, 'Ghi chú thay đổi không được vượt quá 1000 ký tự.'),
});

export type ContractVersionFormValues = z.infer<typeof contractVersionSchema>;
