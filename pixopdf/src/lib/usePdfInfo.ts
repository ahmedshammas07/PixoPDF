import { useEffect, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { errorMessage } from './errors';
import { closePdf, freeCanvas, openPdf, renderPage } from './pdf';

export interface PdfInfo {
  loading: boolean;
  pages: number;
  thumb: string | null;
  error: string | null;
}

const EMPTY: PdfInfo = { loading: false, pages: 0, thumb: null, error: null };

/** Reads page count and a first-page preview as soon as a PDF is chosen. Also catches damaged PDFs early. */
export function usePdfInfo(file: File | null, ignorePassword = false): PdfInfo {
  const [info, setInfo] = useState<PdfInfo>(EMPTY);

  useEffect(() => {
    if (!file) {
      setInfo(EMPTY);
      return;
    }
    let cancelled = false;
    setInfo({ ...EMPTY, loading: true });
    (async () => {
      let doc: PDFDocumentProxy | undefined;
      try {
        doc = await openPdf(file);
        const page = await doc.getPage(1);
        const width = page.getViewport({ scale: 1 }).width;
        const canvas = await renderPage(page, Math.min(1, 220 / width));
        const thumb = canvas.toDataURL('image/jpeg', 0.7);
        freeCanvas(canvas);
        if (!cancelled) setInfo({ loading: false, pages: doc.numPages, thumb, error: null });
      } catch (e) {
        const isPassword = (e as { name?: string })?.name === 'PasswordException';
        if (!cancelled) {
          setInfo({
            loading: false,
            pages: 0,
            thumb: null,
            error: ignorePassword && isPassword ? null : errorMessage(e),
          });
        }
      } finally {
        closePdf(doc);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [file, ignorePassword]);

  return info;
}
