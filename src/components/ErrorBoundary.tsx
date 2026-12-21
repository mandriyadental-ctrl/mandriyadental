import React from 'react';
import { buildWhatsAppLink, CLINIC_CONFIG } from '../data/config';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  resetKey?: string | number;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    if (import.meta.env.DEV) {
      console.error('Unhandled UI error:', error, errorInfo);
    }
  }

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    if (this.props.fallback) {
      return this.props.fallback;
    }

    return (
      <div
        role="alert"
        className="flex min-h-screen flex-col items-center justify-center bg-[#F1F8E9] px-6 py-16 text-center text-slate-900"
      >
        <div className="max-w-md rounded-3xl border border-[#7CB342]/25 bg-white p-8 shadow-xl">
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Something went wrong
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            We couldn’t display this section right now. You can reload the page or reach{' '}
            {CLINIC_CONFIG.fullName} directly below.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={this.handleReload}
              className="rounded-full bg-[#7CB342] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#689F38]"
            >
              Reload Page
            </button>
            <a
              href={CLINIC_CONFIG.contact.mobileHref}
              className="rounded-full border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
            >
              Call {CLINIC_CONFIG.contact.mobileDisplay}
            </a>
            <a
              href={buildWhatsAppLink()}
              target="_blank"
              rel="noopener noreferrer"
              referrerPolicy="no-referrer"
              className="rounded-full border border-[#7CB342]/40 bg-[#F1F8E9] px-5 py-2.5 text-sm font-semibold text-[#3E6B1C] transition-colors hover:bg-[#DCEDC8]"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    );
  }
}
