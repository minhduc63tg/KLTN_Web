import type { AccountRole } from '../types/admin-user';

const accountRoleLabels: Record<AccountRole, string> = {
  USER: 'Người dùng',
  ADMIN: 'Quản trị viên',
};

export function getAccountRoleLabel(role: AccountRole): string {
  return accountRoleLabels[role];
}

export function getNextAccountRole(role: AccountRole): AccountRole {
  return role === 'ADMIN' ? 'USER' : 'ADMIN';
}
