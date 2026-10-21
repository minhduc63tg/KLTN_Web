import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { GuestSigningStepper } from './guest-signing-stepper';

describe('GuestSigningStepper', () => {
  it('marks only the current step and includes the completion step', () => {
    const markup = renderToStaticMarkup(
      <GuestSigningStepper currentStep={3} />,
    );

    expect(markup.match(/aria-current="step"/g)).toHaveLength(1);
    expect(markup).toContain('Xem và xử lý');
    expect(markup).toContain('Kết quả');
  });
});
