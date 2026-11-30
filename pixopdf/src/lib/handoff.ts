// The home page upload box stores the files here and the chosen tool picks them up.
// The files stay in memory in your browser; nothing is uploaded anywhere.
let pending: File[] | null = null;
export const setPending = (files: File[]): void => {
  pending = files;
};
export const takePending = (): File[] | null => {
  const p = pending;
  pending = null;
  return p;
};
