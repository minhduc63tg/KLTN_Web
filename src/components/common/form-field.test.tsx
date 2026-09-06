import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { FormField } from './form-field';

describe('FormField accessibility', () => {
  it('associates a validation error with its control', () => {
    const markup = renderToStaticMarkup(
      <FormField error="Bắt buộc" id="full-name" label="Họ tên">
        <input id="full-name" />
      </FormField>,
    );

    expect(markup).toContain('aria-describedby="full-name-error"');
    expect(markup).toContain('aria-invalid="true"');
    expect(markup).toContain('id="full-name-error" role="alert"');
    expect(markup).toContain('for="full-name"');
  });

  it('associates help text without marking the control invalid', () => {
    const markup = renderToStaticMarkup(
      <FormField hint="Không bắt buộc" id="phone" label="Điện thoại">
        <input id="phone" />
      </FormField>,
    );

    expect(markup).toContain('aria-describedby="phone-hint"');
    expect(markup).not.toContain('aria-invalid');
    expect(markup).toContain('id="phone-hint"');
  });
});
