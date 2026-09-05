import { z } from 'zod';

export const signerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Họ tên người ký phải có ít nhất 2 ký tự.')
    .max(255, 'Họ tên người ký không được vượt quá 255 ký tự.'),
  email: z
    .string()
    .trim()
    .min(1, 'Email là bắt buộc.')
    .max(320, 'Email không được vượt quá 320 ký tự.')
    .email('Email không đúng định dạng.'),
  signerRole: z
    .string()
    .trim()
    .max(100, 'Vai trò ký không được vượt quá 100 ký tự.'),
});

export type SignerFormValues = z.infer<typeof signerSchema>;
