import { ArrowLeft, FileQuestion } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/button';

export function NotFoundPage() {
  return (
    <main className="bg-muted/30 grid min-h-screen place-items-center p-6">
      <div className="max-w-md text-center">
        <div className="bg-primary/10 text-primary mx-auto mb-5 flex size-12 items-center justify-center rounded-full">
          <FileQuestion aria-hidden="true" className="size-6" />
        </div>
        <p className="text-primary text-sm font-semibold">404</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">
          Không tìm thấy trang
        </h1>
        <p className="text-muted-foreground mt-3 text-sm leading-6">
          Địa chỉ này không tồn tại hoặc chưa thuộc phạm vi frontend hiện tại.
        </p>
        <Button asChild className="mt-7">
          <Link to="/app">
            <ArrowLeft aria-hidden="true" />
            Về trang nền tảng
          </Link>
        </Button>
      </div>
    </main>
  );
}
