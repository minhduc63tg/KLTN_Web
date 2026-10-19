import { Download, ExternalLink, LoaderCircle, QrCode } from 'lucide-react';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';

import { CopyableValue } from '@/components/common/copyable-value';
import { MetadataGrid, MetadataItem } from '@/components/common/metadata-grid';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { formatDateTime } from '@/lib/formatters/date';
import { getVerificationTargetLabel } from '@/features/blockchain/utils/verification-result';

import type { IssuePublicVerificationResponse } from '../types/qr';
import { createPublicVerificationUrl } from '../utils/public-verification-url';

export function PublicVerificationQrCard({
  result,
}: {
  result: IssuePublicVerificationResponse;
}) {
  const publicUrl = createPublicVerificationUrl(
    result.verificationCode,
    typeof window === 'undefined' ? 'http://localhost' : window.location.origin,
  );
  const [qrImage, setQrImage] = useState<{
    verificationCode: string;
    dataUrl: string;
  } | null>(null);
  const [failedCode, setFailedCode] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void QRCode.toDataURL(publicUrl, {
      errorCorrectionLevel: 'M',
      margin: 2,
      width: 320,
      color: { dark: '#0f172a', light: '#ffffff' },
    })
      .then((dataUrl) => {
        if (active) {
          setQrImage({ verificationCode: result.verificationCode, dataUrl });
          setFailedCode(null);
        }
      })
      .catch(() => {
        if (active) setFailedCode(result.verificationCode);
      });

    return () => {
      active = false;
    };
  }, [publicUrl, result.verificationCode]);

  const qrDataUrl =
    qrImage?.verificationCode === result.verificationCode
      ? qrImage.dataUrl
      : null;
  const generationFailed = failedCode === result.verificationCode;

  const targetLabel = getVerificationTargetLabel(result.targetType);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start gap-3">
          <span className="bg-success-soft text-success-foreground ring-success/10 flex size-10 shrink-0 items-center justify-center rounded-xl ring-1">
            <QrCode aria-hidden="true" className="size-5" />
          </span>
          <div>
            <CardTitle>Mã QR xác minh đã sẵn sàng</CardTitle>
            <CardDescription className="mt-1">
              Người nhận có thể quét QR hoặc mở liên kết mà không cần đăng nhập.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid items-start gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
          <div className="grid min-h-80 place-items-center rounded-2xl border bg-white p-4">
            {qrDataUrl ? (
              <img
                alt={`Mã QR xác minh công khai cho ${targetLabel.toLowerCase()}`}
                className="size-full max-h-72 max-w-72"
                height="320"
                src={qrDataUrl}
                width="320"
              />
            ) : generationFailed ? (
              <p className="max-w-56 text-center text-sm text-slate-700">
                Không thể tạo ảnh QR. Liên kết bên cạnh vẫn có thể được sao chép
                và chia sẻ.
              </p>
            ) : (
              <LoaderCircle
                aria-label="Đang tạo mã QR"
                className="size-7 animate-spin text-slate-700"
              />
            )}
          </div>

          <div className="min-w-0 space-y-5">
            <MetadataGrid>
              <MetadataItem label="Loại tài liệu" value={targetLabel} />
              <MetadataItem
                label="Phát hành lúc"
                value={formatDateTime(result.issuedAt)}
              />
            </MetadataGrid>

            {publicUrl ? (
              <CopyableValue label="Liên kết xác minh" value={publicUrl} />
            ) : null}

            <div className="flex flex-col gap-2 sm:flex-row">
              {qrDataUrl ? (
                <Button asChild>
                  <a
                    download={`contracthub-verification-${result.targetType.toLowerCase()}.png`}
                    href={qrDataUrl}
                  >
                    <Download aria-hidden="true" />
                    Tải ảnh QR
                  </a>
                </Button>
              ) : null}
              {publicUrl ? (
                <Button asChild variant="outline">
                  <a href={publicUrl} rel="noreferrer" target="_blank">
                    <ExternalLink aria-hidden="true" />
                    Mở trang xác minh
                  </a>
                </Button>
              ) : null}
            </div>
          </div>
        </div>

        <Alert>
          <AlertTitle>Liên kết này được phép chia sẻ công khai</AlertTitle>
          <AlertDescription>
            Trang công khai chỉ hiển thị metadata tài liệu và kết quả đối chiếu
            blockchain do dịch vụ xác minh trả về; không hiển thị mã nội bộ,
            file gốc, người ký hoặc thông tin tài khoản.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
