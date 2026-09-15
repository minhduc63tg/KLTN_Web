import { z } from 'zod';

export const maxSignatureImageSize = 5 * 1024 * 1024;
export const signatureImageAccept = '.png,.jpg,.jpeg,image/png,image/jpeg';

export const signatureImageSchema = z
  .instanceof(File, { message: 'Vui lòng chọn ảnh chữ ký.' })
  .refine((file) => file.size > 0, 'Ảnh chữ ký không được để trống.')
  .refine(
    (file) => file.size <= maxSignatureImageSize,
    'Ảnh chữ ký không được vượt quá 5 MiB.',
  )
  .refine((file) => {
    const name = file.name.toLowerCase();
    return (
      file.type === 'image/png' ||
      file.type === 'image/jpeg' ||
      name.endsWith('.png') ||
      name.endsWith('.jpg') ||
      name.endsWith('.jpeg')
    );
  }, 'Chỉ chấp nhận ảnh chữ ký PNG hoặc JPEG.');
