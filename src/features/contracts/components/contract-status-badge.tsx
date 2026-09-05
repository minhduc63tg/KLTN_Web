import { Badge } from '@/components/ui/badge';

import type { ContractStatus } from '../types/contract';
import { getContractStatusPresentation } from '../utils/contract-status';

export function ContractStatusBadge({ status }: { status: ContractStatus }) {
  const presentation = getContractStatusPresentation(status);

  return (
    <Badge className={presentation.className} variant="outline">
      {presentation.label}
    </Badge>
  );
}
