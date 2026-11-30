import { useEffect, useState } from 'react';
import Dropzone from '../components/Dropzone';
import Icon from '../components/Icon';
import Notice from '../components/Notice';
import ProgressBar from '../components/ProgressBar';
import Results from '../components/Results';
import { baseName, formatBytes, tick } from '../lib/files';
import { errorMessage } from '../lib/errors';
import { closePdf, freeCanvas, openPdf, renderPage } from '../lib/pdf';
import { parseRanges } from '../lib/ranges';
import { newId } from '../lib/types';
import { useRunner } from '../lib/useRunner';
import { buildPdf } from '../tools/pdfOrganize';

type Mode = 'extract' | 'rotate' | 'reorder';
const THUMB_LIMIT = 200; // Beyond this many pages we show numbered tiles instead of pictures to save memory.

const COPY: Record<Mode, { action: string; suffix: string; again: string }> = {
  extract: { action: 'Extract pages', suffix: 'extracted', again: 'Extract from another PDF' },
  rotate: { action: 'Save rotated PDF', suffix: 'rotated', again: 'Rotate another PDF' },
  reorder: { action: 'Save PDF', suffix: 'reordered', again: 'Reorder another PDF' },
};

function PageEditor({ mode }: { mode: Mode }) {
  const [file, setFile] = useState<File | null>(null);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [thumbs, setThumbs] = useState<(string | undefined)[]>([]);
  const [order, setOrder] = useState<number[]>([]);
  const [rot, setRot] = useState<number[]>([]);
  const [sel, setSel] = useState<Set<number>>(new Set());
  const [rangeText, setRangeText] = useState('');
  const [rangeError, setRangeError] = useState<string | null>(null);
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const r = useRunner();

  useEffect(() => {
    setCount(0); setThumbs([]); setOrder([]); setRot([]); setSel(new Set()); setLoadError(null); setRangeText('');
    if (!file) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      let doc: Awaited<ReturnType<typeof openPdf>> | undefined;
      try {
        doc = await openPdf(file);
        const n = doc.numPages;
        if (cancelled) return;
        setCount(n);
        setOrder(Array.from({ length: n }, (_, i) => i));
        setRot(new Array(n).fill(0));
        setLoading(false);
        for (let i = 0; i < Math.min(n, THUMB_LIMIT) && !cancelled; i++) {
          const page = await doc.getPage(i + 1);
          const width = page.getViewport({ scale: 1 }).width;
          const canvas = await renderPage(page, 180 / width);
          const url = canvas.toDataURL('image/jpeg', 0.6);
          freeCanvas(canvas);
          page.cleanup();
          if (cancelled) break;
          setThumbs((t) => { const next = t.slice(); next[i] = url; return next; });
          await tick();
        }
      } catch (e) {
        if (!cancelled) { setLoadError(errorMessage(e)); setLoading(false); }
      } finally {
        closePdf(doc);
      }
    })();
    return () => { cancelled = true; };
  }, [file]);

  const clear = () => { setFile(null); r.reset(); };

  const toggle = (idx: number) =>
    setSel((s) => { const next = new Set(s); if (next.has(idx)) next.delete(idx); else next.add(idx); return next; });
  const applyRange = () => {
    try { setSel(new Set(parseRanges(rangeText, count))); setRangeError(null); }
    catch (e) { setRangeError((e as Error).message); }
  };
  const turn = (idx: number, by: number) => setRot((a) => { const n = a.slice(); n[idx] = (((n[idx] + by) % 360) + 360) % 360; return n; });
  const turnAll = (by: number) => setRot((a) => a.map((v) => (((v + by) % 360) + 360) % 360));
  const moveTo = (from: number, to: number) =>
    setOrder((o) => { if (to < 0 || to >= o.length) return o; const n = o.slice(); const [x] = n.splice(from, 1); n.splice(to, 0, x); return n; });
  const removeAt = (pos: number) => setOrder((o) => (o.length > 1 ? o.filter((_, i) => i !== pos) : o));

  const run = () =>
    r.run(async (report) => {
      let indexes: number[];
      if (mode === 'extract') {
        indexes = [...sel].sort((a, b) => a - b);
        if (!indexes.length) throw new Error('Select at least one page first.');
      } else {
        indexes = order;
      }
      const blob = await buildPdf(file!, indexes, mode === 'rotate' ? rot : undefined, report);
      return [{ id: newId(), name: `${baseName(file!.name)}-${COPY[mode].suffix}.pdf`, blob, note: `${indexes.length} page${indexes.length === 1 ? '' : 's'}` }];
    });

  if (r.results) return <Results files={r.results} zipName="pdf.zip" onReset={clear} resetLabel={COPY[mode].again} />;

  const visible = mode === 'extract' ? Array.from({ length: count }, (_, i) => i) : order;

  return (
    <div className="space-y-5">
      {!file ? (
        <Dropzone kind="pdf" onFiles={(f) => setFile(f[0])} />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3">
            <div className="min-w-0">
              <p className="truncate font-semibold text-navy">{file.name}</p>
              <p className="text-sm text-slate-500">{formatBytes(file.size)}{count > 0 && ` · ${count} pages`}{loading && ' · reading…'}</p>
            </div>
            <button type="button" className="btn-secondary btn-sm" onClick={clear}>Remove</button>
          </div>
          {loadError && <Notice kind="error">{loadError}</Notice>}

          {count > 0 && mode === 'extract' && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-end gap-2">
                <div className="min-w-[12rem] flex-1">
                  <label className="label" htmlFor="rng">Pages to keep</label>
                  <input id="rng" className="input" placeholder="e.g. 1-3, 7" value={rangeText} onChange={(e) => setRangeText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && applyRange()} />
                </div>
                <button type="button" className="btn-secondary" onClick={applyRange}>Select</button>
                <button type="button" className="btn-secondary" onClick={() => setSel(new Set(Array.from({ length: count }, (_, i) => i)))}>Select all</button>
                <button type="button" className="btn-secondary" onClick={() => setSel(new Set())}>Clear</button>
              </div>
              {rangeError && <Notice kind="error">{rangeError}</Notice>}
              <p className="text-sm text-slate-500">{sel.size} of {count} pages selected. Click a page to select or unselect it.</p>
            </div>
          )}
          {count > 0 && mode === 'rotate' && (
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-secondary" onClick={() => turnAll(-90)}><Icon name="rotate-left" className="h-4 w-4" /> Rotate all left</button>
              <button type="button" className="btn-secondary" onClick={() => turnAll(90)}><Icon name="rotate" className="h-4 w-4" /> Rotate all right</button>
              <button type="button" className="btn-secondary" onClick={() => setRot(new Array(count).fill(0))}>Reset</button>
            </div>
          )}
          {count > 0 && mode === 'reorder' && <p className="text-sm text-slate-500">Drag pages, or use the arrow buttons. {order.length} of {count} pages will be kept.</p>}
          {count > THUMB_LIMIT && <Notice>Only the first {THUMB_LIMIT} pages show a picture to save memory. All pages still work.</Notice>}

          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {visible.map((idx, pos) => {
              const selected = mode === 'extract' && sel.has(idx);
              const img = thumbs[idx];
              return (
                <li
                  key={idx}
                  draggable={mode === 'reorder'}
                  onDragStart={() => setDragFrom(pos)}
                  onDragOver={(e) => mode === 'reorder' && e.preventDefault()}
                  onDrop={() => { if (dragFrom !== null) moveTo(dragFrom, pos); setDragFrom(null); }}
                  className={`rounded-xl border p-2 text-center ${selected ? 'border-brand-600 bg-brand-50 ring-2 ring-brand-500' : 'border-slate-200 bg-white'}`}
                >
                  <button
                    type="button"
                    disabled={mode !== 'extract'}
                    onClick={() => toggle(idx)}
                    aria-pressed={mode === 'extract' ? selected : undefined}
                    aria-label={`Page ${idx + 1}${selected ? ', selected' : ''}`}
                    className="flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-lg bg-slate-100"
                  >
                    {img ? (
                      <img src={img} alt="" draggable={false} className="max-h-full max-w-full object-contain transition-transform" style={{ transform: `rotate(${rot[idx] ?? 0}deg)` }} />
                    ) : (
                      <span className="text-lg font-bold text-slate-400">{idx + 1}</span>
                    )}
                  </button>
                  <p className="mt-1 text-xs font-medium text-slate-600">Page {idx + 1}</p>
                  {mode === 'rotate' && (
                    <div className="mt-1 flex justify-center gap-1">
                      <button type="button" className="icon-btn" aria-label={`Rotate page ${idx + 1} left`} onClick={() => turn(idx, -90)}><Icon name="rotate-left" className="h-4 w-4" /></button>
                      <button type="button" className="icon-btn" aria-label={`Rotate page ${idx + 1} right`} onClick={() => turn(idx, 90)}><Icon name="rotate" className="h-4 w-4" /></button>
                    </div>
                  )}
                  {mode === 'reorder' && (
                    <div className="mt-1 flex justify-center gap-1">
                      <button type="button" className="icon-btn" aria-label={`Move page ${idx + 1} earlier`} disabled={pos === 0} onClick={() => moveTo(pos, pos - 1)}><Icon name="left" className="h-4 w-4" /></button>
                      <button type="button" className="icon-btn" aria-label={`Move page ${idx + 1} later`} disabled={pos === order.length - 1} onClick={() => moveTo(pos, pos + 1)}><Icon name="right" className="h-4 w-4" /></button>
                      <button type="button" className="icon-btn" aria-label={`Remove page ${idx + 1}`} disabled={order.length === 1} onClick={() => removeAt(pos)}><Icon name="close" className="h-4 w-4" /></button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
      {r.error && <Notice kind="error">{r.error}</Notice>}
      <ProgressBar progress={r.progress} />
      {file && count > 0 && (
        <button type="button" className="btn-primary" disabled={r.busy || loading} onClick={run}>{COPY[mode].action}</button>
      )}
    </div>
  );
}

export const ExtractTool = () => <PageEditor mode="extract" />;
export const RotateTool = () => <PageEditor mode="rotate" />;
export const ReorderTool = () => <PageEditor mode="reorder" />;
