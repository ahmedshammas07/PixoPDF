import { useCallback, useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { takePending } from '../lib/handoff';
import { ACCEPT, LIMIT_MB, validateFiles, type Kind } from '../lib/validate';

interface Props {
  kind: Kind;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  compact?: boolean;
  disabled?: boolean;
}

export default function Dropzone({ kind, multiple = false, onFiles, compact = false, disabled = false }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [checking, setChecking] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const handle = useCallback(
    async (list: File[]) => {
      if (!list.length || disabled) return;
      setChecking(true);
      const { valid, errors: errs } = await validateFiles(list, kind);
      let use = valid;
      if (!multiple && valid.length > 1) {
        errs.push('This tool works on one file at a time, so only the first file was used.');
        use = valid.slice(0, 1);
      }
      setErrors(errs);
      setChecking(false);
      if (use.length) onFiles(use);
    },
    [kind, multiple, onFiles, disabled],
  );

  // Files dropped on the home page are handed over here.
  useEffect(() => {
    const pending = takePending();
    if (pending) void handle(pending);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const label = kind === 'pdf' ? (multiple ? 'PDF files' : 'a PDF file') : multiple ? 'images' : 'an image';
  const open = () => !disabled && input.current?.click();

  return (
    <div>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label={`Choose ${label}`}
        aria-disabled={disabled}
        onClick={open}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            open();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void handle(Array.from(e.dataTransfer.files));
        }}
        className={`cursor-pointer rounded-2xl border-2 border-dashed text-center transition ${
          dragging ? 'border-brand-600 bg-brand-50' : 'border-brand-200 bg-brand-50/40 hover:border-brand-500 hover:bg-brand-50'
        } ${compact ? 'p-4' : 'p-8 sm:p-12'} ${disabled ? 'opacity-50' : ''}`}
      >
        <div className={`flex items-center justify-center gap-3 ${compact ? 'flex-row' : 'flex-col'}`}>
          <span className={`flex items-center justify-center rounded-2xl bg-brand-600 text-white shadow-lift ${compact ? 'h-9 w-9' : 'h-14 w-14'}`}>
            <Icon name="upload" className={compact ? 'h-4 w-4' : 'h-6 w-6'} />
          </span>
          <div>
            <p className={`font-semibold text-navy ${compact ? 'text-sm' : 'text-lg'}`}>
              {checking ? 'Checking file…' : compact ? `Add more ${kind === 'pdf' ? 'PDFs' : 'images'}` : `Drop ${label} here`}
            </p>
            {!compact && (
              <p className="mt-1 text-sm text-slate-500">
                or <span className="font-semibold text-brand-700 underline">browse your device</span> · up to {LIMIT_MB[kind]} MB each
              </p>
            )}
          </div>
        </div>
        <input
          ref={input}
          type="file"
          hidden
          accept={ACCEPT[kind]}
          multiple={multiple}
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            e.target.value = '';
            void handle(files);
          }}
        />
      </div>
      {errors.length > 0 && (
        <ul role="alert" className="mt-3 space-y-1 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
          {errors.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
