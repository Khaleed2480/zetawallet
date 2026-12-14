import { Component } from "react";

export default class ErrorBoundary extends Component {
  state = { error: null, componentStack: "" };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Render error:", error, info?.componentStack);
    this.setState({ componentStack: info?.componentStack ?? "" });
  }

  render() {
    const { error, componentStack } = this.state;
    if (!error) return this.props.children;

    const details = [
      String(error?.message ?? error),
      "",
      (error?.stack ?? "").split("\n").slice(0, 8).join("\n"),
      "",
      "Component stack:",
      componentStack.split("\n").slice(0, 10).join("\n"),
    ].join("\n");

    return (
      <div className="fixed inset-0 overflow-y-auto bg-bg p-4 text-ink">
        <div className="mx-auto max-w-lg space-y-3">
          <h1 className="text-lg font-semibold">Something went wrong</h1>
          <p className="text-sm text-muted">
            This screen crashed. Your wallet and funds are not affected. Send the text below to the developer.
          </p>
          <pre className="whitespace-pre-wrap break-all rounded-xl border border-line bg-surface p-3 font-mono text-[11px]">
            {details}
          </pre>
          <div className="flex gap-2">
            <button
              onClick={() => window.location.reload()}
              className="h-10 rounded-xl bg-accent px-4 text-sm font-semibold text-black"
            >
              Reload
            </button>
            <button
              onClick={() => navigator.clipboard?.writeText(details)}
              className="h-10 rounded-xl border border-line bg-card px-4 text-sm"
            >
              Copy details
            </button>
          </div>
        </div>
      </div>
    );
  }
}