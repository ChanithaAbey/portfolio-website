"use client";

import { Component, type ReactNode } from "react";

/**
 * Catches a 3D scene that fails (a model or texture that will not load, a lost
 * context at set-up) so the page keeps its flat fallback instead of falling to
 * the error page. Renders nothing once it has caught.
 */
export class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
