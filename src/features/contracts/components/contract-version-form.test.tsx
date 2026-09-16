import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { ContractVersionForm } from './contract-version-form';

function renderForm(initialVersion: boolean): string {
  return renderToStaticMarkup(
    <MemoryRouter>
      <ContractVersionForm
        cancelTo="/app/contracts/contract-id"
        initialVersion={initialVersion}
        onSubmit={async () => undefined}
      />
    </MemoryRouter>,
  );
}

describe('ContractVersionForm', () => {
  it('asks for the first document without confusing version-change fields', () => {
    const markup = renderForm(true);

    expect(markup).toContain('Hoàn tất tạo hợp đồng');
    expect(markup).toContain('Lưu bản nháp, làm sau');
    expect(markup).toContain('type="file"');
    expect(markup).not.toContain('Nội dung thay đổi');
  });

  it('keeps the change note for subsequent versions', () => {
    const markup = renderForm(false);

    expect(markup).toContain('Tạo phiên bản');
    expect(markup).toContain('Nội dung thay đổi');
  });
});
