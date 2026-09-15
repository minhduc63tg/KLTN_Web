import { z } from 'zod';
import { signatureImageSchema } from '@/lib/validation/signature-image';

export const signDocumentSchema = z.object({
  signature: signatureImageSchema,
  consent: z
    .boolean()
    .refine((value) => value, 'Bạn phải xác nhận đồng ý ký tài liệu này.'),
});

export type SignDocumentFormValues = z.infer<typeof signDocumentSchema>;
