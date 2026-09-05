import { z } from 'zod';

const phonePattern = /^\+?[0-9][0-9 .()-]{6,29}$/;

export const partnerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Tên đối tác phải có ít nhất 2 ký tự.')
    .max(255, 'Tên đối tác không được vượt quá 255 ký tự.'),
  email: z
    .string()
    .trim()
    .max(320, 'Email không được vượt quá 320 ký tự.')
    .refine(
      (value) => value === '' || z.string().email().safeParse(value).success,
      'Email không đúng định dạng.',
    ),
  phone: z
    .string()
    .trim()
    .max(30, 'Số điện thoại không được vượt quá 30 ký tự.')
    .refine(
      (value) => value === '' || phonePattern.test(value),
      'Số điện thoại không đúng định dạng.',
    ),
  address: z.string().trim().max(500, 'Địa chỉ không được vượt quá 500 ký tự.'),
});

export type PartnerFormValues = z.infer<typeof partnerSchema>;
