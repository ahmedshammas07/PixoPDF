import { baseName, tick } from '../lib/files';
import { canvasToBlob } from '../lib/pdf';
import { newId, type OutFile, type Report } from '../lib/types';

export interface ImagesToPdfOptions {
  pageSize: 'fit' | 'a4' | 'letter';
  orientation: 'auto' | 'portrait' | 'landscape';
  /** Margin in points (72 points = 1 inch). */
  margin: number;
}

const SIZES = { a4: [595.28, 841.89], letter: [612, 792] } as const;

/** Re-draws an image on a canvas and returns PNG bytes. Used for formats pdf-lib cannot embed directly (like WebP). */
async function toPngBytes(file: File): Promise<Uint8Array> {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0);
    const blob = await canvasToBlob(canvas, 'image/png');
    canvas.width = 0;
    return new Uint8Array(await blob.arrayBuffer());
  } finally {
    bitmap.close();
  }
}

export async function imagesToPdf(files: File[], o: ImagesToPdfOptions, report: Report): Promise<OutFile[]> {
  const { PDFDocument } = await import('pdf-lib');
  const pdf = await PDFDocument.create();
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    report(i, files.length, file.name);
    await tick();
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const isJpeg = /\.jpe?g$/i.test(file.name) || file.type === 'image/jpeg';
      const isPng = /\.png$/i.test(file.name) || file.type === 'image/png';
      let image;
      try {
        image = isJpeg ? await pdf.embedJpg(bytes) : isPng ? await pdf.embedPng(bytes) : await pdf.embedPng(await toPngBytes(file));
      } catch {
        image = await pdf.embedPng(await toPngBytes(file)); // fallback: re-draw through the browser
      }
      let [pw, ph]: number[] = [image.width * 0.75, image.height * 0.75];
      if (o.pageSize !== 'fit') {
        const [w, h] = SIZES[o.pageSize];
        const landscape = o.orientation === 'auto' ? image.width > image.height : o.orientation === 'landscape';
        [pw, ph] = landscape ? [h, w] : [w, h];
      }
      const margin = o.pageSize === 'fit' ? 0 : o.margin;
      const page = pdf.addPage([pw, ph]);
      const maxW = Math.max(1, pw - margin * 2);
      const maxH = Math.max(1, ph - margin * 2);
      const scale = Math.min(maxW / image.width, maxH / image.height);
      const w = image.width * scale;
      const h = image.height * scale;
      page.drawImage(image, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
    } catch (e) {
      throw new Error(`Could not add "${file.name}". The image may be damaged. (${(e as Error).message})`);
    }
  }
  report(files.length, files.length);
  const bytes = await pdf.save();
  const name = files.length === 1 ? `${baseName(files[0].name)}.pdf` : 'images.pdf';
  return [{ id: newId(), name, blob: new Blob([bytes as BlobPart], { type: 'application/pdf' }) }];
}
