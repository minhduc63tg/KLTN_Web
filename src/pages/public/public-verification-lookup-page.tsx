import { ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

import { Brand } from '@/components/layout/brand';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { VerificationCodeLookupForm } from '@/features/qr/components/verification-code-lookup-form';
import { buildVerificationPath } from '@/features/qr/utils/verification-code';
import { useDocumentTitle } from '@/lib/use-document-title';

/** Entry point for people who have a verification code or link but no ready-made URL. */
export function PublicVerificationLookupPage() {
  const navigate = useNavigate();
  useDocumentTitle('Tra cứu xác minh tài liệu · ContractHub');

  return (
    <div className="bg-muted/30 min-h-screen">
      <a
        className="bg-background text-foreground focus-visible:ring-ring fixed top-3 left-3 z-50 -translate-y-20 rounded-md px-4 py-2 text-sm font-medium shadow-lg transition-transform focus:translate-y-0 focus-visible:ring-2"
        href="#verification-lookup-content"
      >
        Bỏ qua đầu trang
      </a>
      <header className="bg-background border-b">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <Brand />
          <div className="flex items-center gap-2">
            <Badge variant="outline">
              <ShieldCheck aria-hidden="true" />
              Xác minh công khai
            </Badge>
            <Button asChild className="hidden sm:inline-flex" variant="ghost">
              <Link to="/login">Đăng nhập</Link>
            </Button>
          </div>
        </div>
      </header>

      <main
        className="mx-auto w-full max-w-2xl space-y-6 px-4 py-8 sm:px-6 sm:py-12"
        id="verification-lookup-content"
        tabIndex={-1}
      >
        <div className="text-center">
          <p className="text-primary text-sm font-semibold tracking-[0.12em] uppercase">
            Kiểm chứng tài liệu
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Tra cứu xác minh tài liệu
          </h1>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            Không cần tài khoản. Sau khi nhập mã, bạn sẽ thấy kết quả đối chiếu
            với blockchain và có thể tải file đang giữ để so sánh SHA-256.
          </p>
        </div>

        <VerificationCodeLookupForm
          onSubmitCode={(code) => void navigate(buildVerificationPath(code))}
        />

        <p className="text-muted-foreground text-center text-xs leading-5">
          Mã xác minh chỉ cho phép kiểm tra tính toàn vẹn của tài liệu. Nó không
          cấp quyền tải file gốc hay xem thông tin người ký.
        </p>
      </main>
    </div>
  );
}
