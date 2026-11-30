import { Suspense } from 'react';
import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import Icon from '../components/Icon';
import Seo from '../components/Seo';
import ToolCard from '../components/ToolCard';
import { absUrl } from '../config';
import { toolComponents } from '../data/registry';
import { getTool, type ToolMeta } from '../data/tools';

export default function ToolPage({ tool }: { tool: ToolMeta }) {
  const Tool = toolComponents[tool.slug];
  const related = tool.related.map(getTool).filter((t): t is ToolMeta => Boolean(t));
  const url = absUrl(tool.slug);
  const live = tool.status === 'live';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      ...(live
        ? [{ '@type': 'WebApplication', name: tool.name, url, description: tool.description, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any (web browser)', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }]
        : []),
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: absUrl('') },
        { '@type': 'ListItem', position: 2, name: 'All tools', item: absUrl('tools') },
        { '@type': 'ListItem', position: 3, name: tool.name, item: url },
      ] },
      { '@type': 'FAQPage', mainEntity: tool.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    ],
  };

  return (
    <div className="container-page py-8 sm:py-12">
      <Seo title={tool.title} description={tool.description} path={tool.slug} noindex={!live} jsonLd={jsonLd} />
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'All tools', to: '/tools' }, { label: tool.name }]} />
      <header className="mb-8 max-w-3xl">
        <h1 className="text-3xl sm:text-4xl">{tool.h1}</h1>
        <p className="mt-3 text-lg text-slate-600">{tool.intro}</p>
      </header>

      <section aria-label={`${tool.name} tool`} className="card p-5 sm:p-8">
        <Suspense fallback={<p className="py-10 text-center text-slate-500" role="status">Loading tool…</p>}>
          <Tool />
        </Suspense>
      </section>
      <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
        <Icon name="shield" className="h-4 w-4 text-brand-600" /> Your files are processed in your browser and are not uploaded.
      </p>

      <div className="mt-14 grid gap-12 lg:grid-cols-3">
        <div className="space-y-10 lg:col-span-2">
          {tool.steps.length > 0 && (
            <section>
              <h2 className="mb-4 text-2xl">How to use {tool.name}</h2>
              <ol className="space-y-3">
                {tool.steps.map((s, i) => (
                  <li key={s} className="flex gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">{i + 1}</span>
                    <span className="pt-0.5">{s}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}
          <section>
            <h2 className="mb-3 text-2xl">About this tool</h2>
            <div className="space-y-4 leading-7">{tool.about.map((p) => <p key={p}>{p}</p>)}</div>
          </section>
          <section>
            <h2 className="mb-3 text-2xl">Frequently asked questions</h2>
            <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200">
              {tool.faq.map((f) => (
                <details key={f.q} className="group p-4">
                  <summary className="cursor-pointer font-semibold text-navy">{f.q}</summary>
                  <p className="mt-2 leading-7">{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        </div>
        <aside aria-label="Related tools">
          <h2 className="mb-4 text-xl">Related tools</h2>
          <div className="space-y-3">{related.map((t) => <ToolCard key={t.slug} tool={t} />)}</div>
          <Link to="/tools" className="mt-4 inline-block text-sm font-semibold text-brand-700 underline">See all tools</Link>
        </aside>
      </div>
    </div>
  );
}
