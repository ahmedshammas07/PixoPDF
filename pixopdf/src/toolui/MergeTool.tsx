import { useState } from 'react';
import Dropzone from '../components/Dropzone';
import FileList from '../components/FileList';
import Notice from '../components/Notice';
import ProgressBar from '../components/ProgressBar';
import Results from '../components/Results';
import { formatBytes } from '../lib/files';
import { useRunner } from '../lib/useRunner';
import { mergePdfs } from '../tools/pdfOrganize';

export default function MergeTool() {
  const [files, setFiles] = useState<File[]>([]);
  const r = useRunner();
  const move = (i: number, d: -1 | 1) =>
    setFiles((list) => {
      const next = list.slice();
      [next[i], next[i + d]] = [next[i + d], next[i]];
      return next;
    });

  if (r.results) return <Results files={r.results} zipName="merged.zip" onReset={() => { setFiles([]); r.reset(); }} resetLabel="Merge more PDFs" />;

  const total = files.reduce((n, f) => n + f.size, 0);
  return (
    <div className="space-y-5">
      <Dropzone kind="pdf" multiple compact={files.length > 0} onFiles={(f) => setFiles((old) => [...old, ...f])} />
      {files.length > 0 && (
        <>
          <FileList files={files} onMove={move} onRemove={(i) => setFiles((l) => l.filter((_, k) => k !== i))} />
          <p className="text-sm text-slate-500">
            {files.length} file{files.length === 1 ? '' : 's'} · {formatBytes(total)} in total. The files are merged from top to bottom.
          </p>
        </>
      )}
      {files.length === 1 && <Notice>Add at least one more PDF to merge.</Notice>}
      {r.error && <Notice kind="error">{r.error}</Notice>}
      <ProgressBar progress={r.progress} />
      {files.length > 1 && (
        <button type="button" className="btn-primary" disabled={r.busy} onClick={() => r.run((report) => mergePdfs(files, report))}>
          Merge {files.length} PDFs
        </button>
      )}
    </div>
  );
}
