import { Component, type ErrorInfo, type ReactNode } from 'react';
import Button from './Button';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

// ErrorBoundary досі реалізується лише класовим компонентом
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('❌ React render error:', error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: undefined });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-8 text-center">
          <div className="text-6xl">💥</div>
          <h2 className="text-2xl font-bold">Щось пішло не так</h2>
          <p className="max-w-md text-gray-600 dark:text-gray-400">
            Сталася непередбачена помилка. Спробуйте оновити сторінку.
          </p>
          {import.meta.env.DEV && this.state.error && (
            <pre className="max-w-2xl overflow-auto rounded-lg bg-gray-100 p-4 text-left text-xs dark:bg-gray-900">
              {this.state.error.message}
            </pre>
          )}
          <Button onClick={this.handleReset}>Оновити</Button>
        </div>
      );
    }
    return this.props.children;
  }
}