import { useEffect } from 'react';
import { absUrl } from '../config';

interface Props {
  title: string;
  description: string;
  /** Page path without slashes, e.g. "merge-pdf". Empty string = home page. */
  path: string;
  noindex?: boolean;
  jsonLd?: Record<string, unknown>;
}

function setTag(selector: string, create: () => HTMLElement, attr: string, value: string): void {
  let el = document.head.querySelector<HTMLElement>(selector);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}
const meta = (key: 'name' | 'property', name: string, content: string) =>
  setTag(`meta[${key}="${name}"]`, () => { const m = document.createElement('meta'); m.setAttribute(key, name); return m; }, 'content', content);

/** Sets the title, description, canonical link, social tags and structured data for the current page. */
export default function Seo({ title, description, path, noindex, jsonLd }: Props) {
  useEffect(() => {
    const url = absUrl(path);
    document.title = title;
    meta('name', 'description', description);
    meta('property', 'og:title', title);
    meta('property', 'og:description', description);
    meta('property', 'og:url', url);
    meta('property', 'og:type', 'website');
    meta('property', 'og:site_name', 'PixoPDF');
    setTag('link[rel="canonical"]', () => { const l = document.createElement('link'); l.rel = 'canonical'; return l; }, 'href', url);

    let robots = document.head.querySelector('meta[name="robots"]');
    if (noindex) {
      meta('name', 'robots', 'noindex, follow');
    } else {
      robots?.remove();
    }

    let script = document.getElementById('ld-json');
    if (jsonLd) {
      if (!script) {
        script = document.createElement('script');
        script.id = 'ld-json';
        script.setAttribute('type', 'application/ld+json');
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(jsonLd);
    } else {
      script?.remove();
    }
    return () => {
      document.getElementById('ld-json')?.remove();
      document.head.querySelector('meta[name="robots"]')?.remove();
    };
  }, [title, description, path, noindex, jsonLd]);
  return null;
}
