import Notice from './Notice';
import { formatBytes } from '../lib/files';
import type { PdfInfo } from '../lib/usePdfInfo';

export default function PdfSummary({ file, info, onClear }: { file: File; info: PdfInfo; onClear: () => void }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-3">
        {info.thumb ? (
          <img src={info.thumb} alt="First page preview" className="h-24 w-[4.5rem] rounded-lg border border-slate-200 object-cover object-top" />
        ) : (
          <div className="h-24 w-[4.5rem] animate-pulse rounded-lg bg-slate-100" />
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-navy">{file.name}</p>
          <p className="text-sm text-slate-500">
            {formatBytes(file.size)}
            {info.pages > 0 && ` · ${info.pages} page${info.pages === 1 ? '' : 's'}`}
            {info.loading && ' · reading…'}
          </p>
        </div>
        <button type="button" className="btn-secondary btn-sm" onClick={onClear}>
          Remove
        </button>
      </div>
      {info.error && <Notice kind="error">{info.error}</Notice>}
    </div>
  );
}
