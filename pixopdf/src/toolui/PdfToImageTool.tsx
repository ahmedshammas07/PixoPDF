import { useState } from 'react';
import Dropzone from '../components/Dropzone';
import Notice from '../components/Notice';
import PdfSummary from '../components/PdfSummary';
import ProgressBar from '../components/ProgressBar';
import Results from '../components/Results';
import { baseName } from '../lib/files';
import { parseRanges } from '../lib/ranges';
import { usePdfInfo } from '../lib/usePdfInfo';
import { useRunner } from '../lib/useRunner';
import { pdfToImages } from '../tools/pdfToImages';

function PdfToImage({ format }: { format: 'jpg' | 'png' }) {
  const [file, setFile] = useState<File | null>(null);
  const info = usePdfInfo(file);
  const [dpi, setDpi] = useState(150);
  const [quality, setQuality] = useState(0.9);
  const [pages, setPages] = useState('');
  const r = useRunner();

  const clear = () => {
    setFile(null);
    r.reset();
  };

  const convert = () =>
    r.run(async (report) => {
      const selected = pages.trim() ? parseRanges(pages, info.pages) : undefined;
      return pdfToImages(file!, { format, dpi, quality, pages: selected }, report);
    });

  if (r.results) return <Results files={r.results} zipName={`${baseName(file?.name ?? 'pages')}-${format}.zip`} onReset={clear} resetLabel="Convert another PDF" />;

  return (
    <div className="space-y-5">
      {!file ? (
        <Dropzone kind="pdf" onFiles={(f) => setFile(f[0])} />
      ) : (
        <>
          <PdfSummary file={file} info={info} onClear={clear} />
          {!info.error && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="dpi">Resolution</label>
                <select id="dpi" className="input" value={dpi} onChange={(e) => setDpi(Number(e.target.value))}>
                  <option value={72}>72 DPI – small, for screens</option>
                  <option value={150}>150 DPI – balanced</option>
                  <option value={200}>200 DPI – sharp</option>
                  <option value={300}>300 DPI – print quality, large files</option>
                </select>
              </div>
              {format === 'jpg' ? (
                <div>
                  <label className="label" htmlFor="q">JPG quality: {Math.round(quality * 100)}%</label>
                  <input id="q" type="range" min={0.5} max={1} step={0.05} value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="w-full accent-brand-600" />
                  <p className="hint">Higher quality keeps more detail but makes bigger files (JPG is lossy).</p>
                </div>
              ) : (
                <div className="self-end text-sm text-slate-600">PNG is lossless, so there is no quality setting.</div>
              )}
              <div className="sm:col-span-2">
                <label className="label" htmlFor="pages">Pages (optional)</label>
                <input id="pages" className="input" placeholder={`All ${info.pages || ''} pages. Or type e.g. 1-3, 7`} value={pages} onChange={(e) => setPages(e.target.value)} />
              </div>
            </div>
          )}
        </>
      )}
      {r.error && <Notice kind="error">{r.error}</Notice>}
      <ProgressBar progress={r.progress} />
      {file && !info.error && (
        <button type="button" className="btn-primary" disabled={r.busy || info.loading} onClick={convert}>
          Convert to {format.toUpperCase()}
        </button>
      )}
    </div>
  );
}

export const PdfToJpg = () => <PdfToImage format="jpg" />;
export const PdfToPng = () => <PdfToImage format="png" />;
