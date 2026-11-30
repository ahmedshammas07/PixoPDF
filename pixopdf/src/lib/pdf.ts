import type { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist';

let pdfjsPromise: Promise<typeof import('pdfjs-dist')> | null = null;

/** Loads PDF.js (and its background worker) only when a tool needs it. */
export function loadPdfJs(): Promise<typeof import('pdfjs-dist')> {
  if (!pdfjsPromise) {
    pdfjsPromise = (async () => {
      const [pdfjs, worker] = await Promise.all([
        import('pdfjs-dist'),
        import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
      ]);
      pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
      return pdfjs;
    })();
  }
  return pdfjsPromise;
}

export async function openPdf(file: File | Uint8Array, password?: string): Promise<PDFDocumentProxy> {
  const pdfjs = await loadPdfJs();
  // PDF.js takes ownership of the bytes it is given, so we always hand it a copy.
  const data = file instanceof Uint8Array ? file.slice() : new Uint8Array(await file.arrayBuffer());
  return pdfjs.getDocument({ data, password }).promise;
}

const MAX_PIXELS = 16_000_000; // Safe for iPhones and iPads, which have the strictest canvas limit.
const MAX_SIDE = 16_384;

/** Draws one page on a new canvas with a white background. The scale is lowered if the page would be too big. */
export async function renderPage(page: PDFPageProxy, scale: number): Promise<HTMLCanvasElement> {
  const base = page.getViewport({ scale: 1 });
  const limit = Math.min(
    Math.sqrt(MAX_PIXELS / (base.width * base.height)),
    MAX_SIDE / Math.max(base.width, base.height),
  );
  const viewport = page.getViewport({ scale: Math.min(scale, limit) });
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));
  if (!canvas.getContext('2d')) {
    throw new Error('Your browser could not create a drawing surface. Try another browser.');
  }
  await page.render({ canvas, viewport, background: '#ffffff' }).promise;
  return canvas;
}

export function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Could not create the image. The page may be too large for your browser.'))),
      type,
      quality,
    );
  });
}

/** Frees the memory used by a canvas. */
export function freeCanvas(canvas: HTMLCanvasElement): void {
  canvas.width = 0;
  canvas.height = 0;
}

/** Releases the memory and background worker used by an open PDF. */
export function closePdf(doc: PDFDocumentProxy | undefined): void {
  void doc?.loadingTask.destroy();
}
