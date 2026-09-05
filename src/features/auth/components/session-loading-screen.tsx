import { Brand } from '@/components/layout/brand';
import { LoadingState } from '@/components/common/loading-state';

export function SessionLoadingScreen() {
  return (
    <main className="bg-muted/30 grid min-h-screen place-items-center p-6">
      <div className="w-full max-w-sm text-center">
        <Brand className="mb-4 justify-center" />
        <LoadingState
          className="min-h-24"
          label="Đang khôi phục phiên đăng nhập"
        />
        <p className="text-muted-foreground text-sm">
          Đang khôi phục phiên đăng nhập…
        </p>
      </div>
    </main>
  );
}
