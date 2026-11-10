import { Archive, FolderOpen, Layers } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';

import { IconSelect } from '@/components/common/icon-select';
import { updateListFilter } from '@/lib/url-search-params';

import { readArchiveScope } from '../lifecycle-ux';

const scopeIcons = {
  working: { icon: FolderOpen, className: 'text-success' },
  archived: { icon: Archive, className: 'text-orange' },
  all: { icon: Layers, className: 'text-ai' },
} as const;

export function ArchiveScopeFilter() {
  const [params, setParams] = useSearchParams();
  const scope = readArchiveScope(params.get('archive'));
  return (
    <IconSelect
      active={scope !== 'working'}
      aria-label="Phạm vi lưu trữ"
      icon={scopeIcons[scope].icon}
      iconClassName={scopeIcons[scope].className}
      value={scope}
      onChange={(event) =>
        setParams(
          (current) =>
            updateListFilter(
              current,
              'archive',
              event.target.value === 'working' ? '' : event.target.value,
            ),
          { replace: true },
        )
      }
    >
      <option value="working">Hồ sơ đang làm việc</option>
      <option value="archived">Hồ sơ đã lưu trữ</option>
      <option value="all">Tất cả hồ sơ</option>
    </IconSelect>
  );
}
