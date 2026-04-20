"use client";

import { useState, useEffect, useRef } from "react";

// Types for Pyodide
interface PyodideInterface {
  runPython: (code: string) => any;
  runPythonAsync: (code: string) => Promise<any>;
  setStdout: (options: { batched: (output: string) => void }) => void;
  setStderr: (options: { batched: (output: string) => void }) => void;
}

declare global {
  interface Window {
    loadPyodide: (options: { indexURL: string }) => Promise<PyodideInterface>;
  }
}

export const usePyodide = (onOutput: (output: string) => void) => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pyodideRef = useRef<PyodideInterface | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadEngine = async () => {
      try {
        // 1. Inject Pyodide Script if not present
        if (!window.loadPyodide) {
          const script = document.createElement("script");
          script.src = "https://cdn.jsdelivr.net/pyodide/v0.26.0/full/pyodide.js";
          script.async = true;
          document.head.appendChild(script);

          await new Promise((resolve) => {
            script.onload = resolve;
          });
        }

        // 2. Initialize Engine
        if (!pyodideRef.current) {
          const instance = await window.loadPyodide({
            indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.0/full/",
          });

          // Redirect outputs to our callback
          instance.setStdout({ batched: (text) => onOutput(text + "\n") });
          instance.setStderr({ batched: (text) => onOutput(text + "\n") });

          pyodideRef.current = instance;
        }

        if (isMounted) setIsLoading(false);
      } catch (err: any) {
        console.error("Pyodide Load Failed:", err);
        if (isMounted) {
          setError(err.message || "Failed to load Python engine.");
          setIsLoading(false);
        }
      }
    };

    loadEngine();

    return () => { isMounted = false; };
  }, [onOutput]);

  const runCode = async (code: string): Promise<string> => {
    if (!pyodideRef.current) return "";
    let output = "";
    
    // Temporarily override handlers to capture this specific run's output
    const oldStdout = pyodideRef.current.setStdout;
    const oldStderr = pyodideRef.current.setStderr;
    
    const capture = (text: string) => {
      output += text + "\n";
      onOutput(text + "\n");
    };

    pyodideRef.current.setStdout({ batched: capture });
    pyodideRef.current.setStderr({ batched: capture });

    try {
      await pyodideRef.current.runPythonAsync(code);
    } catch (err: any) {
      const errMsg = `Error: ${err.message}\n`;
      output += errMsg;
      onOutput(errMsg);
    }
    
    return output;
  };

  return { isLoading, error, runCode };
};
