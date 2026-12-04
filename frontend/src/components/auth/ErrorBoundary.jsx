import { Component } from 'react';

/**
 * Catches any render crash and shows a friendly card instead of a white screen.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-warm-ivory flex items-center justify-center p-4">
          <div className="cb-card p-8 max-w-md text-center">
            <div className="w-16 h-16 rounded-full bg-error-container mx-auto flex items-center justify-center mb-4">
              <span className="material-symbols-outlined text-error text-headline-md" style={{ fontVariationSettings: "'FILL' 1" }}>
                healing
              </span>
            </div>
            <h1 className="font-headline text-title-lg text-deep-teal mb-1">A little hiccup!</h1>
            <p className="font-body text-body-md text-on-surface-variant mb-1">
              Something went wrong, but your data is safe.
            </p>
            <p className="font-mono text-mono-md text-muted-grey mb-5 break-all">
              {String(this.state.error.message || this.state.error).slice(0, 200)}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => window.location.reload()}
                className="cb-btn-primary flex-1 justify-center"
              >
                <span className="material-symbols-outlined text-title-md">refresh</span>
                Reload Page
              </button>
              <button
                onClick={() => this.setState({ error: null })}
                className="cb-btn-secondary flex-1 justify-center"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
