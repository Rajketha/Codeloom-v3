"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 text-center">
          <div className="max-w-md p-8 rounded-[2.5rem] bg-slate-900 border border-red-500/20 glass">
            <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center mx-auto mb-6 text-red-500">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold mb-2">Protocol Disrupted</h1>
            <p className="text-slate-400 mb-8 text-sm leading-relaxed">
              A runtime divergence has been detected in the learning matrix. 
              The system has been stabilized.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="w-full h-14 rounded-2xl bg-white text-slate-950 font-bold flex items-center justify-center gap-2 hover:bg-slate-200 transition-colors"
            >
              <RotateCcw className="w-5 h-5" /> REBOOT CORE
            </button>
            <div className="mt-8 pt-6 border-t border-white/5 text-[10px] font-mono text-slate-600 uppercase tracking-widest">
              Error: {this.state.error?.message || "Unknown Exception"}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
