import { ExternalLink, FileCheck2, FileText } from 'lucide-react';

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

import type { SignDocumentFormValues } from '../schemas/sign-document-schema';
import type { Signer } from '../types/signer';
import {
  canSignAsRegistered,
  getSignerDocumentReference,
} from '../utils/signing-assignment';
import { RegisteredSignDialog } from './registered-sign-dialog';
import { SignerStatusBadge } from './signer-status-badge';

interface SigningAssignmentListProps {
  assignments: Signer[];
  onSign: (signer: Signer, values: SignDocumentFormValues) => Promise<void>;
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

export function SigningAssignmentList({
  assignments,
  onSign,
}: SigningAssignmentListProps) {
  return (
    <>
      <div className="bg-card hidden overflow-hidden rounded-xl border lg:block">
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
                <TableRow key={signer.id}>
                  <TableCell>
                    <p className="font-medium">{document.label}</p>
                    <code className="text-muted-foreground mt-1 block max-w-56 truncate text-xs">
                      {document.documentId}
                    </code>
                    {document.type === 'appendix' ? (
                      <p className="text-muted-foreground mt-1 max-w-56 truncate text-xs">
                        Hợp đồng: {signer.contractId}
                      </p>
                    ) : null}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {signer.signerRole ?? 'Chưa chỉ định'}
                  </TableCell>
                  <TableCell>
                    <SignerStatusBadge status={signer.status} />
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
                    <div className="flex justify-end gap-2">
                      {canSignAsRegistered(signer) ? (
                        <RegisteredSignDialog
                          onSign={(values) => onSign(signer, values)}
                          signer={signer}
                        />
                      ) : (
                        <SignatureAction signer={signer} />
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <div className="grid gap-4 lg:hidden">
        {assignments.map((signer) => {
          const document = getSignerDocumentReference(signer);
          const DocumentIcon =
            document.type === 'appendix' ? FileCheck2 : FileText;

          return (
            <Card key={signer.id}>
              <CardHeader>
                <div className="flex items-start gap-3">
                  <div className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-lg">
                    <DocumentIcon aria-hidden="true" className="size-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CardTitle className="text-base">
                        {document.label}
                      </CardTitle>
                      <SignerStatusBadge status={signer.status} />
                    </div>
                    <CardDescription className="mt-1 truncate font-mono text-xs">
                      {document.documentId}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {document.type === 'appendix' ? (
                  <p className="text-muted-foreground truncate text-xs">
                    Hợp đồng: {signer.contractId}
                  </p>
                ) : null}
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
                {canSignAsRegistered(signer) || signer.signatureImageUrl ? (
                  <div className="flex justify-end border-t pt-4">
                    {canSignAsRegistered(signer) ? (
                      <RegisteredSignDialog
                        onSign={(values) => onSign(signer, values)}
                        signer={signer}
                      />
                    ) : (
                      <SignatureAction signer={signer} />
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
