# Local OCR & Document Converter

Turn PDFs and images into structured text, Markdown, and DOCX — **100% locally**. OCR runs entirely in your browser with open-source [tesseract.js](https://github.com/naptha/tesseract.js) and [pdf.js](https://mozilla.github.io/pdf.js/). No API keys, no accounts, and your files never leave your device.

## Features

- Drag-and-drop upload for PDF, PNG, JPG, WEBP, BMP, and TIFF
- Multi-page PDF rendering + OCR (via pdf.js)
- Layout detection: titles, headings, paragraphs, list items, key-value lines with positions
- Visual bounding-box viewer and a structure tree
- Export to DOCX and Markdown
- Works offline once loaded — nothing is uploaded to any server

## Run locally (Node)

**Prerequisites:** Node.js 20+

```bash
npm install
npm run dev
```

Open http://localhost:3000. No `.env` or API key needed.

> Windows note: if your project folder path contains an `&` character, `npm run` scripts can fail because of how the Windows shell parses the path. Either rename the folder to remove the `&`, or run via Docker (below), which builds on Linux and is unaffected.

## Run with Docker

The container builds the frontend + a small Express server that serves it. No keys required.

### Docker Compose (recommended)

```bash
docker compose up --build
```

Open http://localhost:3000. Stop with `docker compose down`.

### Plain Docker

```bash
docker build -t local-ocr:latest .
docker run --rm -p 3000:3000 local-ocr:latest
```

Health check: `GET /api/health`.

## Deploy to GitHub Pages (repo: `local-ocr`)

Because OCR is fully client-side now, the GitHub Pages build is the **complete app** — uploads and parsing work there too.

### One-time setup

1. Create a GitHub repo named **`local-ocr`** and push this project:

   ```bash
   git init
   git add .
   git commit -m "Local OCR document converter"
   git branch -M main
   git remote add origin https://github.com/<your-username>/local-ocr.git
   git push -u origin main
   ```

2. In the repo, go to **Settings → Pages** and set **Source** to **GitHub Actions**.

### Deploy

The workflow at `.github/workflows/deploy-pages.yml` runs on every push to `main` (or manually from the Actions tab). It builds with `BASE_PATH=/local-ocr/` so assets resolve under the repo sub-path, then publishes.

Live at:

```
https://<your-username>.github.io/local-ocr/
```

> Using a different repo name? Update `BASE_PATH` in the workflow to `/your-repo-name/`.

### Build the static site locally

```bash
# Windows PowerShell
$env:BASE_PATH="/local-ocr/"; npm run build:static

# macOS / Linux
BASE_PATH=/local-ocr/ npm run build:static
```

Output goes to `dist-static/`. Preview with `npm run preview:static`.

## How it works

1. **pdf.js** renders each PDF page to a canvas (images are used directly).
2. **tesseract.js** performs OCR on each page and returns text lines with bounding boxes and confidence.
3. Lines are classified into document elements (title / heading / paragraph / list / key-value) using lightweight size heuristics, then assembled into a structured document plus Markdown.
4. **docx** builds a Word file from that structure for export.

Everything above happens in the browser. The Express server only serves the built assets and offers an optional server-side DOCX helper.

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Dev server (frontend + Express) on port 3000 |
| `npm run build` | Production build of frontend + bundled server (`dist/`) |
| `npm run start` | Run the bundled production server |
| `npm run build:static` | Static build (`dist-static/`) for GitHub Pages |
| `npm run preview:static` | Preview the static build locally |
| `npm run lint` | Type-check with `tsc --noEmit` |

## Notes & limitations

- Tesseract is great for text and general layout, but it does not reconstruct complex tables the way a dedicated table model would. The Tables tab will be empty for OCR'd documents (the bundled samples still showcase table rendering).
- First OCR run downloads the Tesseract language model (~a few MB), cached afterward.
- Accuracy depends on scan quality; higher-resolution inputs read better.
