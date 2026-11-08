import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  CircleDashed,
  Clock3,
  UserPlus,
  UsersRound,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { PageSkeleton } from '@/components/common/loading-state';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { ReminderPanel } from '@/features/notifications/components/reminder-panel';

import {
  createDocumentSigner,
  listDocumentSigners,
  removeSigner,
  renewSignerInvitation,
  startAppendixSigning,
  startContractSigning,
} from '../api/signer-api';
import { signerKeys } from '../api/signer-keys';
import type { SignerFormValues } from '../schemas/signer-schema';
import type {
  Invitation,
  Signer,
  SignerDocumentType,
  SigningVersionOption,
} from '../types/signer';
import { getSignerErrorMessage } from '../utils/signer-error-message';
import {
  buildPartnerSignerSuggestion,
  ownerSignerRole,
} from '../utils/signer-suggestions';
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
  canRemind?: boolean;
  startBlockedReason?: string;
  signingVersions?: SigningVersionOption[];
  onSigningStarted: () => Promise<void>;
  /** The contract's partner, offered as a one-click suggestion when adding signers. */
  suggestedPartner?: { name: string; email: string | null } | null;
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
  canRemind = false,
  startBlockedReason,
  signingVersions,
  onSigningStarted,
  suggestedPartner = null,
}: SignerManagementProps) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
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
    mutationFn: (versionId?: string) => {
      if (documentType === 'contract') {
        if (!versionId) {
          throw new Error('A contract version is required to start signing.');
        }
        return startContractSigning(documentId, versionId);
      }
      return startAppendixSigning(documentId);
    },
  });

  const refreshSigners = () =>
    Promise.all([
      queryClient.invalidateQueries({
        queryKey: signerKeys.document(documentType, documentId),
      }),
      queryClient.invalidateQueries({ queryKey: signerKeys.mine() }),
    ]);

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
          invitationDeliveryStatus: result.signer.invitationDeliveryStatus,
        },
      });
    } else if (result.signer.userId) {
      toast.info('Email đã liên kết với một tài khoản đăng ký.');
    } else {
      toast.info('Lời mời sẽ được phát hành khi bạn bắt đầu quy trình ký.');
    }
  };

  const handleAddMyself = async () => {
    if (!user) return;
    try {
      await handleCreate({
        fullName: user.fullName,
        email: user.email,
        signerRole: ownerSignerRole,
      });
    } catch (error) {
      toast.error(
        getSignerErrorMessage(
          error,
          'Không thể thêm bạn vào danh sách người ký.',
        ),
      );
    }
  };

  const handleRenew = async (signer: Signer) => {
    setPendingSignerId(signer.id);
    try {
      const invitation = await renewMutation.mutateAsync(signer.id);
      await refreshSigners();
      setVisibleInvitation({ signerName: signer.fullName, invitation });
      if (invitation.invitationDeliveryStatus === 'SENT') {
        toast.success('Đã tạo và gửi liên kết mời mới.');
      } else {
        toast.warning(
          'Đã tạo liên kết mới nhưng email gửi thất bại. Bạn có thể sao chép liên kết để gửi thủ công.',
        );
      }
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

  const handleStart = async (versionId?: string) => {
    try {
      await startMutation.mutateAsync(versionId);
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
  const currentUserSigner = signers.find(
    (signer) => signer.userId === user?.id,
  );
  const incompleteCount = signers.filter(
    ({ status }) => status === 'PENDING' || status === 'OTP_VERIFIED',
  ).length;
  const signedCount = signers.filter(
    ({ status }) => status === 'SIGNED',
  ).length;
  const effectiveBlockedReason =
    startBlockedReason ??
    (signers.length === 0
      ? 'Cần thêm ít nhất một người ký trước khi bắt đầu.'
      : undefined);

  return (
    <div className="scroll-mt-24 space-y-6" id="signer-management">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold">Danh sách người ký</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Theo dõi tiến độ, gửi lại lời mời và quản lý những người tham gia
            ký.
          </p>
          {signers.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium">
              <span className="bg-muted text-muted-foreground inline-flex items-center gap-1.5 rounded-full px-2.5 py-1">
                <UsersRound aria-hidden="true" className="size-3.5" />
                {signers.length} người ký
              </span>
              <span className="bg-warning-soft text-warning-foreground inline-flex items-center gap-1.5 rounded-full px-2.5 py-1">
                <Clock3 aria-hidden="true" className="size-3.5" />
                {incompleteCount}{' '}
                {canManage ? 'đã cấu hình' : 'chưa hoàn tất ký'}
              </span>
              <span className="bg-success-soft text-success-foreground inline-flex items-center gap-1.5 rounded-full px-2.5 py-1">
                <CheckCircle2 aria-hidden="true" className="size-3.5" />
                {signedCount} đã ký
              </span>
            </div>
          ) : null}
        </div>
        {canManage ? (
          <StartSigningDialog
            disabledReason={effectiveBlockedReason}
            documentLabel={documentLabel}
            documentType={documentType}
            isPending={startMutation.isPending}
            onStart={handleStart}
            signingVersions={signingVersions}
          />
        ) : null}
      </div>

      <Alert>
        <AlertTitle>Người tạo và người ký là hai vai trò riêng</AlertTitle>
        <AlertDescription>
          Người tạo tài liệu không tự động trở thành người ký. Nếu bạn cần ký,
          hãy thêm chính mình trước khi mở quy trình ký.
        </AlertDescription>
        <div className="mt-3">
          {canManage && !currentUserSigner ? (
            <Button
              disabled={!user || createMutation.isPending}
              onClick={() => void handleAddMyself()}
              size="sm"
              type="button"
              variant="outline"
            >
              <UserPlus aria-hidden="true" />
              Tôi cũng là người ký
            </Button>
          ) : currentUserSigner && !canManage ? (
            <Button asChild size="sm" variant="outline">
              <Link to="/app/signing">Mở lượt ký của tôi</Link>
            </Button>
          ) : currentUserSigner ? (
            <p className="text-muted-foreground text-xs">
              Bạn đã có trong danh sách người ký.
            </p>
          ) : null}
        </div>
      </Alert>

      {canManage ? (
        <div className="bg-surface-subtle/60 border-border/70 grid gap-4 rounded-xl border p-4 sm:grid-cols-2">
          <PrerequisiteItem
            complete={!startBlockedReason}
            description={
              startBlockedReason ?? 'Tài liệu đã đáp ứng điều kiện để mở ký.'
            }
            label="Tài liệu"
          />
          <PrerequisiteItem
            complete={signers.length > 0}
            description={
              signers.length > 0
                ? `Đã thiết lập ${signers.length} người ký.`
                : 'Thêm ít nhất một người ký vào danh sách.'
            }
            label="Người ký"
          />
        </div>
      ) : null}

      {canRemind ? (
        <ReminderPanel kind={documentType} documentId={documentId} />
      ) : null}
      {canManage ? (
        <SignerForm
          onSubmit={handleCreate}
          suggestion={buildPartnerSignerSuggestion(
            suggestedPartner,
            signers.map((signer) => signer.email),
          )}
        />
      ) : null}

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

interface PrerequisiteItemProps {
  complete: boolean;
  label: string;
  description: string;
}

function PrerequisiteItem({
  complete,
  description,
  label,
}: PrerequisiteItemProps) {
  const Icon = complete ? CheckCircle2 : CircleDashed;

  return (
    <div className="flex items-start gap-3">
      <Icon
        aria-hidden="true"
        className={
          complete
            ? 'text-success mt-0.5 size-5 shrink-0'
            : 'text-warning mt-0.5 size-5 shrink-0'
        }
      />
      <div>
        <p className="text-sm font-semibold">{label}</p>
        <p className="text-muted-foreground mt-1 text-xs leading-5">
          {description}
        </p>
      </div>
    </div>
  );
}
