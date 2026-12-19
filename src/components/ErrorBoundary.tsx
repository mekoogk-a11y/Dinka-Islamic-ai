import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application error boundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF8F3] text-[#17211D] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#0B3B2E]/15 rounded-2xl p-8">
            <h2 className="font-display text-2xl text-[#0B3B2E] mb-3">Something went wrong</h2>
            <p className="text-sm text-[#52615B] leading-relaxed mb-6">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="px-5 py-2.5 text-sm font-medium bg-[#0B3B2E] text-[#FAF8F3] rounded-lg hover:bg-[#145342] transition-colors"
            >
              Return to DINKA ISLAM AI
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
