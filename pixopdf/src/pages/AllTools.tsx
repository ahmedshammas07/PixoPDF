import { useMemo, useState } from 'react';
import Breadcrumbs from '../components/Breadcrumbs';
import Icon from '../components/Icon';
import Seo from '../components/Seo';
import ToolCard from '../components/ToolCard';
import { categories, tools, type CategoryId } from '../data/tools';
import meta from '../data/pagesMeta.json';

export default function AllTools() {
  const page = meta.find((m) => m.path === 'tools')!;
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<CategoryId | 'all'>('all');
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return tools.filter((t) => (cat === 'all' || t.category === cat) && (!needle || `${t.name} ${t.short}`.toLowerCase().includes(needle)));
  }, [q, cat]);
  const chip = (active: boolean) => `rounded-full border px-4 py-1.5 text-sm font-semibold transition ${active ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-brand-200'}`;
  return (
    <div className="container-page py-8 sm:py-12">
      <Seo title={page.title} description={page.description} path="tools" />
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'All tools' }]} />
      <h1 className="text-3xl sm:text-4xl">All PDF and image tools</h1>
      <p className="mt-3 max-w-2xl text-lg text-slate-600">Every tool runs in your browser. Search, or pick a category.</p>
      <div className="relative mt-6 max-w-xl">
        <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input type="search" aria-label="Search tools" placeholder="Search tools, e.g. merge" className="input py-3 pl-10" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        <button type="button" className={chip(cat === 'all')} aria-pressed={cat === 'all'} onClick={() => setCat('all')}>All</button>
        {categories.map((c) => <button key={c.id} type="button" className={chip(cat === c.id)} aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>{c.name}</button>)}
      </div>
      {list.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 p-10 text-center">
          <p className="font-semibold text-navy">No tools match “{q}”.</p>
          <p className="mt-1 text-sm text-slate-500">Try a shorter word like “pdf” or “image”.</p>
          <button type="button" className="btn-secondary mt-4" onClick={() => { setQ(''); setCat('all'); }}>Clear filters</button>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map((t) => <ToolCard key={t.slug} tool={t} />)}</div>
      )}
    </div>
  );
}
