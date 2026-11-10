import { describe, expect, it } from 'vitest';

import { clampOffset, getDrawnSize, validateAvatarFile } from './avatar-crop';

const landscape = {
  imageWidth: 2000,
  imageHeight: 1000,
  rotation: 0 as const,
  zoom: 1,
  size: 500,
};

describe('avatar crop', () => {
  it('covers the square frame using the shorter side', () => {
    const drawn = getDrawnSize(landscape);
    expect(drawn.height).toBe(500);
    expect(drawn.width).toBe(1000);
  });

  it('swaps the sides when rotated by 90 degrees', () => {
    const drawn = getDrawnSize({ ...landscape, rotation: 90 });
    expect(drawn.width).toBe(500);
    expect(drawn.height).toBe(1000);
  });

  it('keeps the image covering the frame', () => {
    expect(clampOffset({ x: 900, y: 900 }, landscape)).toEqual({
      x: 250,
      y: 0,
    });
    expect(clampOffset({ x: -900, y: 5 }, { ...landscape, zoom: 2 })).toEqual({
      x: -750,
      y: 5,
    });
  });

  it('validates avatar files', () => {
    const png = new File(['x'], 'a.png', { type: 'image/png' });
    const gif = new File(['x'], 'a.gif', { type: 'image/gif' });
    expect(validateAvatarFile(png)).toBeNull();
    expect(validateAvatarFile(gif)).toMatch(/JPG, PNG hoặc WebP/);
  });
});
