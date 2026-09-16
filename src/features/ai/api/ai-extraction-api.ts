import { apiClient } from '@/lib/api/api-client';

import type { ContractExtractionResponse } from '../types/contract-extraction';
import { parseContractExtractionResponse } from '../utils/contract-extraction-parser';

export async function extractContractVersion(
  contractId: string,
  versionId: string,
  refresh = false,
): Promise<ContractExtractionResponse> {
  const { data } = await apiClient.post<unknown>(
    `/contracts/${contractId}/versions/${versionId}/extraction`,
    { refresh },
  );
  return parseContractExtractionResponse(data);
}
