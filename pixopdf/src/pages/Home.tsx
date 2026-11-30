import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';
import Notice from '../components/Notice';
import Seo from '../components/Seo';
import ToolCard from '../components/ToolCard';
import { absUrl, SITE } from '../config';
import { siteFaq } from '../data/faq';
import meta from '../data/pagesMeta.json';
import { categories, getTool, popularTools, tools } from '../data/tools';
import { setPending } from '../lib/handoff';

const isPdf = (f: File) => /\.pdf$/i.test(f.name);
const isImage = (f: File) => /\.(jpe?g|png|webp)$/i.test(f.name);

/** Big upload box on the home page: it suggests tools for the files you drop. */
function HomeUpload() {
  const navigate = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);

  const take = (list: File[]) => {
    if (!list.length) return;
    if (list.every(isPdf) || list.every(isImage)) { setFiles(list); setError(null); }
    else { setFiles([]); setError('Please choose only PDF files, or only JPG, PNG or WebP images, in one go.'); }
  };
  const choices = files.length && files.every(isPdf)
    ? ['merge-pdf', 'compress-pdf', 'split-pdf', 'pdf-to-jpg', 'extract-pdf-pages', 'rotate-pdf']
    : ['jpg-to-pdf', 'image-compressor', 'image-resizer'];
  const go = (slug: string) => { setPending(files); navigate(`/${slug}`); };

  return (
    <div className="mx-auto mt-8 max-w-3xl">
      <div
        role="button" tabIndex={0} aria-label="Choose files to work on"
        onClick={() => input.current?.click()}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.current?.click(); } }}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); take(Array.from(e.dataTransfer.files)); }}
        className={`cursor-pointer rounded-2xl border-2 border-dashed bg-white p-8 text-center shadow-soft transition ${drag ? 'border-brand-600 bg-brand-50' : 'border-brand-200 hover:border-brand-500'}`}
      >
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-lift"><Icon name="upload" className="h-6 w-6" /></span>
        <p className="mt-3 text-lg font-semibold text-navy">Drop a PDF or images here</p>
        <p className="text-sm text-slate-500">or <span className="font-semibold text-brand-700 underline">browse your device</span>. We will suggest the right tool. Nothing is uploaded.</p>
        <input ref={input} type="file" hidden multiple accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/*" onChange={(e) => { const l = Array.from(e.target.files ?? []); e.target.value = ''; take(l); }} />
      </div>
      {error && <div className="mt-3 text-left"><Notice kind="error">{error}</Notice></div>}
      {files.length > 0 && (
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-soft">
          <p className="mb-3 text-sm font-semibold text-navy">{files.length} file{files.length === 1 ? '' : 's'} ready. What would you like to do?</p>
          <div className="flex flex-wrap gap-2">
            {choices.map((slug) => <button key={slug} type="button" className="btn-secondary btn-sm" onClick={() => go(slug)}>{getTool(slug)?.name}</button>)}
          </div>
        </div>
      )}
    </div>
  );
}

function SearchBox() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const matches = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return needle ? tools.filter((t) => `${t.name} ${t.short} ${t.slug}`.toLowerCase().includes(needle)).slice(0, 6) : [];
  }, [q]);
  return (
    <div className="relative mx-auto mt-8 max-w-2xl">
      <form role="search" onSubmit={(e) => { e.preventDefault(); if (matches[0]) navigate(`/${matches[0].slug}`); else if (q.trim()) navigate('/tools'); }}>
        <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input type="search" aria-label="Search for a tool" placeholder="Search for a tool, like “merge” or “compress”" className="w-full rounded-2xl border border-slate-200 bg-white py-4 pl-12 pr-4 text-base shadow-soft placeholder:text-slate-400" value={q} onChange={(e) => setQ(e.target.value)} />
      </form>
      {q.trim() && (
        <ul className="absolute z-20 mt-2 w-full overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-lift">
          {matches.length === 0 && <li className="px-4 py-3 text-sm text-slate-500">No tool found. Try “pdf” or “image”.</li>}
          {matches.map((t) => (
            <li key={t.slug}>
              <Link to={`/${t.slug}`} className="flex items-center gap-3 px-4 py-3 hover:bg-brand-50">
                <Icon name={t.icon} className="h-5 w-5 text-brand-600" />
                <span className="font-semibold text-navy">{t.name}</span>
                <span className="truncate text-sm text-slate-500">{t.short}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Home() {
  const page = meta.find((m) => m.path === '')!;
  const popular = popularTools();
  const jsonLd = { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: absUrl(''), description: page.description };
  return (
    <>
      <Seo title={page.title} description={page.description} path="" jsonLd={jsonLd} />

      <section className="bg-gradient-to-b from-brand-50 via-white to-white">
        <div className="container-page py-14 text-center sm:py-20">
          <p className="mx-auto inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-4 py-1.5 text-sm font-semibold text-brand-700">
            <Icon name="shield" className="h-4 w-4" /> Files stay on your device
          </p>
          <h1 className="mx-auto mt-5 max-w-3xl text-4xl sm:text-5xl sm:leading-tight">Every PDF Tool You Need, All in One Place.</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
            Merge, split, compress and convert PDFs, resize images and make QR codes. Everything works right in your browser, with no sign-up and no uploads.
          </p>
          <SearchBox />
          <div className="mx-auto mt-5 flex max-w-3xl flex-wrap items-center justify-center gap-2" aria-label="Popular tools">
            <span className="text-sm text-slate-500">Popular:</span>
            {popular.map((t) => <Link key={t.slug} to={`/${t.slug}`} className="rounded-full border border-slate-200 bg-white px-3 py-1 text-sm font-semibold text-navy transition hover:border-brand-500 hover:text-brand-700">{t.name}</Link>)}
          </div>
          <HomeUpload />
        </div>
      </section>

      <section className="container-page py-14" aria-labelledby="popular-h">
        <h2 id="popular-h" className="text-2xl sm:text-3xl">Popular tools</h2>
        <p className="mt-2 text-slate-600">The tools people use most.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{popular.map((t) => <ToolCard key={t.slug} tool={t} />)}</div>
      </section>

      <section className="container-page py-6" aria-labelledby="all-h">
        <h2 id="all-h" className="text-2xl sm:text-3xl">All tools</h2>
        <div className="mt-6 space-y-10">
          {categories.map((c) => (
            <div key={c.id}>
              <h3 className="text-lg">{c.name}</h3>
              <p className="mb-3 text-sm text-slate-500">{c.blurb}</p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{tools.filter((t) => t.category === c.id).map((t) => <ToolCard key={t.slug} tool={t} />)}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page py-16" aria-labelledby="how-h">
        <h2 id="how-h" className="text-center text-2xl sm:text-3xl">How it works</h2>
        <ol className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            ['Choose a tool', 'Pick what you want to do, or search for it. Each tool has its own page.'],
            ['Add your file', 'Drag it in or browse your device. The work happens in your browser.'],
            ['Download the result', 'Check the preview or sizes, then download your new file.'],
          ].map(([title, text], i) => (
            <li key={title} className="card p-6">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 font-bold text-white">{i + 1}</span>
              <h3 className="mt-4 text-lg">{title}</h3>
              <p className="mt-2 text-slate-600">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-navy py-16 text-slate-200" aria-labelledby="privacy-h">
        <div className="container-page">
          <h2 id="privacy-h" className="text-2xl text-white sm:text-3xl">Private by design</h2>
          <p className="mt-3 max-w-3xl text-slate-300">
            PixoPDF does the work on your own device. When you add a file, your browser reads it and creates the result locally. The file is not sent to a PixoPDF server, because there is no such server.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              ['shield', 'Processed in your browser', 'Documents are never uploaded to be converted, merged or compressed.'],
              ['eye', 'No accounts, no tracking scripts', 'We do not ask who you are and we do not add analytics or advertising scripts.'],
              ['info', 'Honest about limits', 'Lossy steps are labelled, and tools that cannot work yet say Coming soon.'],
            ].map(([icon, title, text]) => (
              <div key={title} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <Icon name={icon} className="h-6 w-6 text-brand-200" />
                <h3 className="mt-3 text-lg text-white">{title}</h3>
                <p className="mt-1 text-sm text-slate-300">{text}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm text-slate-400">Like any website, the host that serves these pages may keep ordinary visit logs. See the <Link to="/privacy" className="underline hover:text-white">Privacy Policy</Link> for details.</p>
        </div>
      </section>

      <section className="container-page py-16" aria-labelledby="faq-h">
        <h2 id="faq-h" className="text-2xl sm:text-3xl">Frequently asked questions</h2>
        <div className="mt-6 max-w-3xl divide-y divide-slate-200 rounded-2xl border border-slate-200">
          {siteFaq.slice(0, 5).map((f) => (
            <details key={f.q} className="p-4">
              <summary className="cursor-pointer font-semibold text-navy">{f.q}</summary>
              <p className="mt-2 leading-7">{f.a}</p>
            </details>
          ))}
        </div>
        <Link to="/faq" className="mt-4 inline-block font-semibold text-brand-700 underline">Read all questions</Link>
      </section>
    </>
  );
}
