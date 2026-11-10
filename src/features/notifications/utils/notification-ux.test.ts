import { describe, expect, it } from 'vitest';
import type { ReminderItem } from '../api/notification-api';
import {
  emailStatusLabel,
  emailStatusVisual,
  notificationActionPath,
  notificationTypeVisual,
  reminderDisabledReason,
} from './notification-ux';
const item: ReminderItem = {
  signerId: 'signer',
  fullName: 'Name',
  email: 'test@example.com',
  blockedReason: null,
  nextAllowedAt: null,
  latest: null,
};
describe('Notification UX', () => {
  it('does not claim delivery for a queued email or mailbox receipt for a submitted email', () => {
    expect(emailStatusLabel('PENDING')).toContain('chờ');
    expect(emailStatusLabel('SENT')).toContain('Nhà cung cấp');
    expect(emailStatusLabel('FAILED')).toContain('thất bại');
  });
  it('disables a reminder until the server-provided cooldown ends', () => {
    expect(
      reminderDisabledReason(
        { ...item, nextAllowedAt: '2026-10-22T00:00:00Z' },
        Date.parse('2026-10-21T00:00:00Z'),
      ),
    ).toContain('24 giờ');
    expect(
      reminderDisabledReason(
        { ...item, nextAllowedAt: '2026-10-22T00:00:00Z' },
        Date.parse('2026-10-22T00:00:00Z'),
      ),
    ).toBeNull();
  });
  it('explains that an expired/failed guest invitation needs renewal instead of more reminder emails', () => {
    expect(
      reminderDisabledReason({
        ...item,
        blockedReason: 'INVITATION_RENEWAL_REQUIRED',
      }),
    ).toContain('gửi lại lời mời');
  });
  it.each([
    'https://evil.test',
    '//evil.test',
    '/app/signing?secret=value',
    '/app/admin/users',
    '/app/signing#token=secret',
  ])('rejects unsafe notification navigation %s', (path) => {
    expect(notificationActionPath(path)).toBeNull();
  });
  it.each([
    '/app/signing',
    '/app/contracts/c5ba98bd-0ab4-4658-af11-83dad186251b',
    '/app/contracts/c5ba98bd-0ab4-4658-af11-83dad186251b/appendices/7a6d4551-94a7-4434-9c92-c169726399a7',
  ])('permits known safe workflow destination %s', (path) => {
    expect(notificationActionPath(path)).toBe(path);
  });
});

describe('Notification visuals', () => {
  it('gives every notification type its own icon and tone', () => {
    const types = [
      'SIGNING_REMINDER',
      'SIGNING_COMPLETED',
      'DOCUMENT_EXPIRED',
      'GUEST_DOCUMENT_READY',
    ] as const;
    const visuals = types.map(notificationTypeVisual);
    expect(new Set(visuals.map((v) => v.icon)).size).toBe(types.length);
    expect(new Set(visuals.map((v) => v.tone)).size).toBe(types.length);
  });

  it('marks failed email delivery as destructive', () => {
    expect(emailStatusVisual('FAILED').tone).toBe('destructive');
    expect(emailStatusVisual('SENT').label).toBe(emailStatusLabel('SENT'));
  });
});
