import { Badge } from '@/components/ui/badge';

import type { SignerStatus } from '../types/signer';
import { getSignerStatusPresentation } from '../utils/signer-status';

export function SignerStatusBadge({ status }: { status: SignerStatus }) {
  const presentation = getSignerStatusPresentation(status);
  return (
    <Badge className={presentation.className} variant="outline">
      {presentation.label}
    </Badge>
  );
}
