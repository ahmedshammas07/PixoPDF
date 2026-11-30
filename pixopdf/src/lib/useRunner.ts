import { useCallback, useState } from 'react';
import { errorMessage } from './errors';
import { tick } from './files';
import type { OutFile, Report } from './types';

export interface Progress {
  done: number;
  total: number;
  label?: string;
}

/** Shared "start work, show progress, show result or error" logic for every tool. */
export function useRunner() {
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<OutFile[] | null>(null);

  const run = useCallback(async (job: (report: Report) => Promise<OutFile[]>) => {
    setBusy(true);
    setError(null);
    setResults(null);
    setProgress({ done: 0, total: 1 });
    await tick();
    try {
      const out = await job((done, total, label) => setProgress({ done, total, label }));
      setResults(out);
    } catch (e) {
      console.error(e);
      setError(errorMessage(e));
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }, []);

  const reset = useCallback(() => {
    setResults(null);
    setError(null);
  }, []);

  return { busy, progress, error, results, run, reset, setError };
}
