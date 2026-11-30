// Runs after "vite build". It creates one real HTML file per page (so search engines and
// social previews see the right title and description), plus sitemap.xml, robots.txt and 404.html.
import fs from 'node:fs';
import path from 'node:path';

const dist = process.env.PIXO_DIST || 'dist';
const siteUrl = (process.env.VITE_SITE_URL || 'https://YOUR-NAME.github.io/pixopdf').replace(/\/+$/, '');
const tools = JSON.parse(fs.readFileSync('src/data/toolsMeta.json', 'utf8'));
const staticPages = JSON.parse(fs.readFileSync('src/data/pagesMeta.json', 'utf8'));

const pages = [
  ...staticPages.map((p) => ({ path: p.path, title: p.title, description: p.description, index: true })),
  ...tools.map((t) => ({ path: t.slug, title: t.title, description: t.description, index: t.status === 'live' })),
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const urlFor = (p) => (p ? `${siteUrl}/${p}/` : `${siteUrl}/`);

/** Replaces a tag if it exists, otherwise adds it just before </head>. */
function setTag(html, pattern, tag) {
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace('</head>', `    ${tag}\n  </head>`);
}

export function renderPage(template, page) {
  let html = template;
  const url = urlFor(page.path);
  html = setTag(html, /<title>[\s\S]*?<\/title>/, `<title>${esc(page.title)}</title>`);
  html = setTag(html, /<meta\s+name="description"[^>]*>/, `<meta name="description" content="${esc(page.description)}" />`);
  html = setTag(html, /<link\s+rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}" />`);
  html = setTag(html, /<meta\s+property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(page.title)}" />`);
  html = setTag(html, /<meta\s+property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(page.description)}" />`);
  html = setTag(html, /<meta\s+property="og:url"[^>]*>/, `<meta property="og:url" content="${url}" />`);
  if (!page.index) html = html.replace('</head>', '    <meta name="robots" content="noindex, follow" />\n  </head>');
  return html;
}

export function run() {
  const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');

  for (const page of pages) {
    const html = renderPage(template, page);
    const target = page.path ? path.join(dist, page.path, 'index.html') : path.join(dist, 'index.html');
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, html);
  }

  // GitHub Pages shows 404.html for unknown addresses. The app then shows its own "Page not found".
  fs.writeFileSync(
    path.join(dist, '404.html'),
    renderPage(template, { path: '', title: 'Page not found | PixoPDF', description: 'This page does not exist.', index: false }),
  );

  const today = new Date().toISOString().slice(0, 10);
  const urls = pages.filter((p) => p.index).map((p) => `  <url>\n    <loc>${urlFor(p.path)}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`);
  fs.writeFileSync(
    path.join(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
  );
  fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
  console.log(`postbuild: wrote ${pages.length} pages, sitemap.xml (${urls.length} URLs), robots.txt, 404.html for ${siteUrl}`);
}

// Only run automatically when started from the command line (not when imported by tests).
if (import.meta.url === `file://${process.argv[1]}`) run();
