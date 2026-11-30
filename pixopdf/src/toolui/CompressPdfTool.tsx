import { useState } from 'react';
import Dropzone from '../components/Dropzone';
import Notice from '../components/Notice';
import PdfSummary from '../components/PdfSummary';
import ProgressBar from '../components/ProgressBar';
import Results from '../components/Results';
import { usePdfInfo } from '../lib/usePdfInfo';
import { useRunner } from '../lib/useRunner';
import { compressPdf, LEVELS, type CompressLevel, type CompressMode } from '../tools/compressPdf';

export default function CompressPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const info = usePdfInfo(file);
  const [mode, setMode] = useState<CompressMode>('optimize');
  const [level, setLevel] = useState<CompressLevel>('medium');
  const r = useRunner();
  const clear = () => { setFile(null); r.reset(); };

  if (r.results) return <Results files={r.results} zipName="compressed.zip" onReset={clear} resetLabel="Compress another PDF" />;

  return (
    <div className="space-y-5">
      {!file ? (
        <Dropzone kind="pdf" onFiles={(f) => setFile(f[0])} />
      ) : (
        <>
          <PdfSummary file={file} info={info} onClear={clear} />
          {!info.error && (
            <fieldset className="space-y-3">
              <legend className="label">Choose a mode</legend>
              <label className={`block cursor-pointer rounded-xl border p-3 ${mode === 'optimize' ? 'border-brand-600 bg-brand-50' : 'border-slate-200'}`}>
                <span className="flex items-center gap-2 font-semibold text-navy">
                  <input type="radio" name="mode" className="accent-brand-600" checked={mode === 'optimize'} onChange={() => setMode('optimize')} /> Optimise (lossless)
                </span>
                <span className="mt-1 block pl-6 text-sm text-slate-600">Repacks the file without changing anything you can see. Text stays selectable. Often saves only a little.</span>
              </label>
              <label className={`block cursor-pointer rounded-xl border p-3 ${mode === 'shrink' ? 'border-brand-600 bg-brand-50' : 'border-slate-200'}`}>
                <span className="flex items-center gap-2 font-semibold text-navy">
                  <input type="radio" name="mode" className="accent-brand-600" checked={mode === 'shrink'} onChange={() => setMode('shrink')} /> Smaller file (lossy)
                </span>
                <span className="mt-1 block pl-6 text-sm text-slate-600">Redraws every page as a compressed JPEG image. Can save a lot, but some detail is lost for good and text can no longer be selected or searched.</span>
              </label>
              {mode === 'shrink' && (
                <div>
                  <label className="label" htmlFor="lvl">Compression level</label>
                  <select id="lvl" className="input" value={level} onChange={(e) => setLevel(e.target.value as CompressLevel)}>
                    {(Object.keys(LEVELS) as CompressLevel[]).map((k) => (
                      <option key={k} value={k}>{LEVELS[k].label} – {LEVELS[k].dpi} DPI, JPEG {Math.round(LEVELS[k].quality * 100)}%</option>
                    ))}
                  </select>
                  <p className="hint">Keep your original file. Lossy compression cannot be undone.</p>
                </div>
              )}
            </fieldset>
          )}
        </>
      )}
      {r.error && <Notice kind="error">{r.error}</Notice>}
      <ProgressBar progress={r.progress} />
      {file && !info.error && (
        <button type="button" className="btn-primary" disabled={r.busy || info.loading} onClick={() => r.run((report) => compressPdf(file, mode, level, report))}>
          Compress PDF
        </button>
      )}
    </div>
  );
}
