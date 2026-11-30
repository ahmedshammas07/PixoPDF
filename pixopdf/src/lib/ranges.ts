/**
 * Page range helpers. Users type page numbers starting at 1 (for example "1-3, 5, 8-").
 * The functions return 0-based page indexes, which is what the PDF libraries use.
 */
export function parseRangeGroups(input: string, max: number): number[][] {
  const parts = input
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length === 0) throw new Error('Type at least one page or range, for example 1-3, 5.');
  return parts.map((part) => {
    let start: number;
    let end: number;
    const m = part.match(/^(\d+)?\s*-\s*(\d+)?$/);
    if (m && (m[1] || m[2])) {
      start = m[1] ? Number(m[1]) : 1;
      end = m[2] ? Number(m[2]) : max;
    } else if (/^\d+$/.test(part)) {
      start = end = Number(part);
    } else {
      throw new Error(`"${part}" is not a valid page or range. Use numbers like 3 or 2-5.`);
    }
    if (start < 1 || end < 1 || start > max || end > max) {
      throw new Error(`"${part}" is outside this document, which has ${max} page${max === 1 ? '' : 's'}.`);
    }
    if (start > end) throw new Error(`"${part}" goes backwards. Write the smaller number first.`);
    const out: number[] = [];
    for (let p = start; p <= end; p++) out.push(p - 1);
    return out;
  });
}

/** All pages from the input, in the order typed, without duplicates. */
export function parseRanges(input: string, max: number): number[] {
  const seen = new Set<number>();
  const out: number[] = [];
  for (const group of parseRangeGroups(input, max)) {
    for (const i of group) {
      if (!seen.has(i)) {
        seen.add(i);
        out.push(i);
      }
    }
  }
  return out;
}

/** Human label for a group of 0-based indexes, e.g. [0,1,2] -> "1-3". */
export function groupLabel(group: number[]): string {
  return group.length === 1 ? `${group[0] + 1}` : `${group[0] + 1}-${group[group.length - 1] + 1}`;
}
