export interface ContractVersion {
  id: string;
  contractId: string;
  versionNumber: number;
  fileUrl: string;
  fileHash: string;
  extractedData: unknown | null;
  changeNote: string | null;
  createdBy: string;
  createdAt: string;
}

export interface CreateContractVersionPayload {
  file: File;
  changeNote?: string;
}
