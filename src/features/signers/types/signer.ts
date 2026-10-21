import type { PaginatedResponse } from '@/types/pagination';

export const signerStatuses = [
  'PENDING',
  'OTP_VERIFIED',
  'SIGNED',
  'DECLINED',
  'EXPIRED',
  'CANCELLED',
] as const;

export type SignerStatus = (typeof signerStatuses)[number];
export type InvitationDeliveryStatus =
  'NOT_REQUIRED' | 'NOT_SENT' | 'PENDING' | 'SENT' | 'FAILED';

export interface Signer {
  declinedAt?: string | null;
  declineReason?: string | null;
  id: string;
  contractId: string;
  appendixId: string | null;
  userId: string | null;
  fullName: string;
  email: string;
  signerRole: string | null;
  status: SignerStatus;
  signatureImageUrl: string | null;
  invitationDeliveryStatus: InvitationDeliveryStatus;
  invitationDeliveryAttempts: number;
  invitationDeliveryError: string | null;
  invitationExpiresAt: string | null;
  documentViewedAt: string | null;
  viewedDocumentHash: string | null;
  signedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SigningDocument {
  type: 'CONTRACT' | 'APPENDIX';
  id: string;
  contractId: string;
  contractCode: string;
  contractTitle: string;
  code: string;
  title: string;
  versionId: string | null;
  versionNumber: number | null;
  fileHash: string;
}

export interface SigningAssignment extends Signer {
  canViewDocument?: boolean;
  documentStatus?: string | null;
  closureReason?: string | null;
  document: SigningDocument | null;
  canSign: boolean;
  assignmentState:
    | 'CONFIGURED'
    | 'OPEN'
    | 'SIGNED'
    | 'DECLINED'
    | 'EXPIRED'
    | 'CANCELLED'
    | 'UNAVAILABLE';
  canSignReason: string | null;
}

export interface SigningAssignmentListParams {
  page: number;
  limit: number;
  status?: SignerStatus;
}

export type PaginatedSigningAssignments = PaginatedResponse<SigningAssignment>;

export interface SigningAssignmentSummary {
  total: number;
  pending: number;
  signed: number;
}

export interface CreateSignerPayload {
  fullName: string;
  email: string;
  signerRole?: string;
}

export interface SignDocumentPayload {
  signature: File;
  consent: true;
}

export interface StartContractSigningPayload {
  versionId: string;
}

export interface SigningVersionOption {
  id: string;
  versionNumber: number;
  fileHash: string;
  changeNote: string | null;
  createdAt: string;
}

export interface Invitation {
  invitationToken: string;
  invitationExpiresAt: string;
  invitationDeliveryStatus: InvitationDeliveryStatus;
}

export interface CreateSignerResponse extends Partial<Invitation> {
  signer: Signer;
}

export type SignerDocumentType = 'contract' | 'appendix';
