import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { UsersRound } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { PageSkeleton } from '@/components/common/loading-state';

import {
  createDocumentSigner,
  listDocumentSigners,
  removeSigner,
  renewSignerInvitation,
  startDocumentSigning,
} from '../api/signer-api';
import { signerKeys } from '../api/signer-keys';
import type { SignerFormValues } from '../schemas/signer-schema';
import type { Invitation, Signer, SignerDocumentType } from '../types/signer';
import { getSignerErrorMessage } from '../utils/signer-error-message';
import { toCreateSignerPayload } from '../utils/signer-mappers';
import { InvitationTokenDialog } from './invitation-token-dialog';
import { SignerForm } from './signer-form';
import { SignerList } from './signer-list';
import { StartSigningDialog } from './start-signing-dialog';

interface SignerManagementProps {
  documentType: SignerDocumentType;
  documentId: string;
  documentLabel: string;
  canManage: boolean;
  startBlockedReason?: string;
  onSigningStarted: () => Promise<void>;
}

interface VisibleInvitation {
  invitation: Invitation;
  signerName: string;
}

export function SignerManagement({
  documentType,
  documentId,
  documentLabel,
  canManage,
  startBlockedReason,
  onSigningStarted,
}: SignerManagementProps) {
  const queryClient = useQueryClient();
  const [visibleInvitation, setVisibleInvitation] =
    useState<VisibleInvitation | null>(null);
  const [pendingSignerId, setPendingSignerId] = useState<string | null>(null);
  const signersQuery = useQuery({
    queryKey: signerKeys.document(documentType, documentId),
    queryFn: () => listDocumentSigners(documentType, documentId),
  });
  const createMutation = useMutation({
    mutationFn: (values: SignerFormValues) =>
      createDocumentSigner(
        documentType,
        documentId,
        toCreateSignerPayload(values),
      ),
  });
  const renewMutation = useMutation({ mutationFn: renewSignerInvitation });
  const removeMutation = useMutation({ mutationFn: removeSigner });
  const startMutation = useMutation({
    mutationFn: () => startDocumentSigning(documentType, documentId),
  });

  const refreshSigners = () =>
    queryClient.invalidateQueries({
      queryKey: signerKeys.document(documentType, documentId),
    });

  const handleCreate = async (values: SignerFormValues) => {
    const result = await createMutation.mutateAsync(values);
    await refreshSigners();
    toast.success(`Đã thêm người ký “${result.signer.fullName}”.`);
    if (result.invitationToken && result.invitationExpiresAt) {
      setVisibleInvitation({
        signerName: result.signer.fullName,
        invitation: {
          invitationToken: result.invitationToken,
          invitationExpiresAt: result.invitationExpiresAt,
        },
      });
    } else {
      toast.info('Email đã liên kết với một tài khoản đăng ký.');
    }
  };

  const handleRenew = async (signer: Signer) => {
    setPendingSignerId(signer.id);
    try {
      const invitation = await renewMutation.mutateAsync(signer.id);
      await refreshSigners();
      setVisibleInvitation({ signerName: signer.fullName, invitation });
      toast.success('Đã tạo invitation token mới.');
    } catch (error) {
      toast.error(
        getSignerErrorMessage(error, 'Không thể tạo lại lời mời người ký.'),
      );
      throw error;
    } finally {
      setPendingSignerId(null);
    }
  };

  const handleRemove = async (signer: Signer) => {
    setPendingSignerId(signer.id);
    try {
      await removeMutation.mutateAsync(signer.id);
      await refreshSigners();
      toast.success(`Đã xoá người ký “${signer.fullName}”.`);
    } catch (error) {
      toast.error(getSignerErrorMessage(error, 'Không thể xoá người ký.'));
      throw error;
    } finally {
      setPendingSignerId(null);
    }
  };

  const handleStart = async () => {
    try {
      await startMutation.mutateAsync();
      await Promise.all([refreshSigners(), onSigningStarted()]);
      toast.success(`Đã mở ${documentLabel} để ký.`);
    } catch (error) {
      toast.error(
        getSignerErrorMessage(error, `Không thể mở ${documentLabel} để ký.`),
      );
      throw error;
    }
  };

  if (signersQuery.isPending) return <PageSkeleton />;
  if (signersQuery.isError) {
    return (
      <ErrorState
        message={getSignerErrorMessage(
          signersQuery.error,
          'Không thể tải danh sách người ký.',
        )}
        onRetry={() => void signersQuery.refetch()}
      />
    );
  }

  const signers = signersQuery.data;
  const effectiveBlockedReason =
    startBlockedReason ??
    (signers.length === 0
      ? 'Cần thêm ít nhất một người ký trước khi bắt đầu.'
      : undefined);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold">Danh sách người ký</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Loại tài khoản/khách được xác định từ trường liên kết do backend trả
            về.
          </p>
        </div>
        {canManage ? (
          <StartSigningDialog
            disabledReason={effectiveBlockedReason}
            documentLabel={documentLabel}
            isPending={startMutation.isPending}
            onStart={handleStart}
          />
        ) : null}
      </div>

      {canManage ? <SignerForm onSubmit={handleCreate} /> : null}

      {signers.length === 0 ? (
        <EmptyState
          description={
            canManage
              ? 'Thêm ít nhất một người ký để chuẩn bị mở tài liệu cho quy trình ký.'
              : 'Tài liệu này chưa có người ký.'
          }
          icon={UsersRound}
          title="Chưa có người ký"
        />
      ) : (
        <SignerList
          canManage={canManage}
          onRemove={handleRemove}
          onRenewInvitation={handleRenew}
          pendingSignerId={pendingSignerId}
          signers={signers}
        />
      )}

      <InvitationTokenDialog
        invitation={visibleInvitation?.invitation ?? null}
        onClose={() => setVisibleInvitation(null)}
        signerName={visibleInvitation?.signerName ?? ''}
      />
    </div>
  );
}
