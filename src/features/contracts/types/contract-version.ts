export interface ContractVersion {
  id: string;
  contractId: string;
  versionNumber: number;
  fileUrl: string;
  fileHash: string;
  changeNote: string | null;
  createdBy: string;
  createdAt: string;
}

export interface CreateContractVersionPayload {
  fileUrl: string;
  fileHash: string;
  changeNote?: string;
}
