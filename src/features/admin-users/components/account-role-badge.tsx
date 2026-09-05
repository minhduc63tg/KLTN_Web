import { ShieldCheck, UserRound } from 'lucide-react';

import { Badge } from '@/components/ui/badge';

import type { AccountRole } from '../types/admin-user';
import { getAccountRoleLabel } from '../utils/account-role';

export function AccountRoleBadge({ role }: { role: AccountRole }) {
  const Icon = role === 'ADMIN' ? ShieldCheck : UserRound;

  return (
    <Badge variant={role === 'ADMIN' ? 'default' : 'outline'}>
      <Icon aria-hidden="true" className="size-3" />
      {getAccountRoleLabel(role)}
    </Badge>
  );
}
