import { z } from 'zod';

export const maxDocumentFileSize = 20 * 1024 * 1024;

export const documentFileAccept =
  '.pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg';

const supportedMimeTypes = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
]);
const supportedExtensions = ['.pdf', '.png', '.jpg', '.jpeg'];

export function hasSupportedFileMetadata(file: File): boolean {
  const normalizedName = file.name.toLowerCase();
  return (
    supportedMimeTypes.has(file.type.toLowerCase()) ||
    supportedExtensions.some((extension) => normalizedName.endsWith(extension))
  );
}

export const documentFileSchema = z.object({
  file: z
    .instanceof(File, { message: 'Vui lòng chọn một tệp.' })
    .refine((file) => file.size > 0, 'Tệp không được để trống.')
    .refine(
      (file) => file.size <= maxDocumentFileSize,
      'Tệp không được vượt quá 20 MiB.',
    )
    .refine(hasSupportedFileMetadata, 'Chỉ chấp nhận tệp PDF, PNG hoặc JPEG.'),
});

export type DocumentFileFormValues = z.infer<typeof documentFileSchema>;
