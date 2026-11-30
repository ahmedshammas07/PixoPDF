import type { Progress } from '../lib/useRunner';

export default function ProgressBar({ progress }: { progress: Progress | null }) {
  if (!progress) return null;
  const pct = progress.total > 0 ? Math.min(100, Math.round((progress.done / progress.total) * 100)) : 0;
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4" role="status" aria-live="polite">
      <div className="mb-2 flex justify-between text-sm font-medium text-navy">
        <span>Working… {progress.label ?? ''}</span>
        <span>{pct}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-200">
        <div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${Math.max(4, pct)}%` }} />
      </div>
      <p className="hint">Keep this tab open. Your file stays on your device.</p>
    </div>
  );
}
