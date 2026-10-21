import { z } from 'zod';
import { loginSchema } from './auth-schemas';

export const forgotPasswordSchema = loginSchema.pick({ email: true });
export const resetPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(12, 'Mật khẩu phải có ít nhất 12 ký tự.')
      .max(128, 'Mật khẩu không được vượt quá 128 ký tự.'),
    confirmPassword: z.string().min(1, 'Vui lòng xác nhận mật khẩu.'),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Mật khẩu xác nhận không khớp.',
  });

export function readPasswordResetToken(hash: string): string | null {
  const token = new URLSearchParams(hash.replace(/^#/, '')).get('token');
  return token && /^[A-Za-z0-9_-]{43}$/.test(token) ? token : null;
}

export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
