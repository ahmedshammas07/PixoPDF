import { baseName } from '../lib/files';
import { closePdf, openPdf } from '../lib/pdf';
import { newId, type OutFile, type Report } from '../lib/types';
import { rasterizePdf } from './compressPdf';

/** Opens a PDF with the password the user typed and saves a password-free copy built from page images. */
export async function unlockPdf(file: File, password: string, dpi: number, report: Report): Promise<OutFile[]> {
  const doc = await openPdf(file, password);
  try {
    const blob = await rasterizePdf(doc, dpi, 0.9, report);
    return [
      {
        id: newId(),
        name: `${baseName(file.name)}-unlocked.pdf`,
        blob,
        note: 'This copy has no password. It is made of page images, so text is not selectable.',
      },
    ];
  } finally {
    closePdf(doc);
  }
}
