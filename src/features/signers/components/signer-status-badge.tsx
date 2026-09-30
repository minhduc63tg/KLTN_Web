import { Badge } from '@/components/ui/badge';

import type { SignerStatus } from '../types/signer';
import { getSignerStatusPresentation } from '../utils/signer-status';

export function SignerStatusBadge({
  pendingLabel,
  status,
}: {
  pendingLabel?: string;
  status: SignerStatus;
}) {
  const presentation = getSignerStatusPresentation(status);
  return (
    <Badge className={presentation.className} variant="outline">
      {status === 'PENDING' && pendingLabel ? pendingLabel : presentation.label}
    </Badge>
  );
}
