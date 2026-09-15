import { z } from 'zod';
import { documentFileSchema } from '@/lib/validation/document-file';

const appendixMetadataSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, 'Mã phụ lục là bắt buộc.')
    .max(100, 'Mã phụ lục không được vượt quá 100 ký tự.'),
  title: z
    .string()
    .trim()
    .min(2, 'Tên phụ lục phải có ít nhất 2 ký tự.')
    .max(500, 'Tên phụ lục không được vượt quá 500 ký tự.'),
  effectiveDate: z.string(),
});

export const createAppendixSchema = appendixMetadataSchema.extend({
  file: documentFileSchema.shape.file,
});

export const updateAppendixSchema = appendixMetadataSchema.extend({
  file: documentFileSchema.shape.file.optional(),
});

export type AppendixFormValues = z.infer<typeof updateAppendixSchema>;
