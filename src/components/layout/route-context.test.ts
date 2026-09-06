import { describe, expect, it } from 'vitest';

import { getRouteBreadcrumbs } from './route-context';

describe('application route breadcrumbs', () => {
  it('maps top-level application routes', () => {
    expect(getRouteBreadcrumbs('/app/dashboard')).toEqual([
      { label: 'Tổng quan' },
    ]);
    expect(getRouteBreadcrumbs('/app/signing')).toEqual([
      { label: 'Tài liệu cần ký' },
    ]);
  });

  it('maps a nested contract version route', () => {
    expect(
      getRouteBreadcrumbs('/app/contracts/contract-1/versions/version-2'),
    ).toEqual([
      { label: 'Hợp đồng', to: '/app/contracts' },
      { label: 'Chi tiết', to: '/app/contracts/contract-1' },
      {
        label: 'Phiên bản',
        to: '/app/contracts/contract-1/versions',
      },
      { label: 'Chi tiết phiên bản' },
    ]);
  });

  it('maps nested partner, appendix, and admin routes', () => {
    expect(getRouteBreadcrumbs('/app/partners/partner-1/edit').at(-1)).toEqual({
      label: 'Chỉnh sửa',
    });
    expect(
      getRouteBreadcrumbs(
        '/app/contracts/contract-1/appendices/appendix-2/edit',
      ).at(-1),
    ).toEqual({ label: 'Chỉnh sửa' });
    expect(getRouteBreadcrumbs('/app/admin/users/user-1').at(-1)).toEqual({
      label: 'Chi tiết người dùng',
    });
  });
});
