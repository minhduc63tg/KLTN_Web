import type { StatusTone } from '@/lib/status-tone';

export const entityAvatarPalette = [
  'primary',
  'info',
  'success',
  'warning',
  'ai',
  'orange',
] as const satisfies readonly StatusTone[];

export type EntityAvatarTone = (typeof entityAvatarPalette)[number];

/** Stable palette tone for a name, so the same entity always keeps its colour. */
export function getEntityAvatarTone(name: string): EntityAvatarTone {
  let hash = 0;
  for (const char of name.trim().toLocaleLowerCase('vi-VN')) {
    hash = (hash * 31 + (char.codePointAt(0) ?? 0)) >>> 0;
  }
  return entityAvatarPalette[hash % entityAvatarPalette.length] ?? 'primary';
}
