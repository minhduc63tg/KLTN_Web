export interface BreadcrumbItem {
  label: string;
  to?: string;
}

function current(label: string): BreadcrumbItem[] {
  return [{ label }];
}

export function getRouteBreadcrumbs(pathname: string): BreadcrumbItem[] {
  const segments = pathname.split('/').filter(Boolean);
  const section = segments[1];

  if (section === 'dashboard' || !section) return current('Tổng quan');
  if (section === 'profile') return current('Hồ sơ');
  if (section === 'notifications') return current('Thông báo');
  if (section === 'signing') return current('Tài liệu cần ký');

  if (section === 'partners') {
    const items: BreadcrumbItem[] = [{ label: 'Đối tác', to: '/app/partners' }];
    const partnerId = segments[2];

    if (!partnerId) return current('Đối tác');
    if (partnerId === 'new') return [...items, { label: 'Thêm đối tác' }];

    items.push({ label: 'Chi tiết', to: `/app/partners/${partnerId}` });
    if (segments[3] === 'edit') items.push({ label: 'Chỉnh sửa' });
    else items[items.length - 1] = { label: 'Chi tiết' };
    return items;
  }

  if (section === 'contracts') {
    const items: BreadcrumbItem[] = [
      { label: 'Hợp đồng', to: '/app/contracts' },
    ];
    const contractId = segments[2];

    if (!contractId) return current('Hợp đồng');
    if (contractId === 'new') return [...items, { label: 'Tạo hợp đồng' }];

    const contractPath = `/app/contracts/${contractId}`;
    const subsection = segments[3];
    if (!subsection) return [...items, { label: 'Chi tiết' }];

    items.push({ label: 'Chi tiết', to: contractPath });

    if (subsection === 'edit') return [...items, { label: 'Chỉnh sửa' }];
    if (subsection === 'signers') return [...items, { label: 'Người ký' }];
    if (subsection === 'audit') return [...items, { label: 'Lịch sử' }];

    if (subsection === 'versions') {
      const versionsPath = `${contractPath}/versions`;
      items.push({ label: 'Phiên bản', to: versionsPath });
      const versionId = segments[4];
      if (!versionId) items[items.length - 1] = { label: 'Phiên bản' };
      else if (versionId === 'new') items.push({ label: 'Tạo phiên bản' });
      else items.push({ label: 'Chi tiết phiên bản' });
      return items;
    }

    if (subsection === 'appendices') {
      const appendicesPath = `${contractPath}/appendices`;
      items.push({ label: 'Phụ lục', to: appendicesPath });
      const appendixId = segments[4];
      if (!appendixId) items[items.length - 1] = { label: 'Phụ lục' };
      else if (appendixId === 'new') items.push({ label: 'Tạo phụ lục' });
      else {
        items.push({
          label: 'Chi tiết phụ lục',
          to: `${appendicesPath}/${appendixId}`,
        });
        if (segments[5] === 'edit') items.push({ label: 'Chỉnh sửa' });
        else items[items.length - 1] = { label: 'Chi tiết phụ lục' };
      }
      return items;
    }

    return [...items, { label: 'Chi tiết' }];
  }

  if (section === 'admin' && segments[2] === 'blockchain') {
    return [{ label: 'Quản trị' }, { label: 'Vận hành blockchain' }];
  }

  if (section === 'admin' && segments[2] === 'users') {
    const items: BreadcrumbItem[] = [
      { label: 'Quản trị' },
      { label: 'Người dùng', to: '/app/admin/users' },
    ];
    if (segments[3]) items.push({ label: 'Chi tiết người dùng' });
    else items[items.length - 1] = { label: 'Người dùng' };
    return items;
  }

  return current('ContractHub');
}
