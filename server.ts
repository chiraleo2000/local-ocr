import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { generateDocxBlob } from './src/utils/docxExport';
import type { DoclingDocument } from './src/types';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// JSON and URL-encoded body parsing
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'local-ocr-document-converter',
    engine: 'client-side (tesseract.js + pdf.js)',
    timestamp: new Date().toISOString()
  });
});

// NOTE: Document OCR now runs entirely in the browser (no API key, no upload).
// The server only serves the app and offers an optional DOCX export helper.

// Server-side DOCX Generator Endpoint
app.post('/api/export-docx', async (req, res) => {
  try {
    const docData = req.body as DoclingDocument;
    if (!docData || !docData.elements) {
      return res.status(400).json({ error: 'Invalid document structure provided' });
    }

    const blob = await generateDocxBlob(docData);
    const buffer = Buffer.from(await blob.arrayBuffer());

    const safeFilename = (docData.metadata.filename || 'document')
      .replace(/\.[^/.]+$/, '')
      .replace(/[^a-zA-Z0-9_-]/g, '_') + '.docx';

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
    res.send(buffer);
  } catch (error: any) {
    console.error('Error generating docx:', error);
    res.status(500).json({ error: error.message || 'Failed to generate DOCX file' });
  }
});

// Vite Middleware for Development / Static serving for Production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Docling Document Pipeline Server listening on http://localhost:${PORT}`);
  });
}

startServer();
