/** Turns technical errors into sentences a beginner can act on. */
export function errorMessage(e: unknown): string {
  const err = e as { name?: string; message?: string } | undefined;
  const name = err?.name ?? '';
  const msg = err?.message ?? String(e);
  if (name === 'PasswordException') {
    return /incorrect/i.test(msg)
      ? 'That password is not correct. Please try again.'
      : 'This PDF is password-protected. Remove the password first with the Unlock PDF tool (only if you are allowed to).';
  }
  if (/encrypted/i.test(msg)) {
    return 'This PDF is encrypted or password-protected. Remove the password first with the Unlock PDF tool (only if you are allowed to).';
  }
  if (name === 'InvalidPDFException' || /invalid pdf|failed to parse|no pdf header|unable to parse/i.test(msg)) {
    return 'This PDF could not be read. The file may be damaged or is not a real PDF.';
  }
  if (name === 'MissingPDFException') return 'The PDF file could not be found or opened.';
  if (e instanceof RangeError || /out of memory|allocation|array buffer/i.test(msg)) {
    return 'Your browser ran out of memory. Try a smaller file, fewer files at once, or a lower resolution.';
  }
  return msg || 'Something went wrong. Please try again.';
}
