import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Une erreur inattendue est survenue.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      let displayDetail = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as {
          error?: string;
          operationType?: string;
          path?: string;
        };
        if (parsed.error) {
          displayDetail = `${parsed.error}${parsed.path ? ` (${parsed.operationType ?? 'op'} · ${parsed.path})` : ''}`;
        }
      } catch {
        // Keep plain message
      }

      return (
        <div className="min-h-screen bg-[#0E1220] text-[#F4F2EC] flex items-center justify-center p-6 font-body">
          <div className="max-w-lg w-full clip-kickoff bg-[#161C30] border border-[#FF4D2A]/60 p-6 flex flex-col gap-4 shadow-2xl">
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#FF4D2A]">
              INTERRUPTION SYSTÈME
            </span>
            <h1 className="font-athletic uppercase text-3xl font-extrabold leading-none">
              Impossible de finaliser l&apos;opération
            </h1>
            <p className="font-mono text-xs text-[#C7D0E2] bg-[#0E1220] border border-[#F4F2EC]/12 p-3 break-words">
              {displayDetail}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="self-start px-5 py-2.5 clip-kickoff-sm bg-[#FF4D2A] text-[#F4F2EC] font-athletic uppercase text-sm font-extrabold tracking-wide cursor-pointer"
            >
              Revenir à l&apos;application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
