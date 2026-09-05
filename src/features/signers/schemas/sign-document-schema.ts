import { z } from 'zod';

export const signDocumentSchema = z.object({
  signatureImageUrl: z
    .string()
    .trim()
    .min(1, 'URL ảnh chữ ký là bắt buộc.')
    .max(2048, 'URL ảnh chữ ký không được vượt quá 2048 ký tự.')
    .url('URL ảnh chữ ký không hợp lệ.')
    .refine(
      (value) => value.startsWith('http://') || value.startsWith('https://'),
      'URL ảnh chữ ký phải sử dụng giao thức http hoặc https.',
    ),
});

export type SignDocumentFormValues = z.infer<typeof signDocumentSchema>;
