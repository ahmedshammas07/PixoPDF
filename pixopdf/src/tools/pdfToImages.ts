import { baseName, pad, tick } from '../lib/files';
import { canvasToBlob, closePdf, freeCanvas, openPdf, renderPage } from '../lib/pdf';
import { newId, type OutFile, type Report } from '../lib/types';

export interface PdfToImagesOptions {
  format: 'jpg' | 'png';
  dpi: number;
  /** 0.1 – 1, only used for JPG. */
  quality: number;
  /** 0-based page indexes. Empty or undefined means all pages. */
  pages?: number[];
}

export async function pdfToImages(file: File, o: PdfToImagesOptions, report: Report): Promise<OutFile[]> {
  const doc = await openPdf(file);
  try {
    const indexes = o.pages && o.pages.length ? o.pages : Array.from({ length: doc.numPages }, (_, i) => i);
    const digits = String(doc.numPages).length;
    const mime = o.format === 'jpg' ? 'image/jpeg' : 'image/png';
    const out: OutFile[] = [];
    for (let k = 0; k < indexes.length; k++) {
      const pageNumber = indexes[k] + 1;
      report(k, indexes.length, `Page ${pageNumber}`);
      await tick();
      const page = await doc.getPage(pageNumber);
      const canvas = await renderPage(page, o.dpi / 72);
      const blob = await canvasToBlob(canvas, mime, o.format === 'jpg' ? o.quality : undefined);
      freeCanvas(canvas);
      page.cleanup();
      out.push({ id: newId(), name: `${baseName(file.name)}-page-${pad(pageNumber, digits)}.${o.format}`, blob });
    }
    report(indexes.length, indexes.length);
    return out;
  } finally {
    closePdf(doc);
  }
}
