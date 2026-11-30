import { Link } from 'react-router-dom';
import Icon from './Icon';
import type { ToolMeta } from '../data/tools';

export default function ToolCard({ tool }: { tool: ToolMeta }) {
  const soon = tool.status === 'soon';
  return (
    <Link
      to={`/${tool.slug}`}
      className="group flex h-full gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift"
    >
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white ${soon ? 'bg-slate-400' : 'bg-gradient-to-br from-brand-600 to-navy'}`}>
        <Icon name={tool.icon} />
      </span>
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-navy group-hover:text-brand-700">{tool.name}</span>
          {soon && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">Coming soon</span>}
        </span>
        <span className="mt-1 block text-sm leading-5 text-slate-600">{tool.short}</span>
      </span>
    </Link>
  );
}
