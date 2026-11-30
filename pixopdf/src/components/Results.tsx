import { useEffect, useState } from 'react';
import Icon from './Icon';
import Notice from './Notice';
import { downloadBlob, formatBytes, zipFiles } from '../lib/files';
import type { OutFile } from '../lib/types';

const PREVIEW_LIMIT = 24;

function Saving({ file }: { file: OutFile }) {
  if (!file.originalSize) return <span>{formatBytes(file.blob.size)}</span>;
  const diff = Math.round((1 - file.blob.size / file.originalSize) * 100);
  return (
    <span>
      {formatBytes(file.originalSize)} → <strong className="text-navy">{formatBytes(file.blob.size)}</strong>
      {diff > 0 ? ` (${diff}% smaller)` : diff < 0 ? ` (${-diff}% larger)` : ' (same size)'}
    </span>
  );
}

export default function Results({ files, zipName, onReset, resetLabel = 'Start over' }: { files: OutFile[]; zipName: string; onReset: () => void; resetLabel?: string }) {
  const [urls, setUrls] = useState<(string | null)[]>([]);
  const [zipping, setZipping] = useState(false);

  useEffect(() => {
    const made = files.map((f, i) => (i < PREVIEW_LIMIT && f.blob.type.startsWith('image/') ? URL.createObjectURL(f.blob) : null));
    setUrls(made);
    return () => made.forEach((u) => u && URL.revokeObjectURL(u));
  }, [files]);

  const zip = async () => {
    setZipping(true);
    try {
      downloadBlob(await zipFiles(files), zipName);
    } finally {
      setZipping(false);
    }
  };

  return (
    <div className="space-y-4">
      <Notice kind="success">
        Done! {files.length === 1 ? 'Your file is ready.' : `${files.length} files are ready.`} It was created on your device and was not uploaded.
      </Notice>
      <ul className="space-y-2">
        {files.map((f, i) => (
          <li key={f.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2.5">
            {urls[i] ? <img src={urls[i]!} alt="" className="h-14 w-14 rounded-lg border border-slate-200 object-cover" /> : (
              <span className="flex h-14 w-14 items-center justify-center rounded-lg bg-brand-50 text-brand-700"><Icon name="file" /></span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-navy">{f.name}</p>
              <p className="text-xs text-slate-500"><Saving file={f} /></p>
              {f.note && <p className="mt-0.5 text-xs text-slate-600">{f.note}</p>}
            </div>
            <button type="button" className="btn-primary btn-sm" onClick={() => downloadBlob(f.blob, f.name)} aria-label={`Download ${f.name}`}>
              <Icon name="download" className="h-4 w-4" /> Download
            </button>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-3">
        {files.length > 1 && (
          <button type="button" className="btn-primary" onClick={zip} disabled={zipping}>
            <Icon name="download" className="h-4 w-4" /> {zipping ? 'Preparing ZIP…' : 'Download all (ZIP)'}
          </button>
        )}
        <button type="button" className="btn-secondary" onClick={onReset}>
          {resetLabel}
        </button>
      </div>
    </div>
  );
}
