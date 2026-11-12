import { Download, KeyRound } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { env } from '@/lib/env';

export const DEMO_ROOT_CERTIFICATE_URL = `${env.apiBaseUrl}/pki/root-ca.crt`;

/** How to make a PDF reader trust signatures made with certificates issued by the internal demo CA. */
export function DemoRootCertificateHelp() {
  return (
    <div className="bg-surface-subtle/70 border-border/60 space-y-3 rounded-xl border p-4">
      <div className="flex items-start gap-2">
        <KeyRound
          aria-hidden="true"
          className="text-primary mt-0.5 size-5 shrink-0"
        />
        <div className="space-y-1">
          <p className="text-sm font-semibold">
            Kiểm tra chữ ký số bằng Adobe Acrobat Reader
          </p>
          <p className="text-muted-foreground text-xs leading-5">
            Chứng thư của người ký do CA nội bộ của hệ thống cấp, không phải do
            tổ chức chứng thực được cấp phép. Adobe chỉ hiện tích xanh sau khi
            bạn tin chứng thư gốc của CA nội bộ.
          </p>
        </div>
      </div>
      <Button asChild size="sm" variant="outline">
        <a download href={DEMO_ROOT_CERTIFICATE_URL}>
          <Download aria-hidden="true" />
          Tải chứng thư gốc CA nội bộ
        </a>
      </Button>
      <details className="text-xs leading-5">
        <summary className="cursor-pointer font-medium">
          Cách import vào Adobe Acrobat Reader
        </summary>
        <ol className="text-muted-foreground mt-2 list-decimal space-y-1 pl-5">
          <li>
            Mở Edit → Preferences → Signatures → Identities &amp; Trusted
            Certificates → More…
          </li>
          <li>
            Chọn Trusted Certificates → Import, chọn file chứng thư gốc vừa tải
            rồi bấm Import.
          </li>
          <li>
            Chọn dòng “KLTN Demo Root CA (CA nội bộ)” → Edit Trust → tick “Use
            this certificate as a trusted root” → OK.
          </li>
          <li>
            Mở PDF đã ký, bấm Signature Panel. Mỗi người ký có một chữ ký; chữ
            ký hợp lệ báo “Document has not been modified since this signature
            was applied”.
          </li>
          <li>
            Thông báo “revocation could not be checked” và “not LTV enabled” là
            giới hạn đã biết của CA nội bộ, không phải lỗi của file.
          </li>
        </ol>
      </details>
    </div>
  );
}
