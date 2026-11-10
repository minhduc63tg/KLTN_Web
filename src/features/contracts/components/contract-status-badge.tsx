import { Badge } from '@/components/ui/badge';

import type { ContractStatus } from '../types/contract';
import { getContractStatusPresentation } from '../utils/contract-status';

export function ContractStatusBadge({ status }: { status: ContractStatus }) {
  const presentation = getContractStatusPresentation(status);
  const Icon = presentation.icon;

  return (
    <Badge className={presentation.className} variant="outline">
      <Icon aria-hidden="true" />
      {presentation.label}
    </Badge>
  );
}
