import { useState } from 'react';
import {
  ExternalLink,
  FileText,
  Fingerprint,
  LoaderCircle,
  Lock,
  Paperclip,
} from 'lucide-react';
import { toast } from 'sonner';

import { DataTableSurface } from '@/components/common/data-table-surface';
import { Button } from '@/components/ui/button';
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
import { toneIconBoxClass } from '@/lib/status-tone';
import { cn } from '@/lib/utils';
import { SigningAssignmentAiChat } from '@/features/ai-chat/components/signing-assignment-ai-chat';
import { loadRegisteredSigningDocument } from '../api/signer-api';

import type { SignDocumentFormValues } from '../schemas/sign-document-schema';
import type { Signer, SigningAssignment } from '../types/signer';
import {
  canSignAsRegistered,
  getSignerDocumentReference,
} from '../utils/signing-assignment';
import { RegisteredSignDialog } from './registered-sign-dialog';
import { DeclineSigningDialog } from './decline-signing-dialog';
import { SignerStatusBadge } from './signer-status-badge';
import {
  getSignerStatusPresentation,
  type PendingSignerKind,
} from '../utils/signer-status';

interface SigningAssignmentListProps {
  assignments: SigningAssignment[];
  onDecline: (signer: SigningAssignment, reason: string) => Promise<void>;
  onSign: (
    signer: SigningAssignment,
    values: SignDocumentFormValues,
  ) => Promise<void>;
}

function pendingLabel(signer: SigningAssignment): string | undefined {
  if (signer.status !== 'PENDING') return undefined;
  if (signer.assignmentState === 'CONFIGURED') return 'Đã được cấu hình';
  if (signer.assignmentState === 'OPEN') return 'Đang chờ bạn ký';
  return 'Chưa thể ký';
}

function pendingKind(signer: SigningAssignment): PendingSignerKind | undefined {
  if (signer.status !== 'PENDING') return undefined;
  return signer.assignmentState === 'OPEN' ? 'action' : 'locked';
}

function DocumentTypeIcon({
  signer,
  className,
}: {
  signer: SigningAssignment;
  className: string;
}) {
  const isAppendix = getSignerDocumentReference(signer).type === 'appendix';
  const Icon = isAppendix ? Paperclip : FileText;
  const { tone } = getSignerStatusPresentation(signer.status, {
    kind: pendingKind(signer),
  });
  return (
    <div
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-xl ring-1',
        toneIconBoxClass[tone],
        className,
      )}
      title={isAppendix ? 'Phụ lục' : 'Hợp đồng'}
    >
      <Icon className="size-4" />
    </div>
  );
}

function CannotSignReason({
  reason,
  className,
}: {
  reason: string;
  className?: string;
}) {
  return (
    <p
      className={cn(
        'text-muted-foreground flex items-start gap-1.5 text-xs',
        className,
      )}
    >
      <Lock aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
      <span>{reason}</span>
    </p>
  );
}

function SignatureAction({ signer }: { signer: Signer }) {
  if (!signer.signatureImageUrl) return null;

  return (
    <Button asChild size="sm" variant="outline">
      <a href={signer.signatureImageUrl} rel="noreferrer" target="_blank">
        Xem chữ ký
        <ExternalLink aria-hidden="true" />
      </a>
    </Button>
  );
}

