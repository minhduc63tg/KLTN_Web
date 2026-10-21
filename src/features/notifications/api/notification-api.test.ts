import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/lib/api/api-client';
import {
  getReminderOverview,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  notificationKeys,
  remindSigner,
} from './notification-api';
vi.mock('@/lib/api/api-client', () => ({
  apiClient: { get: vi.fn(), post: vi.fn() },
}));
describe('Notification API boundaries', () => {
  beforeEach(() => vi.clearAllMocks());
  it('keeps inbox cache keys separate between authenticated users', () => {
    expect(notificationKeys.list('alice', 1, 20)).not.toEqual(
      notificationKeys.list('bob', 1, 20),
    );
  });
  it('requests only server-scoped notifications, with no userId override', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({
      data: {
        items: [],
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 0,
        unreadCount: 0,
      },
    });
    await listNotifications();
    expect(apiClient.get).toHaveBeenCalledWith('/notifications', {
      params: { page: 1, limit: 20 },
    });
  });
  it('uses independent contract/appendix reminder endpoints', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({
      data: { intervalHours: 24, emailEnabled: true, items: [] },
    });
    await getReminderOverview('appendix', 'appendix-id');
    expect(apiClient.get).toHaveBeenCalledWith(
      '/appendices/appendix-id/reminders',
    );
  });
  it('does not replace guest invitation tokens to remind a signer', async () => {
    vi.mocked(apiClient.post).mockResolvedValue({});
    await remindSigner('signer-id');
    expect(apiClient.post).toHaveBeenCalledWith('/signers/signer-id/remind');
  });
  it('marks one/all notifications using protected endpoints', async () => {
    vi.mocked(apiClient.post).mockResolvedValue({});
    await markNotificationRead('id');
    await markAllNotificationsRead();
    expect(apiClient.post).toHaveBeenCalledWith('/notifications/id/read');
    expect(apiClient.post).toHaveBeenCalledWith('/notifications/read-all');
  });
});
