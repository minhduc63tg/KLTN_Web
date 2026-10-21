import { useSearchParams } from 'react-router-dom';
import { Select } from '@/components/ui/select';
import { updateListFilter } from '@/lib/url-search-params';
import { readArchiveScope } from '../lifecycle-ux';
export function ArchiveScopeFilter() {
  const [params, setParams] = useSearchParams();
  return (
    <Select
      aria-label="Phạm vi lưu trữ"
      value={readArchiveScope(params.get('archive'))}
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
    </Select>
  );
}
