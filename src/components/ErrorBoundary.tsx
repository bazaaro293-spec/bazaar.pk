import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    let readable = 'Something went wrong while loading this view.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed?.error) {
        if (parsed.error.toLowerCase().includes('permission')) {
          readable =
            'Access was denied for this action. Please sign in with an authorized account and try again.';
        } else if (parsed.error.toLowerCase().includes('quota')) {
          readable =
            'Daily database quota has been reached. Please try again tomorrow after midnight Pacific.';
        } else {
          readable = parsed.error;
        }
      }
    } catch {
      if (error.message) {
        readable = error.message;
      }
    }
    return { hasError: true, message: readable };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-canvas flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-surface border border-border-hairline rounded-lg p-8 text-center">
            <h1 className="font-display text-2xl font-semibold text-ink mb-2">
              Unable to load view
            </h1>
            <p className="text-sm text-ink-muted leading-relaxed mb-6">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover transition-colors whitespace-nowrap"
            >
              <RefreshCw className="w-4 h-4" />
              Reload bazaar.pk
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
