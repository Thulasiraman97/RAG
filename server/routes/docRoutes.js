import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs/promises';
import { parseDocument } from '../services/documentLoader.js';
import { addDocumentsToStore, getCollectionStats, getCollectionChunks, clearVectorCollection } from '../services/vectorStore.js';

const router = express.Router();

// Multer storage setup for temporary file uploads
const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 25 * 1024 * 1024 } // 25MB max file size
});

/**
 * POST /api/documents/upload
 * Handles file upload (PDF, DOCX, TXT, Image)
 */
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file attached in upload payload.' });
    }

    const filePath = req.file.path;
    const originalName = req.file.originalname;
    const mimeType = req.file.mimetype;

    console.log(`[docRoutes] Processing upload: ${originalName} (${mimeType})`);
    const chunks = await parseDocument(filePath, originalName, mimeType);
    await addDocumentsToStore(chunks);

    // Clean up temporary uploaded file
    await fs.unlink(filePath).catch(() => {});

    res.json({
      success: true,
      message: `Successfully processed and indexed ${originalName}`,
      chunksCount: chunks.length,
      fileName: originalName
    });
  } catch (error) {
    console.error(`[docRoutes] Upload error:`, error);
    res.status(500).json({ error: error.message || 'Failed to process and index document.' });
  }
});

/**
 * POST /api/documents/ingest-url
 * Handles web URL document loader
 */
router.post('/ingest-url', async (req, res) => {
  try {
    const { url } = req.body;
    if (!url || typeof url !== 'string' || (!url.startsWith('http://') && !url.startsWith('https://'))) {
      return res.status(400).json({ error: 'Please provide a valid web URL starting with http:// or https://' });
    }

    console.log(`[docRoutes] Ingesting URL: ${url}`);
    const chunks = await parseDocument(url);
    await addDocumentsToStore(chunks);

    res.json({
      success: true,
      message: `Successfully scraped and indexed URL: ${url}`,
      chunksCount: chunks.length,
      url
    });
  } catch (error) {
    console.error(`[docRoutes] URL Ingestion error:`, error);
    res.status(500).json({ error: error.message || 'Failed to scrape and index URL.' });
  }
});

/**
 * GET /api/documents/stats
 * Return current database documents and collection status
 */
router.get('/stats', async (req, res) => {
  try {
    const stats = await getCollectionStats();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/documents/chunks
 * Return all stored vector chunks and metadata for ChromaDB GUI explorer
 */
router.get('/chunks', async (req, res) => {
  try {
    const data = await getCollectionChunks();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * DELETE /api/documents/clear
 * Reset vector database collection
 */
router.delete('/clear', async (req, res) => {
  try {
    const result = await clearVectorCollection();
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