function SignedDocumentAction({ signer }: { signer: Signer }) {
  const [loading, setLoading] = useState(false);

  const openDocument = async () => {
    setLoading(true);
    try {
      const blob = await loadRegisteredSigningDocument(signer.id);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noreferrer';
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch {
      toast.error(
        'Không thể mở tài liệu. Hãy tải lại hoặc liên hệ chủ sở hữu.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      disabled={loading}
      onClick={() => void openDocument()}
      size="sm"
      variant="outline"
    >
      {loading ? (
        <LoaderCircle aria-hidden="true" className="animate-spin" />
      ) : (
        <FileText />
      )}
      Xem tài liệu
    </Button>
  );
}

export function SigningAssignmentList({
  assignments,
  onSign,
  onDecline,
}: SigningAssignmentListProps) {
  return (
    <>
      <DataTableSurface className="hidden lg:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tài liệu</TableHead>
              <TableHead>Vai trò ký</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead>Được giao</TableHead>
              <TableHead>Thời điểm ký</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {assignments.map((signer) => {
              const document = getSignerDocumentReference(signer);

              return (
                <TableRow
                  className={cn(
                    canSignAsRegistered(signer) &&
                      'bg-primary/[0.04] shadow-[inset_3px_0_0_var(--color-primary)]',
                  )}
                  key={signer.id}
                >
                  <TableCell>
                    <div className="flex items-start gap-3">
                      <DocumentTypeIcon className="size-9" signer={signer} />
                      <div className="min-w-0">
                        <p className="text-primary font-mono text-xs font-semibold">
                          {signer.document?.code ?? document.label}
                        </p>
                        <p className="mt-1 max-w-72 truncate font-medium">
                          {signer.document?.title ?? document.label}
                        </p>
                        {signer.document ? (
                          <p className="text-muted-foreground mt-1 flex max-w-72 items-center gap-1 text-xs">
                            <span className="truncate">
                              {signer.document.type === 'CONTRACT'
                                ? `Phiên bản ${signer.document.versionNumber ?? '—'}`
                                : `Thuộc ${signer.document.contractCode} · ${signer.document.contractTitle}`}
                            </span>
                            <span aria-hidden="true">·</span>
                            <Fingerprint
                              aria-label="Hash tài liệu"
                              className="size-3.5 shrink-0"
                            />
                            <span className="font-mono">
                              {signer.document.fileHash.slice(0, 12)}…
                            </span>
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {signer.signerRole ?? 'Chưa chỉ định'}
                  </TableCell>
                  <TableCell>
                    <SignerStatusBadge
                      pendingKind={pendingKind(signer)}
                      pendingLabel={pendingLabel(signer)}
                      status={signer.status}
                    />
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDateTime(signer.createdAt)}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {signer.signedAt
                      ? formatDateTime(signer.signedAt)
                      : 'Chưa ký'}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap justify-end gap-2">
                      <SigningAssignmentAiChat
                        document={signer.document}
                        documentLabel={signer.document?.code ?? document.label}
                      />
                      {canSignAsRegistered(signer) ? (
                        <RegisteredSignDialog
                          onSign={(values) => onSign(signer, values)}
                          signer={signer}
                        />
                      ) : (
                        <>
                          {(signer.canViewDocument ??
                          signer.status === 'SIGNED') ? (
                            <SignedDocumentAction signer={signer} />
                          ) : null}
                          <SignatureAction signer={signer} />
                        </>
                      )}
                    </div>
                    {!signer.canSign && signer.canSignReason ? (
                      <CannotSignReason
                        className="mt-2 justify-end text-right"
                        reason={signer.canSignReason}
                      />
                    ) : null}
                    {signer.closureReason ? (
                      <p className="mt-2 text-sm break-words whitespace-pre-wrap">
                        Lý do kết thúc: {signer.closureReason}
                      </p>
                    ) : null}
                    {canSignAsRegistered(signer) ? (
                      <div className="mt-2 flex justify-end">
                        <DeclineSigningDialog
                          documentLabel={
                            signer.document?.code ?? document.label
                          }
                          onDecline={(reason) => onDecline(signer, reason)}
                        />
                      </div>
                    ) : null}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </DataTableSurface>

      <div className="grid gap-4 lg:hidden">
        {assignments.map((signer) => {
          const document = getSignerDocumentReference(signer);

          return (
            <Card
              className={cn(
                'hover:border-primary/20 overflow-hidden transition-[border-color,box-shadow] hover:shadow-[0_8px_30px_rgba(15,23,42,0.06)]',
                canSignAsRegistered(signer) &&
                  'border-primary/35 shadow-[inset_3px_0_0_var(--color-primary)]',
              )}
              key={signer.id}
            >
              <CardHeader>
                <div className="flex items-start gap-3">
                  <DocumentTypeIcon className="size-11" signer={signer} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CardTitle className="text-base">
                        {signer.document?.code ?? document.label}
                      </CardTitle>
                      <SignerStatusBadge
                        pendingKind={pendingKind(signer)}
                        pendingLabel={pendingLabel(signer)}
                        status={signer.status}
                      />
                    </div>
                    <CardDescription className="mt-1 truncate">
                      {signer.document?.title ?? document.label}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                {document.type === 'appendix' ? (
                  <p className="text-muted-foreground truncate text-xs">
                    Hợp đồng:{' '}
                    {signer.document?.contractCode ?? signer.contractId}
                    {signer.document?.contractTitle
                      ? ` · ${signer.document.contractTitle}`
                      : ''}
                  </p>
                ) : null}
                {signer.document ? (
                  <p className="text-muted-foreground flex items-center gap-1.5 font-mono text-xs">
                    <Fingerprint aria-hidden="true" className="size-3.5" />
                    SHA-256: {signer.document.fileHash.slice(0, 18)}…
                  </p>
                ) : null}
                {!signer.canSign && signer.canSignReason ? (
                  <CannotSignReason reason={signer.canSignReason} />
                ) : null}
                {signer.closureReason ? (
                  <p className="text-sm break-words whitespace-pre-wrap">
                    Lý do kết thúc: {signer.closureReason}
                  </p>
                ) : null}
                <SigningAssignmentAiChat
                  document={signer.document}
                  documentLabel={signer.document?.code ?? document.label}
                />
                {canSignAsRegistered(signer) ? (
                  <DeclineSigningDialog
                    documentLabel={signer.document?.code ?? document.label}
                    onDecline={(reason) => onDecline(signer, reason)}
                  />
                ) : null}
                <div className="bg-surface-subtle/70 space-y-3 rounded-xl p-3.5">
                  <div className="flex justify-between gap-4">
                    <span className="text-muted-foreground">Vai trò ký</span>
                    <span className="text-right font-medium">
                      {signer.signerRole ?? 'Chưa chỉ định'}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-muted-foreground">Được giao</span>
                    <span className="text-right">
                      {formatDateTime(signer.createdAt)}
                    </span>
                  </div>
                  {signer.signedAt ? (
                    <div className="flex justify-between gap-4">
                      <span className="text-muted-foreground">Đã ký</span>
                      <span className="text-right">
                        {formatDateTime(signer.signedAt)}
                      </span>
                    </div>
                  ) : null}
                </div>
                {canSignAsRegistered(signer) ||
                signer.canViewDocument ||
                signer.status === 'SIGNED' ||
                signer.signatureImageUrl ? (
                  <div className="border-border/70 flex justify-end border-t pt-4">
                    {canSignAsRegistered(signer) ? (
                      <RegisteredSignDialog
                        onSign={(values) => onSign(signer, values)}
                        signer={signer}
                      />
                    ) : (
                      <div className="flex flex-wrap justify-end gap-2">
                        {(signer.canViewDocument ??
                        signer.status === 'SIGNED') ? (
                          <SignedDocumentAction signer={signer} />
                        ) : null}
                        <SignatureAction signer={signer} />
                      </div>
                    )}
                  </div>
                ) : null}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </>
  );
}
