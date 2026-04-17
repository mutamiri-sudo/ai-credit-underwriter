import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught', error, info);
  }
  reset = () => this.setState({ error: null });
  render() {
    if (this.state.error) {
      return (
        <div className="min-h-full flex items-center justify-center p-6">
          <div className="max-w-md rounded-lg bg-white ring-1 ring-red-200 p-6 shadow-sm">
            <div className="text-[10px] uppercase tracking-wider text-red-600 font-semibold">Interface error</div>
            <h1 className="mt-1 text-base font-semibold text-slate-900">Something went wrong rendering the page.</h1>
            <p className="mt-2 text-sm text-slate-600 break-words">{this.state.error.message}</p>
            <div className="mt-4 flex items-center gap-2">
              <button
                onClick={this.reset}
                className="rounded-md bg-[#0B3554] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#082944]"
              >
                Try again
              </button>
              <button
                onClick={() => window.location.reload()}
                className="rounded-md bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 ring-1 ring-inset ring-slate-300 hover:bg-slate-50"
              >
                Reload page
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
