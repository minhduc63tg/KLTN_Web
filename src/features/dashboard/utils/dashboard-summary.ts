import type { SigningAssignment } from '@/features/signers/types/signer';
import { canSignAsRegistered } from '@/features/signers/utils/signing-assignment';

export interface DashboardSigningSummary {
  total: number;
  pending: number;
  signed: number;
}

export function getDashboardSigningSummary(
  assignments: SigningAssignment[],
): DashboardSigningSummary {
  return {
    total: assignments.length,
    pending: assignments.filter(canSignAsRegistered).length,
    signed: assignments.filter((assignment) => assignment.status === 'SIGNED')
      .length,
  };
}
