export const AVATAR_OUTPUT_SIZE = 512;
export const AVATAR_MIN_ZOOM = 1;
export const AVATAR_MAX_ZOOM = 4;
export const AVATAR_MAX_FILE_SIZE = 5 * 1024 * 1024;
export const AVATAR_ACCEPT = 'image/jpeg,image/png,image/webp';

export type AvatarRotation = 0 | 90 | 180 | 270;

export interface AvatarOffset {
  x: number;
  y: number;
}

export interface AvatarCropInput {
  imageWidth: number;
  imageHeight: number;
  rotation: AvatarRotation;
  zoom: number;
  /** Cạnh khung vuông (px) của canvas. */
  size: number;
}

/** Kích thước ảnh đã xoay sau khi phóng to để phủ kín khung vuông. */
export function getDrawnSize({
  imageWidth,
  imageHeight,
  rotation,
  zoom,
  size,
}: AvatarCropInput) {
  const rotated = rotation === 90 || rotation === 270;
  const width = rotated ? imageHeight : imageWidth;
  const height = rotated ? imageWidth : imageHeight;
  const scale = (size / Math.min(width, height)) * zoom;
  return { scale, width: width * scale, height: height * scale };
}

/** Giữ ảnh luôn phủ kín khung, không để lộ vùng trống. */
export function clampOffset(
  offset: AvatarOffset,
  input: AvatarCropInput,
): AvatarOffset {
  const { width, height } = getDrawnSize(input);
  const maxX = Math.max(0, (width - input.size) / 2);
  const maxY = Math.max(0, (height - input.size) / 2);
  return {
    x: Math.min(maxX, Math.max(-maxX, offset.x)),
    y: Math.min(maxY, Math.max(-maxY, offset.y)),
  };
}

export function isAvatarFileTypeAllowed(file: File): boolean {
  return ['image/jpeg', 'image/png', 'image/webp'].includes(file.type);
}

export function validateAvatarFile(file: File): string | null {
  if (!isAvatarFileTypeAllowed(file)) {
    return 'Chỉ chấp nhận ảnh JPG, PNG hoặc WebP.';
  }
  if (file.size === 0) return 'Ảnh không được để trống.';
  if (file.size > AVATAR_MAX_FILE_SIZE) {
    return 'Ảnh không được vượt quá 5 MiB.';
  }
  return null;
}
