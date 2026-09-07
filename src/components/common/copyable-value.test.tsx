import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { CopyableValue } from './copyable-value';

describe('CopyableValue', () => {
  it('renders the complete value with an accessible copy action', () => {
    const hash = `0x${'a'.repeat(64)}`;
    const markup = renderToStaticMarkup(
      <CopyableValue label="SHA-256 tài liệu" value={hash} />,
    );

    expect(markup).toContain('aria-label="Sao chép SHA-256 tài liệu"');
    expect(markup).toContain(hash);
  });
});
