import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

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
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  handleRecover = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="min-h-[60vh] flex items-center justify-center p-6"
        >
          <div className="sportiq-card max-w-lg w-full p-6 space-y-4 text-center">
            <div
              className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--color-danger) 16%, transparent)',
                color: 'var(--color-danger)',
              }}
            >
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-theme-text">
              View Recovery Required
            </h2>
            <p className="text-sm text-theme-muted">
              A component encountered an unexpected state. No application data was lost.
            </p>
            <p className="text-xs font-mono p-3 rounded-lg bg-theme-elevated border border-theme-border text-theme-muted break-words">
              {this.state.message}
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={this.handleRecover}
                className="sportiq-btn-primary px-4 py-2 text-sm inline-flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reload View</span>
              </button>
              <a
                href="/"
                className="sportiq-btn-secondary px-4 py-2 text-sm"
              >
                Return to Overview
              </a>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
