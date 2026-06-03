import React, { ErrorInfo, ReactNode } from 'react';
import { captureError } from '@/utils/monitoring';
import { AlertTriangle, RefreshCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/**
 * ErrorBoundary catches JavaScript errors anywhere in their child component tree,
 * logs those errors, and displays a branded fallback UI.
 */
export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    captureError(error, { componentStack: errorInfo.componentStack ?? undefined });
  }

  handleReload = () => {
    // Clear any potentially corrupted state and reload the page
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#0F1923] p-4 font-sans">
          <div className="max-w-md w-full bg-[#1E2A3A] border-t-4 border-[#EF4444] rounded-lg shadow-xl p-8 text-center">
            <div className="flex justify-center mb-6">
              <div className="bg-[#EF4444]/10 p-4 rounded-full">
                <AlertTriangle className="w-12 h-12 text-[#EF4444]" />
              </div>
            </div>

            <h1 className="text-2xl font-bold text-white mb-2">Something went wrong</h1>

            <p className="text-[#ABABAB] mb-6">
              The application encountered an unexpected error. Our team has been notified and we are
              looking into it.
            </p>

            {import.meta.env.DEV && this.state.error && (
              <div className="mb-6 p-4 bg-black/20 rounded text-left overflow-auto max-h-40 border border-white/5">
                <code className="text-xs text-[#F5A623] break-all">
                  {this.state.error.stack || this.state.error.toString()}
                </code>
              </div>
            )}

            <button
              onClick={this.handleReload}
              className="inline-flex items-center justify-center w-full px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-[#2B5F8E] hover:bg-[#1B4F7A] transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#2B5F8E]"
            >
              <RefreshCcw className="w-4 h-4 mr-2" />
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
