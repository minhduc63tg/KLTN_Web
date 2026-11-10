import { Badge } from '@/components/ui/badge';

import type { SignerStatus } from '../types/signer';
import {
  getSignerStatusPresentation,
  type PendingSignerKind,
} from '../utils/signer-status';

export function SignerStatusBadge({
  pendingLabel,
  pendingKind,
  status,
}: {
  pendingLabel?: string;
  pendingKind?: PendingSignerKind;
  status: SignerStatus;
}) {
  const presentation = getSignerStatusPresentation(
    status,
    pendingLabel || pendingKind
      ? { label: pendingLabel, kind: pendingKind }
      : undefined,
  );
  const Icon = presentation.icon;
  return (
    <Badge className={presentation.className} variant="outline">
      <Icon aria-hidden="true" />
      {presentation.label}
    </Badge>
  );
}
