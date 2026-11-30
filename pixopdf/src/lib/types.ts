/** One file produced by a tool, ready to be downloaded. */
export interface OutFile {
  id: string;
  name: string;
  blob: Blob;
  /** Size of the file this result was made from (used to show savings). */
  originalSize?: number;
  /** Short plain-English note shown next to the file. */
  note?: string;
}

export type Report = (done: number, total: number, label?: string) => void;

let counter = 0;
export const newId = (): string => `f${Date.now().toString(36)}${(counter++).toString(36)}`;
