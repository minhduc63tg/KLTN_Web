import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import {
  AuthContext,
  type AuthContextValue,
} from '@/features/auth/context/auth-context';
import { notificationKeys } from '../api/notification-api';
import { NotificationBell } from './notification-bell';

describe('NotificationBell accessible state', () => {
  it('links to the inbox and announces the actual unread count', () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    client.setQueryData(notificationKeys.list('user-id', 1, 1), {
      unreadCount: 7,
    });
    const auth = { user: { id: 'user-id' } } as AuthContextValue;
    const markup = renderToStaticMarkup(
      <QueryClientProvider client={client}>
        <AuthContext.Provider value={auth}>
          <MemoryRouter>
            <NotificationBell />
          </MemoryRouter>
        </AuthContext.Provider>
      </QueryClientProvider>,
    );
    expect(markup).toContain('href="/app/notifications"');
    expect(markup).toContain('aria-label="Thông báo: 7 chưa đọc"');
    client.clear();
  });
});
