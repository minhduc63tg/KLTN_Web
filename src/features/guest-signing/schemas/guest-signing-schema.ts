import { z } from 'zod';

import { normalizeInvitationInput } from '../utils/invitation-link';

export const guestInvitationSchema = z.object({
  invitationToken: z
    .string()
    .max(2048, 'Nội dung dán vào quá dài.')
    .transform(normalizeInvitationInput)
    .pipe(
      z
        .string()
        .min(32, 'Invitation token phải có ít nhất 32 ký tự.')
        .max(256, 'Invitation token không được vượt quá 256 ký tự.'),
    ),
});

export const guestOtpSchema = z.object({
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'OTP phải gồm đúng 6 chữ số.'),
});

export type GuestInvitationFormValues = z.infer<typeof guestInvitationSchema>;
export type GuestOtpFormValues = z.infer<typeof guestOtpSchema>;
