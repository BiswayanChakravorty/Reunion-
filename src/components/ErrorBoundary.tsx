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
    let readable = error.message || 'Something unexpected happened.';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && parsed.error) {
        readable = parsed.error.includes('Missing or insufficient permissions')
          ? 'You do not have permission to access this session right now.'
          : parsed.error;
      }
    } catch {
      // keep raw message
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error): void {
    console.error('CornerAI UI error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0E0F11] text-[#F4F5F7] flex items-center justify-center px-6">
          <div className="max-w-md w-full bg-[#17191D] border border-[#262A31] rounded-2xl p-8 text-center">
            <div className="w-10 h-10 rounded-full bg-[#E63946]/15 border border-[#E63946]/40 text-[#E63946] flex items-center justify-center mx-auto mb-4 text-sm font-bold">
              !
            </div>
            <h2 className="text-xl font-bold tracking-tight mb-2">
              Back to the corner
            </h2>
            <p className="text-sm text-[#9CA3AF] leading-relaxed mb-6">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="px-6 py-2.5 bg-[#E63946] hover:bg-[#C82836] text-white text-sm font-semibold rounded-full transition-colors whitespace-nowrap"
            >
              Return to CornerAI
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
