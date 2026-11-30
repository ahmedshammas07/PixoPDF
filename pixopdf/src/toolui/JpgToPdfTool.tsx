import { useState } from 'react';
import Dropzone from '../components/Dropzone';
import FileList from '../components/FileList';
import Notice from '../components/Notice';
import ProgressBar from '../components/ProgressBar';
import Results from '../components/Results';
import { useRunner } from '../lib/useRunner';
import { imagesToPdf, type ImagesToPdfOptions } from '../tools/imagesToPdf';

export default function JpgToPdfTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [opts, setOpts] = useState<ImagesToPdfOptions>({ pageSize: 'a4', orientation: 'auto', margin: 24 });
  const r = useRunner();

  const move = (i: number, d: -1 | 1) =>
    setFiles((list) => {
      const next = list.slice();
      [next[i], next[i + d]] = [next[i + d], next[i]];
      return next;
    });

  if (r.results) return <Results files={r.results} zipName="pdf.zip" onReset={() => { setFiles([]); r.reset(); }} resetLabel="Convert more images" />;

  return (
    <div className="space-y-5">
      <Dropzone kind="image" multiple compact={files.length > 0} onFiles={(f) => setFiles((old) => [...old, ...f])} />
      {files.length > 0 && (
        <>
          <FileList files={files} thumbnails onMove={move} onRemove={(i) => setFiles((l) => l.filter((_, k) => k !== i))} />
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label" htmlFor="ps">Page size</label>
              <select id="ps" className="input" value={opts.pageSize} onChange={(e) => setOpts({ ...opts, pageSize: e.target.value as ImagesToPdfOptions['pageSize'] })}>
                <option value="a4">A4</option>
                <option value="letter">US Letter</option>
                <option value="fit">Same size as image</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="or">Orientation</label>
              <select id="or" className="input" disabled={opts.pageSize === 'fit'} value={opts.orientation} onChange={(e) => setOpts({ ...opts, orientation: e.target.value as ImagesToPdfOptions['orientation'] })}>
                <option value="auto">Automatic</option>
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="mg">Margin</label>
              <select id="mg" className="input" disabled={opts.pageSize === 'fit'} value={opts.margin} onChange={(e) => setOpts({ ...opts, margin: Number(e.target.value) })}>
                <option value={0}>None</option>
                <option value={24}>Small</option>
                <option value={48}>Medium</option>
                <option value={72}>Large</option>
              </select>
            </div>
          </div>
        </>
      )}
      {r.error && <Notice kind="error">{r.error}</Notice>}
      <ProgressBar progress={r.progress} />
      {files.length > 0 && (
        <button type="button" className="btn-primary" disabled={r.busy} onClick={() => r.run((report) => imagesToPdf(files, opts, report))}>
          Create PDF ({files.length} image{files.length === 1 ? '' : 's'})
        </button>
      )}
    </div>
  );
}
