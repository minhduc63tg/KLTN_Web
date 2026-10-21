import { Mail, UserRound } from 'lucide-react';

import { DataTableSurface } from '@/components/common/data-table-surface';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDateTime } from '@/lib/formatters/date';

import type { Signer } from '../types/signer';
import { RemoveSignerDialog } from './remove-signer-dialog';
import { RenewInvitationDialog } from './renew-invitation-dialog';
import { SignerStatusBadge } from './signer-status-badge';

interface SignerListProps {
  signers: Signer[];
  canManage: boolean;
  pendingSignerId: string | null;
  onRemove: (signer: Signer) => Promise<void>;
  onRenewInvitation: (signer: Signer) => Promise<void>;
}

export function SignerList({
  signers,
  canManage,
  pendingSignerId,
  onRemove,
  onRenewInvitation,
}: SignerListProps) {
  return (
    <>
      <DataTableSurface className="hidden lg:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Người ký</TableHead>
              <TableHead>Vai trò ký</TableHead>
              <TableHead>Loại</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead>Thời điểm ký</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {signers.map((signer) => (
              <TableRow key={signer.id}>
                <TableCell>
                  <p className="font-medium">{signer.fullName}</p>
                  <p className="text-muted-foreground mt-1 text-xs">
                    {signer.email}
                  </p>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {signer.signerRole ?? 'Chưa chỉ định'}
                </TableCell>
                <TableCell>
                  <Badge variant="secondary">
                    {signer.userId ? 'Tài khoản' : 'Khách'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="space-y-1">
                    <SignerStatusBadge
                      pendingLabel={canManage ? 'Đã cấu hình' : 'Đang chờ ký'}
                      status={signer.status}
                    />
                    {signer.declineReason ? (
                      <p className="max-w-72 text-xs break-words whitespace-pre-wrap">
                        Lý do từ chối: {signer.declineReason}
                      </p>
                    ) : null}
                    {!signer.userId ? (
                      <div className="text-muted-foreground space-y-0.5 text-xs">
                        <p>
                          {signer.invitationDeliveryStatus === 'FAILED'
                            ? 'Gửi lời mời thất bại'
                            : signer.invitationDeliveryStatus === 'SENT'
                              ? 'Đã gửi lời mời'
                              : signer.invitationDeliveryStatus === 'NOT_SENT'
                                ? 'Sẽ gửi khi bắt đầu ký'
                                : 'Đang gửi lời mời'}
                        </p>
                        {signer.invitationExpiresAt ? (
                          <p>
                            {signer.status === 'EXPIRED'
                              ? 'Đã hết hạn'
                              : 'Hết hạn'}
                            : {formatDateTime(signer.invitationExpiresAt)}
                          </p>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {signer.signedAt
                    ? formatDateTime(signer.signedAt)
                    : 'Chưa ký'}
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap justify-end gap-2">
                    {!signer.userId &&
                    ['PENDING', 'OTP_VERIFIED', 'EXPIRED'].includes(
                      signer.status,
                    ) &&
                    signer.invitationExpiresAt &&
                    signer.invitationDeliveryStatus !== 'NOT_SENT' ? (
                      <RenewInvitationDialog
                        isPending={pendingSignerId === signer.id}
                        onRenew={() => onRenewInvitation(signer)}
                        signer={signer}
                      />
                    ) : null}
                    {canManage && signer.status === 'PENDING' ? (
                      <RemoveSignerDialog
                        isPending={pendingSignerId === signer.id}
                        onRemove={() => onRemove(signer)}
                        signer={signer}
                      />
                    ) : null}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DataTableSurface>

      <div className="grid gap-4 lg:hidden">
        {signers.map((signer) => (
          <Card
            className="hover:border-primary/20 overflow-hidden transition-[border-color,box-shadow] hover:shadow-[0_8px_30px_rgba(15,23,42,0.06)]"
            key={signer.id}
          >
            <CardHeader>
              <div className="flex items-start gap-3">
                <div className="bg-primary/10 text-primary ring-primary/10 flex size-11 shrink-0 items-center justify-center rounded-xl ring-1">
                  <UserRound aria-hidden="true" className="size-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <CardTitle className="text-base">
                      {signer.fullName}
                    </CardTitle>
                    <Badge variant="secondary">
                      {signer.userId ? 'Tài khoản' : 'Khách'}
                    </Badge>
                  </div>
                  <CardDescription className="mt-1 flex items-center gap-1.5">
                    <Mail aria-hidden="true" className="size-3.5" />
                    <span className="truncate">{signer.email}</span>
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-surface-subtle/70 flex flex-wrap items-center justify-between gap-2 rounded-xl p-3.5">
                <span className="text-muted-foreground text-sm">
                  {signer.signerRole ?? 'Chưa chỉ định vai trò ký'}
                </span>
                <SignerStatusBadge
                  pendingLabel={canManage ? 'Đã cấu hình' : 'Đang chờ ký'}
                  status={signer.status}
                />
              </div>
              {!signer.userId ? (
                <div className="text-muted-foreground space-y-1 text-xs">
                  <p>
                    {signer.invitationDeliveryStatus === 'FAILED'
                      ? 'Gửi lời mời thất bại — hãy thử gửi lại.'
                      : signer.invitationDeliveryStatus === 'SENT'
                        ? 'Lời mời đã được gửi qua email.'
                        : signer.invitationDeliveryStatus === 'NOT_SENT'
                          ? 'Lời mời sẽ được gửi khi bắt đầu ký.'
                          : 'Lời mời đang được xử lý.'}
                  </p>
                  {signer.invitationExpiresAt ? (
                    <p>
                      {signer.status === 'EXPIRED' ? 'Đã hết hạn' : 'Hết hạn'}:{' '}
                      {formatDateTime(signer.invitationExpiresAt)}
                    </p>
                  ) : null}
                </div>
              ) : null}
              {signer.signedAt ? (
                <p className="text-muted-foreground text-xs">
                  Đã ký lúc {formatDateTime(signer.signedAt)}
                </p>
              ) : null}
              {signer.declineReason ? (
                <p className="text-sm break-words whitespace-pre-wrap">
                  Lý do từ chối: {signer.declineReason}
                </p>
              ) : null}
              {!signer.userId &&
              ['PENDING', 'OTP_VERIFIED', 'EXPIRED'].includes(signer.status) &&
              signer.invitationExpiresAt &&
              signer.invitationDeliveryStatus !== 'NOT_SENT' ? (
                <div className="border-border/70 flex flex-wrap justify-end gap-2 border-t pt-4">
                  <RenewInvitationDialog
                    isPending={pendingSignerId === signer.id}
                    onRenew={() => onRenewInvitation(signer)}
                    signer={signer}
                  />
                  {canManage && signer.status === 'PENDING' ? (
                    <RemoveSignerDialog
                      isPending={pendingSignerId === signer.id}
                      onRemove={() => onRemove(signer)}
                      signer={signer}
                    />
                  ) : null}
                </div>
              ) : canManage && signer.status === 'PENDING' ? (
                <div className="border-border/70 flex justify-end border-t pt-4">
                  <RemoveSignerDialog
                    isPending={pendingSignerId === signer.id}
                    onRemove={() => onRemove(signer)}
                    signer={signer}
                  />
                </div>
              ) : null}
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
