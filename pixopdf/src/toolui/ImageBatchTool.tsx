import { useState } from 'react';
import Dropzone from '../components/Dropzone';
import FileList from '../components/FileList';
import Notice from '../components/Notice';
import ProgressBar from '../components/ProgressBar';
import Results from '../components/Results';
import { useRunner } from '../lib/useRunner';
import { processImages, type ImageJob, type OutFormat } from '../tools/imageTools';

type ResizeMode = 'percent' | 'fit' | 'exact';

function ImageBatch({ mode }: { mode: 'compress' | 'resize' }) {
  const [files, setFiles] = useState<File[]>([]);
  const [format, setFormat] = useState<OutFormat>(mode === 'compress' ? 'jpeg' : 'same');
  const [quality, setQuality] = useState(0.8);
  const [maxSide, setMaxSide] = useState(0); // compress: 0 = keep size
  const [rm, setRm] = useState<ResizeMode>('percent');
  const [percent, setPercent] = useState(50);
  const [w, setW] = useState(1280);
  const [h, setH] = useState(720);
  const r = useRunner();
  const clear = () => { setFiles([]); r.reset(); };

  if (r.results) return <Results files={r.results} zipName={mode === 'compress' ? 'compressed-images.zip' : 'resized-images.zip'} onReset={clear} resetLabel={mode === 'compress' ? 'Compress more images' : 'Resize more images'} />;

  const run = () =>
    r.run((report) => {
      let size: ImageJob['size'];
      if (mode === 'compress') {
        size = (ow, oh) => {
          const longest = Math.max(ow, oh);
          const s = maxSide > 0 && longest > maxSide ? maxSide / longest : 1;
          return { width: ow * s, height: oh * s };
        };
      } else if (rm === 'percent') {
        if (!(percent > 0)) throw new Error('Enter a percentage above 0.');
        size = (ow, oh) => ({ width: (ow * percent) / 100, height: (oh * percent) / 100 });
      } else if (rm === 'fit') {
        if (!(w > 0) || !(h > 0)) throw new Error('Enter a width and height above 0.');
        size = (ow, oh) => {
          const s = Math.min(1, w / ow, h / oh); // never enlarges
          return { width: ow * s, height: oh * s };
        };
      } else {
        if (!(w > 0) || !(h > 0)) throw new Error('Enter a width and height above 0.');
        size = () => ({ width: w, height: h });
      }
      return processImages(files, { format, quality, size }, mode === 'compress', report);
    });

  const lossy = format === 'jpeg' || format === 'webp' || format === 'same';

  return (
    <div className="space-y-5">
      <Dropzone kind="image" multiple compact={files.length > 0} onFiles={(f) => setFiles((old) => [...old, ...f])} />
      {files.length > 0 && (
        <>
          <FileList files={files} thumbnails onRemove={(i) => setFiles((l) => l.filter((_, k) => k !== i))} />
          <div className="grid gap-4 sm:grid-cols-2">
            {mode === 'resize' && (
              <div className="sm:col-span-2">
                <label className="label" htmlFor="rm">Resize method</label>
                <select id="rm" className="input" value={rm} onChange={(e) => setRm(e.target.value as ResizeMode)}>
                  <option value="percent">By percentage</option>
                  <option value="fit">Fit inside a box (keeps shape, never enlarges)</option>
                  <option value="exact">Exact size (may stretch the picture)</option>
                </select>
              </div>
            )}
            {mode === 'resize' && rm === 'percent' && (
              <div>
                <label className="label" htmlFor="pc">Scale: {percent}%</label>
                <input id="pc" type="range" min={5} max={300} value={percent} onChange={(e) => setPercent(Number(e.target.value))} className="w-full accent-brand-600" />
                <p className="hint">Above 100% enlarges the picture, which makes it look softer.</p>
              </div>
            )}
            {mode === 'resize' && rm !== 'percent' && (
              <>
                <div>
                  <label className="label" htmlFor="w">{rm === 'fit' ? 'Max width (px)' : 'Width (px)'}</label>
                  <input id="w" type="number" min={1} className="input" value={w} onChange={(e) => setW(Number(e.target.value))} />
                </div>
                <div>
                  <label className="label" htmlFor="h">{rm === 'fit' ? 'Max height (px)' : 'Height (px)'}</label>
                  <input id="h" type="number" min={1} className="input" value={h} onChange={(e) => setH(Number(e.target.value))} />
                </div>
              </>
            )}
            {mode === 'compress' && (
              <div>
                <label className="label" htmlFor="ms">Longest side</label>
                <select id="ms" className="input" value={maxSide} onChange={(e) => setMaxSide(Number(e.target.value))}>
                  <option value={0}>Keep original size</option>
                  <option value={3840}>Up to 3840 px</option>
                  <option value={2560}>Up to 2560 px</option>
                  <option value={1920}>Up to 1920 px</option>
                  <option value={1280}>Up to 1280 px</option>
                </select>
              </div>
            )}
            <div>
              <label className="label" htmlFor="fmt">Output format</label>
              <select id="fmt" className="input" value={format} onChange={(e) => setFormat(e.target.value as OutFormat)}>
                {mode === 'resize' && <option value="same">Same as original</option>}
                <option value="jpeg">JPG</option>
                <option value="webp">WebP</option>
                <option value="png">PNG (lossless, may be large)</option>
              </select>
            </div>
            {lossy && (
              <div>
                <label className="label" htmlFor="iq">Quality: {Math.round(quality * 100)}%</label>
                <input id="iq" type="range" min={0.3} max={1} step={0.05} value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="w-full accent-brand-600" />
                <p className="hint">JPG and WebP are lossy. 70–85% is usually hard to tell from the original.</p>
              </div>
            )}
          </div>
        </>
      )}
      {r.error && <Notice kind="error">{r.error}</Notice>}
      <ProgressBar progress={r.progress} />
      {files.length > 0 && (
        <button type="button" className="btn-primary" disabled={r.busy} onClick={run}>
          {mode === 'compress' ? 'Compress' : 'Resize'} {files.length} image{files.length === 1 ? '' : 's'}
        </button>
      )}
    </div>
  );
}

export const ImageCompressTool = () => <ImageBatch mode="compress" />;
export const ImageResizeTool = () => <ImageBatch mode="resize" />;
