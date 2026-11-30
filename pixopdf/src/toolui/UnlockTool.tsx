import { useState } from 'react';
import Dropzone from '../components/Dropzone';
import Notice from '../components/Notice';
import PdfSummary from '../components/PdfSummary';
import ProgressBar from '../components/ProgressBar';
import Results from '../components/Results';
import { usePdfInfo } from '../lib/usePdfInfo';
import { useRunner } from '../lib/useRunner';
import { unlockPdf } from '../tools/unlockPdf';

export default function UnlockTool() {
  const [file, setFile] = useState<File | null>(null);
  const info = usePdfInfo(file, true);
  const [password, setPassword] = useState('');
  const [allowed, setAllowed] = useState(false);
  const [dpi, setDpi] = useState(200);
  const r = useRunner();
  const clear = () => { setFile(null); setPassword(''); setAllowed(false); r.reset(); };

  if (r.results) return <Results files={r.results} zipName="unlocked.zip" onReset={clear} resetLabel="Unlock another PDF" />;

  return (
    <div className="space-y-5">
      <Notice kind="warn">
        The unlocked copy is rebuilt from page images. It looks the same, but text is no longer selectable or searchable. Only unlock files you own or have permission to unlock.
      </Notice>
      {!file ? (
        <Dropzone kind="pdf" onFiles={(f) => setFile(f[0])} />
      ) : (
        <>
          <PdfSummary file={file} info={info} onClear={clear} />
          {!info.error && (
            <div className="space-y-4">
              <div>
                <label className="label" htmlFor="pw">PDF password</label>
                <input id="pw" type="password" autoComplete="off" className="input max-w-sm" value={password} onChange={(e) => setPassword(e.target.value)} />
                <p className="hint">The password is used only in your browser and is never stored or sent anywhere.</p>
              </div>
              <div>
                <label className="label" htmlFor="udpi">Quality of the copy</label>
                <select id="udpi" className="input max-w-sm" value={dpi} onChange={(e) => setDpi(Number(e.target.value))}>
                  <option value={150}>150 DPI – smaller file</option>
                  <option value={200}>200 DPI – balanced</option>
                  <option value={300}>300 DPI – sharpest, large file</option>
                </select>
              </div>
              <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" className="mt-0.5 accent-brand-600" checked={allowed} onChange={(e) => setAllowed(e.target.checked)} />
                <span>I own this document or have permission to remove its password.</span>
              </label>
            </div>
          )}
        </>
      )}
      {r.error && <Notice kind="error">{r.error}</Notice>}
      <ProgressBar progress={r.progress} />
      {file && !info.error && (
        <button type="button" className="btn-primary" disabled={r.busy || info.loading || !allowed || !password} onClick={() => r.run((report) => unlockPdf(file, password, dpi, report))}>
          Unlock PDF
        </button>
      )}
    </div>
  );
}
