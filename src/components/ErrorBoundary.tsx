import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('Application error caught by ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA] dark:bg-[#0B1120] text-[#1C2A44] dark:text-slate-100 p-6">
          <div className="max-w-md w-full bg-white dark:bg-[#131D31] border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-center space-y-4">
            <h2 className="text-lg font-bold">Terjadi Kesalahan Aplikasi</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Mohon muat ulang halaman untuk memulihkan tampilan dan sinkronisasi data.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2.5 bg-[#1C2A44] dark:bg-[#F2BA36] text-white dark:text-[#1C2A44] text-sm font-semibold rounded-lg cursor-pointer"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
