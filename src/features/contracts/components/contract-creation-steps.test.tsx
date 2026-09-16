import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { ContractCreationSteps } from './contract-creation-steps';

describe('ContractCreationSteps', () => {
  it.each([1, 2] as const)('marks only step %i as current', (currentStep) => {
    const markup = renderToStaticMarkup(
      <ContractCreationSteps currentStep={currentStep} />,
    );

    expect(markup.match(/aria-current="step"/g)).toHaveLength(1);
    expect(markup).toContain('Thông tin hợp đồng');
    expect(markup).toContain('Tải tài liệu');
  });
});
