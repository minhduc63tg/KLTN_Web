import { isRouteErrorResponse, useRouteError } from 'react-router-dom';

import { ErrorState } from '@/components/common/error-state';

function getRouteErrorMessage(error: unknown): string {
  if (isRouteErrorResponse(error)) {
    if (error.status === 404) {
      return 'Nội dung được yêu cầu không tồn tại.';
    }

    return 'Route hiện tại không thể được tải. Vui lòng thử lại.';
  }

  return 'Ứng dụng gặp lỗi ngoài dự kiến khi tải trang.';
}

export function RouteErrorPage() {
  const error = useRouteError();

  return (
    <main className="grid min-h-screen place-items-center p-6">
      <ErrorState
        className="w-full max-w-xl"
        message={getRouteErrorMessage(error)}
        onRetry={() => window.location.reload()}
        retryLabel="Tải lại trang"
        title="Không thể mở trang"
      />
    </main>
  );
}
