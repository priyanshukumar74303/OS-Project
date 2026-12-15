import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-sand-100 p-6 text-olive-900 dark:bg-lab-dark dark:text-sand-100">
          <div className="max-w-lg rounded-xl border border-red-300 bg-white p-6 shadow-sm dark:border-red-900 dark:bg-lab-surface">
            <h1 className="text-lg font-semibold text-red-700 dark:text-red-400">
              DiskLab encountered a runtime error
            </h1>
            <p className="mt-2 text-sm text-olive-700 dark:text-sand-200">
              {this.state.error?.message || 'An unexpected error occurred while rendering the application.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-lg bg-olive-600 px-4 py-2 text-sm font-medium text-sand-50 hover:bg-olive-700"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
