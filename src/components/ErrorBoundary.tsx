import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#171525] text-white flex items-center justify-center px-6">
          <div className="max-w-md w-full bg-[#1E1B30] border border-white/10 rounded-2xl p-8 text-center">
            <h2 className="font-display text-2xl font-bold mb-3">
              Something went wrong
            </h2>
            <p className="text-sm text-[#A49FB8] mb-6">
              Please reload the page to restore the studio workspace.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-lg bg-[#D4FF58] text-[#171525] font-semibold text-sm hover:brightness-95 transition"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
