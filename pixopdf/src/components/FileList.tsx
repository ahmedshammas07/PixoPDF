import { useEffect, useState } from 'react';
import Icon from './Icon';
import { formatBytes } from '../lib/files';

interface Props {
  files: File[];
  onRemove: (index: number) => void;
  onMove?: (index: number, direction: -1 | 1) => void;
  thumbnails?: boolean;
}

function Thumb({ file }: { file: File }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  return url ? <img src={url} alt="" className="h-12 w-12 rounded-lg border border-slate-200 object-cover" /> : <div className="h-12 w-12 rounded-lg bg-slate-100" />;
}

export default function FileList({ files, onRemove, onMove, thumbnails = false }: Props) {
  return (
    <ul className="space-y-2">
      {files.map((file, i) => (
        <li key={`${file.name}-${file.size}-${file.lastModified}-${i}`} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2.5">
          {thumbnails ? (
            <Thumb file={file} />
          ) : (
            <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
              <Icon name="file" />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-navy">{file.name}</p>
            <p className="text-xs text-slate-500">{formatBytes(file.size)}</p>
          </div>
          {onMove && (
            <>
              <button type="button" className="icon-btn" aria-label={`Move ${file.name} up`} disabled={i === 0} onClick={() => onMove(i, -1)}>
                <Icon name="up" className="h-4 w-4" />
              </button>
              <button type="button" className="icon-btn" aria-label={`Move ${file.name} down`} disabled={i === files.length - 1} onClick={() => onMove(i, 1)}>
                <Icon name="down" className="h-4 w-4" />
              </button>
            </>
          )}
          <button type="button" className="icon-btn" aria-label={`Remove ${file.name}`} onClick={() => onRemove(i)}>
            <Icon name="trash" className="h-4 w-4" />
          </button>
        </li>
      ))}
    </ul>
  );
}
