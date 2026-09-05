import { Component, type PropsWithChildren } from 'react';

import { ErrorState } from '@/components/common/error-state';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  PropsWithChildren,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  private handleRetry = (): void => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <main className="grid min-h-screen place-items-center p-6">
          <ErrorState
            className="w-full max-w-xl"
            message="Ứng dụng gặp lỗi ngoài dự kiến. Hãy thử tải lại giao diện."
            onRetry={this.handleRetry}
            retryLabel="Tải lại giao diện"
            title="Có lỗi xảy ra"
          />
        </main>
      );
    }

    return this.props.children;
  }
}
