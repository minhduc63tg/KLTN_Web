import { apiClient } from '@/lib/api/api-client';

import type {
  AuditLogListParams,
  PaginatedAuditLogs,
} from '../types/audit-log';

export async function listContractAuditLogs(
  contractId: string,
  params: AuditLogListParams,
): Promise<PaginatedAuditLogs> {
  const { data } = await apiClient.get<PaginatedAuditLogs>(
    `/contracts/${contractId}/audit-logs`,
    { params },
  );
  return data;
}
