import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { FilterToolbar } from './filter-toolbar';

describe('FilterToolbar', () => {
  it('announces its purpose, active filters, and result count', () => {
    const markup = renderToStaticMarkup(
      <FilterToolbar
        activeFilters={[
          { key: 'status', label: 'Trạng thái: Nháp', onRemove: vi.fn() },
        ]}
        ariaLabel="Bộ lọc hợp đồng"
        resultLabel="12 hợp đồng"
      >
        <input aria-label="Tìm hợp đồng" />
      </FilterToolbar>,
    );

    expect(markup).toContain('aria-label="Bộ lọc hợp đồng"');
    expect(markup).toContain('aria-label="Xoá bộ lọc Trạng thái: Nháp"');
    expect(markup).toContain('aria-live="polite"');
    expect(markup).toContain('12 hợp đồng');
  });

  it('shows refresh feedback in a live status', () => {
    const markup = renderToStaticMarkup(
      <FilterToolbar ariaLabel="Bộ lọc" isFetching>
        <input />
      </FilterToolbar>,
    );

    expect(markup).toContain('role="status"');
    expect(markup).toContain('Đang cập nhật…');
  });
});
