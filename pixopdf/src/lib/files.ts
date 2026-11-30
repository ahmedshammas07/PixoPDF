export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  const units = ['KB', 'MB', 'GB'];
  let v = n / 1024;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v.toFixed(v >= 100 ? 0 : 1)} ${units[i]}`;
}

/** File name without its extension and without characters that are unsafe in file names. */
export function baseName(name: string): string {
  const i = name.lastIndexOf('.');
  const stem = i > 0 ? name.slice(0, i) : name;
  return stem.replace(/[\\/:*?"<>|]+/g, '_').trim() || 'file';
}

export function downloadBlob(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** Lets the browser repaint (for progress bars) between heavy steps. */
export const tick = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

export async function zipFiles(files: { name: string; blob: Blob }[]): Promise<Blob> {
  const JSZip = (await import('jszip')).default;
  const zip = new JSZip();
  const used = new Set<string>();
  for (const f of files) {
    let name = f.name;
    let k = 1;
    while (used.has(name)) name = f.name.replace(/(\.[^.]*)?$/, ` (${k++})$1`);
    used.add(name);
    zip.file(name, f.blob);
  }
  // Images and PDFs are already compressed, so we store them without extra compression (fast).
  return zip.generateAsync({ type: 'blob', compression: 'STORE' });
}

export const pad = (n: number, width: number): string => String(n).padStart(width, '0');
