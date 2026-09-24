import type { AuditLogListParams } from '../types/audit-log';

export const auditLogKeys = {
  all: ['audit-logs'] as const,
  contract: (contractId: string) =>
    [...auditLogKeys.all, 'contract', contractId] as const,
  contractList: (contractId: string, params: AuditLogListParams) =>
    [...auditLogKeys.contract(contractId), params] as const,
};
