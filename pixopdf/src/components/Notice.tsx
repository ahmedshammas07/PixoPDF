import type { ReactNode } from 'react';
import Icon from './Icon';

type Kind = 'info' | 'success' | 'error' | 'warn';

const STYLE: Record<Kind, string> = {
  info: 'border-brand-200 bg-brand-50 text-navy',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  error: 'border-red-200 bg-red-50 text-red-900',
  warn: 'border-amber-200 bg-amber-50 text-amber-900',
};
const ICON: Record<Kind, string> = { info: 'info', success: 'check', error: 'alert', warn: 'alert' };

export default function Notice({ kind = 'info', children }: { kind?: Kind; children: ReactNode }) {
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className={`flex gap-3 rounded-xl border px-4 py-3 text-sm ${STYLE[kind]}`}>
      <Icon name={ICON[kind]} className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
