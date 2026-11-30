import { useState } from 'react';
import Dropzone from '../components/Dropzone';
import Notice from '../components/Notice';
import PdfSummary from '../components/PdfSummary';
import ProgressBar from '../components/ProgressBar';
import Results from '../components/Results';
import { baseName } from '../lib/files';
import { usePdfInfo } from '../lib/usePdfInfo';
import { useRunner } from '../lib/useRunner';
import { splitPdf, type SplitMode } from '../tools/pdfOrganize';

export default function SplitTool() {
  const [file, setFile] = useState<File | null>(null);
  const info = usePdfInfo(file);
  const [kind, setKind] = useState<SplitMode['kind']>('each');
  const [text, setText] = useState('');
  const [size, setSize] = useState(2);
  const r = useRunner();
  const clear = () => { setFile(null); r.reset(); };

  const run = () =>
    r.run((report) => {
      const mode: SplitMode = kind === 'each' ? { kind } : kind === 'ranges' ? { kind, text } : { kind, size };
      return splitPdf(file!, info.pages, mode, report);
    });

  if (r.results) return <Results files={r.results} zipName={`${baseName(file?.name ?? 'split')}-split.zip`} onReset={clear} resetLabel="Split another PDF" />;

  return (
    <div className="space-y-5">
      {!file ? (
        <Dropzone kind="pdf" onFiles={(f) => setFile(f[0])} />
      ) : (
        <>
          <PdfSummary file={file} info={info} onClear={clear} />
          {!info.error && (
            <fieldset className="space-y-3">
              <legend className="label">How should it be split?</legend>
              {([
                ['each', 'Every page becomes its own PDF'],
                ['ranges', 'By ranges I type'],
                ['every', 'Equal parts with a fixed number of pages'],
              ] as const).map(([value, label]) => (
                <label key={value} className="flex items-center gap-2 text-sm">
                  <input type="radio" name="split" className="accent-brand-600" checked={kind === value} onChange={() => setKind(value)} /> {label}
                </label>
              ))}
              {kind === 'ranges' && (
                <div>
                  <input className="input" aria-label="Page ranges" placeholder="For example: 1-3, 4-6, 7" value={text} onChange={(e) => setText(e.target.value)} />
                  <p className="hint">Each comma-separated range becomes one PDF. This document has {info.pages} pages.</p>
                </div>
              )}
              {kind === 'every' && (
                <div className="max-w-xs">
                  <label className="label" htmlFor="size">Pages per part</label>
                  <input id="size" type="number" min={1} className="input" value={size} onChange={(e) => setSize(Number(e.target.value))} />
                </div>
              )}
            </fieldset>
          )}
        </>
      )}
      {r.error && <Notice kind="error">{r.error}</Notice>}
      <ProgressBar progress={r.progress} />
      {file && !info.error && (
        <button type="button" className="btn-primary" disabled={r.busy || info.loading} onClick={run}>
          Split PDF
        </button>
      )}
    </div>
  );
}
