import React, { Component, Suspense } from 'react';

export class PageBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }

  render() {
    if (this.state.failed) return <main className="page-load-state" role="alert">
      <h1>Unable to load this page.</h1>
      <p>Check your connection and try again.</p>
      <button className="action-button" onClick={() => window.location.reload()}>Try again</button>
      <a href="/">Back to home</a>
    </main>;
    return <Suspense fallback={<main className="page-load-state" role="status">Loading page…</main>}>
      {this.props.children}
    </Suspense>;
  }
}
