import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

import {
  AuthContext,
  type AuthContextValue,
} from '@/features/auth/context/auth-context';
import { LoginForm } from '@/features/auth/components/login-form';

import { GuestDocumentsPage } from './guest-documents-page';
import { PublicVerificationLookupPage } from './public-verification-lookup-page';

const auth = {
  user: null,
  status: 'unauthenticated',
  endSession: vi.fn(),
} as unknown as AuthContextValue;

function render(element: React.ReactElement, path = '/') {
  return renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <AuthContext.Provider value={auth}>
        <MemoryRouter initialEntries={[path]}>{element}</MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>,
  );
}

describe('entry points for people without an account', () => {
  it('links the login page to guest signing and public verification', () => {
    const html = render(<LoginForm />, '/login');

    expect(html).toContain('Không cần tài khoản');
    expect(html).toContain('href="/guest-signing"');
    expect(html).toContain('href="/verify"');
    expect(html).toContain('Tôi được mời ký tài liệu');
  });

  it('lets someone paste a verification code or link without an account', () => {
    const html = render(<PublicVerificationLookupPage />, '/verify');

    expect(html).toContain('Tra cứu xác minh tài liệu');
    expect(html).toContain('Mã hoặc liên kết xác minh');
    expect(html).toContain('Không cần tài khoản');
  });

  it('tells a guest how to recover a missing final-PDF link', () => {
    const html = render(<GuestDocumentsPage />, '/guest-documents');

    expect(html).toContain('Thiếu liên kết nhận bản cuối');
    expect(html).toContain('Cách lấy lại liên kết');
    expect(html).toContain('Gửi bản cuối cho khách');
    expect(html).toContain('href="/verify"');
  });
});
