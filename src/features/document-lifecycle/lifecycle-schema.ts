import { z } from 'zod';
export const signingDecisionSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(5, 'Nhập lý do ít nhất 5 ký tự.')
    .max(1000, 'Lý do tối đa 1.000 ký tự.'),
});
export type SigningDecisionValues = z.infer<typeof signingDecisionSchema>;
