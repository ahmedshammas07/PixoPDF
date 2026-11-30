import type { PDFDocument } from 'pdf-lib';
import { baseName, pad, tick } from '../lib/files.ts';
import { groupLabel, parseRangeGroups } from '../lib/ranges.ts';
import { newId, type OutFile, type Report } from '../lib/types.ts';

/** Opens a PDF with pdf-lib and makes sure its page tree is readable (damaged files often fail only later). */
export async function loadDoc(file: File): Promise<PDFDocument> {
  const { PDFDocument } = await import('pdf-lib');
  const bytes = new Uint8Array(await file.arrayBuffer());
  try {
    const doc = await PDFDocument.load(bytes, { updateMetadata: false });
    if (doc.getPageCount() < 1) throw new Error('no pages found');
    return doc;
  } catch (e) {
    const msg = (e as Error).message ?? '';
    if (/encrypted/i.test(msg)) throw e; // handled with a friendly message in errorMessage()
    throw new Error(`"${file.name}" could not be read. The file may be damaged. (${msg})`);
  }
}

const asPdf = (bytes: Uint8Array): Blob => new Blob([bytes as BlobPart], { type: 'application/pdf' });

export async function mergePdfs(files: File[], report: Report): Promise<OutFile[]> {
  const { PDFDocument } = await import('pdf-lib');
  const out = await PDFDocument.create();
  for (let i = 0; i < files.length; i++) {
    report(i, files.length, files[i].name);
    await tick();
    const src = await loadDoc(files[i]);
    const pages = await out.copyPages(src, src.getPageIndices());
    pages.forEach((p) => out.addPage(p));
  }
  report(files.length, files.length);
  return [{ id: newId(), name: 'merged.pdf', blob: asPdf(await out.save()) }];
}

export type SplitMode =
  | { kind: 'each' }
  | { kind: 'ranges'; text: string }
  | { kind: 'every'; size: number };

export async function splitPdf(file: File, total: number, mode: SplitMode, report: Report): Promise<OutFile[]> {
  const { PDFDocument } = await import('pdf-lib');
  const src = await loadDoc(file);
  const pageCount = src.getPageCount() || total;
  let groups: number[][];
  if (mode.kind === 'each') {
    groups = Array.from({ length: pageCount }, (_, i) => [i]);
  } else if (mode.kind === 'every') {
    const size = Math.max(1, Math.floor(mode.size));
    groups = [];
    for (let i = 0; i < pageCount; i += size) {
      groups.push(Array.from({ length: Math.min(size, pageCount - i) }, (_, k) => i + k));
    }
  } else {
    groups = parseRangeGroups(mode.text, pageCount);
  }
  if (groups.length === 1 && groups[0].length === pageCount) {
    throw new Error('That would create one file with every page, which is the same as your original. Choose fewer pages per part.');
  }
  const digits = String(groups.length).length;
  const base = baseName(file.name);
  const out: OutFile[] = [];
  for (let g = 0; g < groups.length; g++) {
    report(g, groups.length, `Part ${g + 1}`);
    await tick();
    const doc = await PDFDocument.create();
    const pages = await doc.copyPages(src, groups[g]);
    pages.forEach((p) => doc.addPage(p));
    const label = mode.kind === 'ranges' ? `pages-${groupLabel(groups[g])}` : mode.kind === 'each' ? `page-${pad(groups[g][0] + 1, String(pageCount).length)}` : `part-${pad(g + 1, digits)}`;
    out.push({ id: newId(), name: `${base}-${label}.pdf`, blob: asPdf(await doc.save()) });
  }
  report(groups.length, groups.length);
  return out;
}

/**
 * Builds one new PDF from selected pages.
 * `indexes` = 0-based pages in the order they should appear.
 * `rotations` = optional extra rotation (0, 90, 180, 270) for each ORIGINAL page index.
 */
export async function buildPdf(file: File, indexes: number[], rotations: number[] | undefined, report: Report): Promise<Blob> {
  const { PDFDocument, degrees } = await import('pdf-lib');
  const src = await loadDoc(file);
  report(0, 2, 'Copying pages');
  await tick();
  const out = await PDFDocument.create();
  const copied = await out.copyPages(src, indexes);
  copied.forEach((page, i) => {
    const added = out.addPage(page);
    const extra = rotations?.[indexes[i]] ?? 0;
    if (extra) added.setRotation(degrees((((added.getRotation().angle + extra) % 360) + 360) % 360));
  });
  report(1, 2, 'Saving');
  await tick();
  const blob = asPdf(await out.save());
  report(2, 2);
  return blob;
}
