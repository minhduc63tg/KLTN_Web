import { z } from 'zod';
import { apiClient } from '@/lib/api/api-client';

const deliverySchema = z.enum(['PENDING', 'SENT', 'FAILED', 'CANCELLED']);
export const notificationSchema = z.object({
  id: z.string().uuid(),
  type: z.enum([
    'SIGNING_REMINDER',
    'SIGNING_COMPLETED',
    'DOCUMENT_EXPIRED',
    'GUEST_DOCUMENT_READY',
  ]),
  title: z.string(),
  body: z.string(),
  actionPath: z.string().nullable(),
  status: deliverySchema,
  readAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
  sentAt: z.string().datetime().nullable(),
});
export const notificationListSchema = z.object({
  items: z.array(notificationSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
  totalPages: z.number().int().nonnegative(),
  unreadCount: z.number().int().nonnegative(),
});
const reminderOverviewSchema = z.object({
  intervalHours: z.number(),
  emailEnabled: z.boolean(),
  items: z.array(
    z.object({
      signerId: z.string().uuid(),
      fullName: z.string(),
      email: z.string(),
      blockedReason: z.string().nullable(),
      nextAllowedAt: z.string().datetime().nullable(),
      latest: z
        .object({
          status: deliverySchema,
          createdAt: z.string().datetime(),
          sentAt: z.string().datetime().nullable(),
          attemptCount: z.number(),
        })
        .nullable(),
    }),
  ),
});
export type AppNotification = z.infer<typeof notificationSchema>;
export type ReminderItem = z.infer<
  typeof reminderOverviewSchema
>['items'][number];

export const notificationKeys = {
  all: (userId: string) => ['notifications', userId] as const,
  list: (userId: string, page: number, limit: number) =>
    ['notifications', userId, page, limit] as const,
  reminders: (kind: string, id: string) => ['reminders', kind, id] as const,
};
export async function listNotifications(page = 1, limit = 20) {
  const { data } = await apiClient.get<unknown>('/notifications', {
    params: { page, limit },
  });
  return notificationListSchema.parse(data);
}
export async function markNotificationRead(id: string): Promise<void> {
  await apiClient.post(`/notifications/${id}/read`);
}
export async function markAllNotificationsRead(): Promise<void> {
  await apiClient.post('/notifications/read-all');
}
export async function getReminderOverview(
  kind: 'contract' | 'appendix',
  id: string,
) {
  const { data } = await apiClient.get<unknown>(
    `/${kind === 'contract' ? 'contracts' : 'appendices'}/${id}/reminders`,
  );
  return reminderOverviewSchema.parse(data);
}
export async function remindSigner(id: string): Promise<void> {
  await apiClient.post(`/signers/${id}/remind`);
}
