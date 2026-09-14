import { useMutation } from '@tanstack/react-query';
import { QrCode } from 'lucide-react';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

import type { IssuePublicVerificationResponse } from '../types/qr';
import { IssuePublicVerificationDialog } from './issue-public-verification-dialog';
import { PublicVerificationQrCard } from './public-verification-qr-card';

interface PublicVerificationPanelProps {
  documentLabel: string;
  onIssue: () => Promise<IssuePublicVerificationResponse>;
}

export function PublicVerificationPanel({
  documentLabel,
  onIssue,
}: PublicVerificationPanelProps) {
  const issueMutation = useMutation({ mutationFn: onIssue });

  return (
    <section className="space-y-6" aria-labelledby="public-verification-title">
      <Card className="border-info/20 bg-info-soft/30">
        <CardHeader>
          <div className="flex items-start gap-3">
            <span className="bg-info-soft text-info-foreground ring-info/10 flex size-10 shrink-0 items-center justify-center rounded-xl ring-1">
              <QrCode aria-hidden="true" className="size-5" />
            </span>
            <div>
              <CardTitle id="public-verification-title">
                Xác minh công khai bằng QR
              </CardTitle>
              <CardDescription className="mt-1">
                Phát hành đường dẫn để người nhận tự kiểm tra {documentLabel}
                mà không cần tài khoản ContractHub.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <AlertTitle>Yêu cầu anchor đã xác nhận</AlertTitle>
            <AlertDescription>
              Hệ thống chỉ phát hành mã cho tài liệu thuộc tài khoản hiện tại và
              đã có anchor xác nhận. Trạng thái blockchain sẽ được kiểm tra lại
              khi gửi yêu cầu.
            </AlertDescription>
          </Alert>
          <div className="flex justify-end">
            <IssuePublicVerificationDialog
              documentLabel={documentLabel}
              hasIssuedResult={Boolean(issueMutation.data)}
              isPending={issueMutation.isPending}
              onIssue={async () => {
                await issueMutation.mutateAsync();
              }}
            />
          </div>
        </CardContent>
      </Card>

      {issueMutation.data ? (
        <PublicVerificationQrCard result={issueMutation.data} />
      ) : null}
    </section>
  );
}
