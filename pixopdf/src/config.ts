// Things you may want to change live here.
export const SITE = {
  name: 'PixoPDF',
  tagline: 'PDF Made Simple.',
  // CHANGE THIS to your real email address before you launch.
  contactEmail: 'iahmedshammas@gmail.com',
};

export const BASE: string = import.meta.env.BASE_URL; // "/" or "/your-repo/"

export function siteUrl(): string {
  const fromEnv = import.meta.env.VITE_SITE_URL?.replace(/\/+$/, '');
  if (fromEnv) return fromEnv;
  return (window.location.origin + BASE).replace(/\/+$/, '');
}

/** Full public URL for a page path such as "merge-pdf" ("" = home). */
export function absUrl(path: string): string {
  const p = path.replace(/^\/+|\/+$/g, '');
  return p ? `${siteUrl()}/${p}/` : `${siteUrl()}/`;
}
