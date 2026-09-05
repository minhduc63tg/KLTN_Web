import { Badge } from '@/components/ui/badge';

import type { AppendixStatus } from '../types/appendix';
import { getAppendixStatusPresentation } from '../utils/appendix-status';

export function AppendixStatusBadge({ status }: { status: AppendixStatus }) {
  const presentation = getAppendixStatusPresentation(status);
  return (
    <Badge className={presentation.className} variant="outline">
      {presentation.label}
    </Badge>
  );
}
