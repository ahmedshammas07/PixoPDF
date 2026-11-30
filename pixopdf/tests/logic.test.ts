import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument } from 'pdf-lib';
import { parseRangeGroups, parseRanges, groupLabel } from '../src/lib/ranges.ts';
import { formatBytes, baseName } from '../src/lib/files.ts';
import { validateFiles } from '../src/lib/validate.ts';
import { mergePdfs, splitPdf, buildPdf } from '../src/tools/pdfOrganize.ts';

const noop = () => {};

async function makePdf(pages: number): Promise<File> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pages; i++) doc.addPage([200 + i * 10, 300]);
  const bytes = await doc.save();
  return new File([bytes], `sample-${pages}.pdf`, { type: 'application/pdf' });
}
async function pageCount(blob: Blob): Promise<number> {
  return (await PDFDocument.load(new Uint8Array(await blob.arrayBuffer()))).getPageCount();
}

test('parseRanges handles single pages, ranges and open ends', () => {
  assert.deepEqual(parseRanges('1-3, 5', 10), [0, 1, 2, 4]);
  assert.deepEqual(parseRanges('8-', 10), [7, 8, 9]);
  assert.deepEqual(parseRanges('-2', 10), [0, 1]);
  assert.deepEqual(parseRanges('2,2,1', 10), [1, 0]); // duplicates removed
  assert.deepEqual(parseRangeGroups('1-2, 3', 5), [[0, 1], [2]]);
  assert.equal(groupLabel([0, 1, 2]), '1-3');
  assert.equal(groupLabel([4]), '5');
});

test('parseRanges rejects bad input with clear messages', () => {
  assert.throws(() => parseRanges('', 5), /at least one page/);
  assert.throws(() => parseRanges('abc', 5), /not a valid/);
  assert.throws(() => parseRanges('9', 5), /outside this document/);
  assert.throws(() => parseRanges('4-2', 5), /backwards/);
  assert.throws(() => parseRanges('0', 5), /outside/);
  assert.throws(() => parseRanges('-', 5), /not a valid/);
});

test('helpers', () => {
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(1536), '1.5 KB');
  assert.equal(baseName('my:file?.final.pdf'), 'my_file_.final');
});

test('validateFiles accepts real PDFs and rejects fakes, empties and wrong types', async () => {
  const good = await makePdf(1);
  const fake = new File(['hello world, not a pdf'], 'fake.pdf');
  const empty = new File([], 'empty.pdf');
  const wrong = new File(['%PDF-1.4'], 'notes.txt');
  const { valid, errors } = await validateFiles([good, fake, empty, wrong], 'pdf');
  assert.equal(valid.length, 1);
  assert.equal(errors.length, 3);
  assert.match(errors.join('\n'), /does not look like a real PDF/);
  assert.match(errors.join('\n'), /is empty/);
  assert.match(errors.join('\n'), /not supported/);
  const png = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 0])], 'a.png');
  const renamed = new File([new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])], 'a.jpg');
  const imgs = await validateFiles([png, renamed], 'image');
  assert.equal(imgs.valid.length, 1);
  assert.equal(imgs.errors.length, 1);
});

test('merge combines pages in order', async () => {
  const [out] = await mergePdfs([await makePdf(2), await makePdf(3)], noop);
  assert.equal(out.name, 'merged.pdf');
  assert.equal(await pageCount(out.blob), 5);
});

test('split: each page, ranges and every-N', async () => {
  const f = await makePdf(5);
  const each = await splitPdf(f, 5, { kind: 'each' }, noop);
  assert.equal(each.length, 5);
  assert.equal(each[0].name, 'sample-5-page-1.pdf');
  const ranges = await splitPdf(f, 5, { kind: 'ranges', text: '1-2, 3-5' }, noop);
  assert.equal(ranges.length, 2);
  assert.equal(await pageCount(ranges[1].blob), 3);
  assert.equal(ranges[1].name, 'sample-5-pages-3-5.pdf');
  const every = await splitPdf(f, 5, { kind: 'every', size: 2 }, noop);
  assert.deepEqual(await Promise.all(every.map((x) => pageCount(x.blob))), [2, 2, 1]);
  await assert.rejects(() => splitPdf(f, 5, { kind: 'ranges', text: '1-5' }, noop), /same as your original/);
  await assert.rejects(() => splitPdf(f, 5, { kind: 'ranges', text: '1-9' }, noop), /outside this document/);
});

test('buildPdf extracts, reorders and rotates', async () => {
  const f = await makePdf(4);
  const extracted = await buildPdf(f, [1, 3], undefined, noop);
  assert.equal(await pageCount(extracted), 2);
  // Page widths are 200,210,220,230 so we can see the order that came out.
  const reordered = await buildPdf(f, [3, 0, 1, 2], undefined, noop);
  const re = await PDFDocument.load(new Uint8Array(await reordered.arrayBuffer()));
  assert.deepEqual(re.getPages().map((p) => p.getWidth()), [230, 200, 210, 220]);
  const rotated = await buildPdf(f, [0, 1, 2, 3], [90, 0, 270, 180], noop);
  const ro = await PDFDocument.load(new Uint8Array(await rotated.arrayBuffer()));
  assert.deepEqual(ro.getPages().map((p) => p.getRotation().angle), [90, 0, 270, 180]);
  // Rotating twice from an already-rotated page adds up.
  const again = await buildPdf(new File([new Uint8Array(await rotated.arrayBuffer())], 'r.pdf'), [0], [90, 0, 0, 0], noop);
  const ag = await PDFDocument.load(new Uint8Array(await again.arrayBuffer()));
  assert.equal(ag.getPage(0).getRotation().angle, 180);
});

test('corrupted PDF gives a readable error', async () => {
  const bad = new File(['%PDF-1.4 this is garbage'], 'bad.pdf');
  await assert.rejects(() => mergePdfs([bad], noop), /could not be read/);
});
