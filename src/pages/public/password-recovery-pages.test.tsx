import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  AuthContext,
  type AuthContextValue,
} from '@/features/auth/context/auth-context';
import { ForgotPasswordPage } from './forgot-password-page';
import { ResetPasswordPage } from './reset-password-page';

const auth = { user: null, endSession: vi.fn() } as unknown as AuthContextValue;
function renderPage(page: 'request' | 'reset') {
  const client = new QueryClient();
  const markup = renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <AuthContext.Provider value={auth}>
        <MemoryRouter>
          {page === 'request' ? <ForgotPasswordPage /> : <ResetPasswordPage />}
        </MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>,
  );
  client.clear();
  return markup;
}
describe('Password recovery page UX', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('offers a labeled email request form and a route back to login', () => {
    const markup = renderPage('request');
    expect(markup).toContain('for="recovery-email"');
    expect(markup).toContain('href="/login"');
  });
  it('does not show a password submit form without a valid fragment token', () => {
    vi.stubGlobal('window', { location: { hash: '' } });
    const markup = renderPage('reset');
    expect(markup).toContain('Thiếu hoặc sai liên kết');
    expect(markup).not.toContain('id="new-password"');
    expect(markup).toContain('href="/forgot-password"');
  });
  it('never renders a valid secret into HTML, visible input values or links', () => {
    const token = 'T'.repeat(43);
    vi.stubGlobal('window', { location: { hash: `#token=${token}` } });
    const markup = renderPage('reset');
    expect(markup).toContain('id="new-password"');
    expect(markup).toContain('autoComplete="new-password"');
    expect(markup).not.toContain(token);
  });
});
