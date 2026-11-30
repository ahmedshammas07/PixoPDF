# PixoPDF – PDF Made Simple.

Free PDF and image tools that run **inside the visitor's browser**. Files are not uploaded anywhere.

## What works

| Tool | Address | Notes |
|---|---|---|
| PDF to JPG / PNG | `/pdf-to-jpg`, `/pdf-to-png` | Pick pages and resolution. JPG is lossy, PNG is lossless. |
| JPG to PDF | `/jpg-to-pdf` | JPG, PNG, WebP. Reorder, page size, margins. |
| Merge, Split | `/merge-pdf`, `/split-pdf` | Lossless (pages are copied). |
| Extract, Rotate, Reorder | `/extract-pdf-pages`, `/rotate-pdf`, `/reorder-pdf` | Thumbnails, lossless. |
| Compress PDF | `/compress-pdf` | *Optimise* = lossless (often small saving). *Smaller file* = lossy, pages become images. |
| Unlock PDF | `/unlock-pdf` | Needs the correct password. Result is rebuilt from page images (text not selectable). |
| Image compressor, Image resizer | `/image-compressor`, `/image-resizer` | JPG, PNG, WebP. |
| QR code generator | `/qr-code-generator` | PNG and SVG download. |
| **Protect PDF** | `/protect-pdf` | **Coming soon.** The PDF editing library cannot encrypt, and fake encryption would be dishonest. |

## Step 1 – Get the project and run it on your computer

1. Install **Node.js** (version 22 or newer, the "LTS" or "Current" button): https://nodejs.org
2. Put this folder somewhere easy, for example `Documents/pixopdf`.
3. Open a terminal in that folder.
   - Windows: open the folder, click the address bar, type `cmd`, press Enter.
   - Mac: right-click the folder, choose *New Terminal at Folder*.
4. Type these commands, one at a time, pressing Enter after each:
   ```
   npm install
   npm run dev
   ```
5. Open the address it prints (usually http://localhost:5173) in your browser. Press `Ctrl + C` in the terminal to stop.

Useful commands:

| Command | What it does |
|---|---|
| `npm run dev` | Starts the site on your computer so you can see changes live |
| `npm test` | Runs the automatic checks of the page-handling logic |
| `npm run build` | Makes the finished website in the `dist` folder (also checks for code errors) |
| `npm run preview` | Shows the finished `dist` website locally |

## Step 2 – Make changes

- **Your email address:** open `src/config.ts` and change `contactEmail`. Do this before launching.
- **Text of a tool page (title, description, FAQ, explanations):** `src/data/toolsMeta.json`
- **Titles and descriptions of other pages:** `src/data/pagesMeta.json`
- **Colours:** `tailwind.config.js` (`navy` and `brand`)
- **Legal pages:** `src/pages/Info.tsx`. These are sensible starting texts, **not legal advice**. Please read them and, if you can, have them checked for your country before launching.
- **Logo:** `src/components/Logo.tsx` and `public/favicon.svg`

### Adding a new tool later
1. Describe it in `src/data/toolsMeta.json` (copy an existing entry, use `"status": "live"`).
2. Write the processing code in `src/tools/` and the screen in `src/toolui/`.
3. Register the screen in `src/data/registry.tsx` with the same slug.
Its page, menu entry, search result and sitemap entry appear automatically.

## Step 3 – Publish for free on GitHub Pages

1. Create a free account at https://github.com.
2. Click **New repository**. Name it `pixopdf` (or anything). Make it **Public**. Create it.
3. Upload the project files. Easiest way for beginners: on the new repository page click **uploading an existing file**, drag in everything **inside** the project folder (do not upload `node_modules` or `dist`), and click **Commit changes**. Make sure the `.github` folder is included (it is hidden on some computers; turn on "show hidden files").
4. In the repository go to **Settings → Pages**. Under **Source** choose **GitHub Actions**.
5. Go to the **Actions** tab. A run called *Deploy PixoPDF to GitHub Pages* starts by itself (or click it, then **Run workflow**). Wait for the green tick.
6. Your site is now at `https://YOUR-USERNAME.github.io/pixopdf/`.

The workflow works out the correct address by itself (asset paths, page links, sitemap, canonical links). If it fails, open the failed run and read the red message; the most common reason is that Pages "Source" was not set to GitHub Actions.

**Custom domain (optional):** buy a domain, add it in Settings → Pages, then edit `.github/workflows/deploy.yml` so `VITE_BASE` is `/` and `VITE_SITE_URL` is `https://your-domain.com`.

## Step 4 – Google Search Console

1. Go to https://search.google.com/search-console and click **Add property**.
2. Choose **URL prefix** and type your full address, e.g. `https://YOUR-USERNAME.github.io/pixopdf/`.
3. Choose the **HTML tag** verification method. Google gives you a line like `<meta name="google-site-verification" content="..." />`.
4. Open `index.html`, paste that line where the comment says *paste your verification meta tag*, and commit the change. Wait for the deployment (green tick), then click **Verify** in Search Console.
5. In Search Console open **Sitemaps** and submit `sitemap.xml`.

Be aware of these honest limits:
- Nobody can guarantee Google will index a page or rank it. It can take days or weeks.
- `robots.txt` is only read by Google at the **root** of a domain. On a `…github.io/pixopdf/` address it is not read, which is harmless because the sitemap is what matters. A custom domain or a `<your-name>.github.io` repository avoids this.
- Each page has its own real HTML file with the right title, description and canonical link. Extra structured data (JSON-LD) is added by the page script.

## How the project is organised

```
src/
  components/   reusable pieces (buttons, upload box, header, results list…)
  pages/        home, all tools, tool page template, about/contact/legal
  toolui/       the screen of each tool (settings, buttons)
  tools/        the actual processing code, separate from the screens
  lib/          shared helpers (file checks, page ranges, PDF.js loader)
  data/         tool texts (JSON) and the tool registry
scripts/postbuild.mjs   creates per-page HTML, sitemap.xml, robots.txt, 404.html
.github/workflows/      automatic publishing
tests/                  automatic checks of the page-handling logic
```

## Known limits
- Works best in current Chrome, Edge, Firefox and Safari. Very old browsers are not supported.
- Limits: PDFs up to 150 MB, images up to 40 MB. Huge files can still run out of memory on phones; the tool shows a message.
- Very large pages are rendered at a lower resolution than requested to stay within browser canvas limits.
- JPG to PDF does not apply EXIF rotation to JPG photos.
- Lossy PDF modes (*Smaller file*, *Unlock*) remove the text layer.
- No Open Graph preview image is included yet (add one if you want pictures in social shares).
