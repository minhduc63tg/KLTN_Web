import { z } from 'zod';
import { documentFileSchema } from '@/lib/validation/document-file';

export const contractVersionSchema = z.object({
  file: documentFileSchema.shape.file,
  changeNote: z
    .string()
    .trim()
    .max(1000, 'Ghi chú thay đổi không được vượt quá 1000 ký tự.'),
});

export type ContractVersionFormValues = z.infer<typeof contractVersionSchema>;
