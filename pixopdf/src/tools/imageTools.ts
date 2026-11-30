import { baseName, tick } from '../lib/files';
import { canvasToBlob } from '../lib/pdf';
import { newId, type OutFile, type Report } from '../lib/types';

export type OutFormat = 'same' | 'jpeg' | 'png' | 'webp';

export interface ImageJob {
  format: OutFormat;
  /** 0.1 – 1. Used for JPEG and WebP. */
  quality: number;
  /** Function that decides the output size from the original size. */
  size: (w: number, h: number) => { width: number; height: number };
}

const EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

export async function processImage(file: File, job: ImageJob): Promise<{ blob: Blob; ext: string; width: number; height: number }> {
  const want = job.format === 'same' ? (file.type === 'image/png' || file.type === 'image/webp' ? file.type : 'image/jpeg') : `image/${job.format}`;
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file); // respects the photo's rotation (EXIF)
  } catch {
    throw new Error(`"${file.name}" could not be opened. The image may be damaged.`);
  }
  try {
    const { width, height } = job.size(bitmap.width, bitmap.height);
    const w = Math.max(1, Math.round(width));
    const h = Math.max(1, Math.round(height));
    if (w * h > 100_000_000) throw new Error(`The result for "${file.name}" would be too large (${w} × ${h}). Choose a smaller size.`);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Your browser could not create a drawing surface.');
    if (want === 'image/jpeg') {
      ctx.fillStyle = '#ffffff'; // JPEG has no transparency
      ctx.fillRect(0, 0, w, h);
    }
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, w, h);
    const blob = await canvasToBlob(canvas, want, want === 'image/png' ? undefined : job.quality);
    canvas.width = 0;
    // Some browsers cannot write WebP and quietly return PNG, so the real type decides the extension.
    return { blob, ext: EXT[blob.type] ?? 'png', width: w, height: h };
  } finally {
    bitmap.close();
  }
}

export async function processImages(files: File[], job: ImageJob, keepIfLarger: boolean, report: Report): Promise<OutFile[]> {
  const out: OutFile[] = [];
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    report(i, files.length, file.name);
    await tick();
    const r = await processImage(file, job);
    const name = `${baseName(file.name)}-${keepIfLarger ? 'compressed' : `${r.width}x${r.height}`}.${r.ext}`;
    if (keepIfLarger && r.blob.size >= file.size) {
      out.push({ id: newId(), name: file.name, blob: file, originalSize: file.size, note: 'Compressing would have made this image larger, so your original is returned unchanged.' });
    } else {
      out.push({ id: newId(), name, blob: r.blob, originalSize: file.size, note: `${r.width} × ${r.height} px` });
    }
  }
  report(files.length, files.length);
  return out;
}
