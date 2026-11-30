import type { PDFDocumentProxy } from 'pdfjs-dist';
import { baseName, tick } from '../lib/files';
import { canvasToBlob, closePdf, freeCanvas, openPdf, renderPage } from '../lib/pdf';
import { newId, type OutFile, type Report } from '../lib/types';
import { loadDoc } from './pdfOrganize.ts';

export type CompressMode = 'optimize' | 'shrink';
export type CompressLevel = 'low' | 'medium' | 'high';

export const LEVELS: Record<CompressLevel, { dpi: number; quality: number; label: string }> = {
  low: { dpi: 150, quality: 0.8, label: 'Light (best quality)' },
  medium: { dpi: 110, quality: 0.65, label: 'Balanced' },
  high: { dpi: 72, quality: 0.5, label: 'Strong (smallest file)' },
};

/**
 * Rebuilds a PDF from page pictures. This is LOSSY and removes the text layer.
 * Used by the "Smaller file" mode and by Unlock PDF.
 */
export async function rasterizePdf(doc: PDFDocumentProxy, dpi: number, quality: number, report: Report): Promise<Blob> {
  const { PDFDocument } = await import('pdf-lib');
  const out = await PDFDocument.create();
  for (let i = 1; i <= doc.numPages; i++) {
    report(i - 1, doc.numPages, `Page ${i}`);
    await tick();
    const page = await doc.getPage(i);
    const size = page.getViewport({ scale: 1 }); // page size in PDF points
    const canvas = await renderPage(page, dpi / 72);
    const jpg = new Uint8Array(await (await canvasToBlob(canvas, 'image/jpeg', quality)).arrayBuffer());
    freeCanvas(canvas);
    page.cleanup();
    const image = await out.embedJpg(jpg);
    out.addPage([size.width, size.height]).drawImage(image, { x: 0, y: 0, width: size.width, height: size.height });
  }
  report(doc.numPages, doc.numPages);
  return new Blob([(await out.save()) as BlobPart], { type: 'application/pdf' });
}

export async function compressPdf(file: File, mode: CompressMode, level: CompressLevel, report: Report): Promise<OutFile[]> {
  const name = `${baseName(file.name)}-compressed.pdf`;
  let blob: Blob;
  if (mode === 'optimize') {
    report(0, 2, 'Optimising');
    await tick();
    const src = await loadDoc(file);
    blob = new Blob([(await src.save({ useObjectStreams: true })) as BlobPart], { type: 'application/pdf' });
    report(2, 2);
  } else {
    const doc = await openPdf(file);
    try {
      blob = await rasterizePdf(doc, LEVELS[level].dpi, LEVELS[level].quality, report);
    } finally {
      closePdf(doc);
    }
  }
  if (blob.size >= file.size) {
    return [
      {
        id: newId(),
        name: file.name,
        blob: file,
        originalSize: file.size,
        note:
          mode === 'optimize'
            ? 'This PDF is already well optimised, so no smaller version was possible without losing quality. Your original is returned unchanged.'
            : 'Rebuilding this PDF would have made it bigger, so your original is returned unchanged. Try a stronger level.',
      },
    ];
  }
  return [
    {
      id: newId(),
      name,
      blob,
      originalSize: file.size,
      note: mode === 'shrink' ? 'Pages were turned into images (lossy). Text is no longer selectable.' : 'Lossless: nothing was removed.',
    },
  ];
}
