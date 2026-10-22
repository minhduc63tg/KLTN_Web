import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { AppNavigation } from './app-navigation';

function renderNavigation(isAdmin: boolean): string {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={['/app/contracts/contract-1']}>
      <AppNavigation isAdmin={isAdmin} />
    </MemoryRouter>,
  );
}

describe('AppNavigation', () => {
  it('shows only workflow links for every authenticated user', () => {
    const markup = renderNavigation(false);

    expect(markup).toContain('aria-label="Công việc"');
    expect(markup).toContain('href="/app/contracts"');
    expect(markup).not.toContain('href="/app/hashing"');
    expect(markup).not.toContain('href="/app/admin/users"');
    expect(markup).not.toContain('href="/app/admin/blockchain"');
  });

  it('only exposes the administration group to an admin', () => {
    const markup = renderNavigation(true);

    expect(markup).toContain('aria-label="Quản trị"');
    expect(markup).toContain('href="/app/admin/users"');
    expect(markup).toContain('href="/app/admin/blockchain"');
  });

  it('keeps a nested section route active', () => {
    const markup = renderNavigation(false);

    expect(markup).toMatch(
      /<a aria-current="page"[^>]*href="\/app\/contracts"/,
    );
  });
});
