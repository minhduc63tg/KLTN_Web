import { z } from 'zod';

const phonePattern = /^\+?[0-9][0-9 .()-]{6,29}$/;

export const profileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Họ tên phải có ít nhất 2 ký tự.')
    .max(255, 'Họ tên không được vượt quá 255 ký tự.'),
  phone: z
    .string()
    .trim()
    .max(30, 'Số điện thoại không được vượt quá 30 ký tự.')
    .refine(
      (value) => value === '' || phonePattern.test(value),
      'Số điện thoại không đúng định dạng.',
    ),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
