export interface ExtractedContractParty {
  name: string;
  role: string | null;
  taxCode: string | null;
  address: string | null;
  representative: string | null;
}

export interface ExtractedContractObligation {
  party: string | null;
  description: string;
  dueDate: string | null;
}

export interface ContractExtractionData {
  documentTitle: string | null;
  contractNumber: string | null;
  contractType: string | null;
  summary: string | null;
  parties: ExtractedContractParty[];
  effectiveDate: string | null;
  expiryDate: string | null;
  signedDate: string | null;
  currency: string | null;
  totalValue: string | null;
  paymentTerms: string[];
  keyTerms: string[];
  obligations: ExtractedContractObligation[];
  terminationTerms: string[];
  governingLaw: string | null;
  warnings: string[];
}

export interface StoredContractExtraction {
  schemaVersion: 'CONTRACT_EXTRACTION_V1';
  sourceVersionId: string;
  sourceFileHash: string;
  provider: 'gemini';
  model: string;
  extractedAt: string;
  data: ContractExtractionData;
}

export interface ContractExtractionResponse extends StoredContractExtraction {
  contractId: string;
  cached: boolean;
  disclaimer: string;
}
