export type Kind = 'pdf' | 'image';

export const ACCEPT: Record<Kind, string> = {
  pdf: '.pdf,application/pdf',
  image: '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp',
};

/** Size limits protect the browser from running out of memory. */
export const LIMIT_MB: Record<Kind, number> = { pdf: 150, image: 40 };

const IMAGE_EXT = ['jpg', 'jpeg', 'png', 'webp'];
const KIND_NAME: Record<Kind, string> = { pdf: 'PDF', image: 'JPG, PNG or WebP image' };

function extOf(name: string): string {
  const i = name.lastIndexOf('.');
  return i >= 0 ? name.slice(i + 1).toLowerCase() : '';
}

/** Checks the first bytes of the file, so a renamed file is not accepted by mistake. */
async function looksValid(file: File, kind: Kind): Promise<boolean> {
  const head = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
  if (kind === 'pdf') {
    return String.fromCharCode(...head).includes('%PDF-');
  }
  const jpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
  const png = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
  const webp =
    String.fromCharCode(...head.slice(0, 4)) === 'RIFF' && String.fromCharCode(...head.slice(8, 12)) === 'WEBP';
  return jpeg || png || webp;
}

export async function validateFiles(files: File[], kind: Kind): Promise<{ valid: File[]; errors: string[] }> {
  const valid: File[] = [];
  const errors: string[] = [];
  const limit = LIMIT_MB[kind] * 1024 * 1024;
  for (const file of files) {
    const ext = extOf(file.name);
    const typeOk = kind === 'pdf' ? ext === 'pdf' : IMAGE_EXT.includes(ext);
    if (!typeOk) {
      errors.push(`"${file.name}" is not supported. Please choose a ${KIND_NAME[kind]}.`);
    } else if (file.size === 0) {
      errors.push(`"${file.name}" is empty (0 bytes).`);
    } else if (file.size > limit) {
      errors.push(`"${file.name}" is too large. The limit is ${LIMIT_MB[kind]} MB so your browser does not run out of memory.`);
    } else if (!(await looksValid(file, kind))) {
      errors.push(`"${file.name}" does not look like a real ${KIND_NAME[kind]}. It may be damaged or renamed.`);
    } else {
      valid.push(file);
    }
  }
  return { valid, errors };
}
