import type {
  AnchorTargetType,
  VerificationChecks,
  VerificationDisplayResult,
} from '@/features/blockchain/types/blockchain';

export interface IssuePublicVerificationResponse {
  targetType: AnchorTargetType;
  verificationCode: string;
  verificationPath: string;
  issuedAt: string;
}

export interface PublicVerificationResponse extends VerificationDisplayResult {
  contractCode: string;
  documentCode: string;
  title: string;
  versionNumber: number | null;
  checks: VerificationChecks;
}
