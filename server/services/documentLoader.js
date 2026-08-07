import fs from 'fs/promises';
import pdfParse from 'pdf-parse/lib/pdf-parse.js';
import mammoth from 'mammoth';
import Tesseract from 'tesseract.js';
import * as cheerio from 'cheerio';
import { Document } from '@langchain/core/documents';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';

/**
 * Parses files based on extension (PDF, DOCX, TXT, Image) or Web URLs.
 */
export async function parseDocument(fileOrUrl, originalName, mimeType) {
  let rawText = '';
  let metadata = {
    source: originalName || fileOrUrl,
    type: mimeType || 'unknown',
    uploadedAt: new Date().toISOString()
  };

  // Case 1: Web Link / URL
  if (typeof fileOrUrl === 'string' && (fileOrUrl.startsWith('http://') || fileOrUrl.startsWith('https://'))) {
    console.log(`[DocumentLoader] Fetching Web Link: ${fileOrUrl}`);
    const response = await fetch(fileOrUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AutomobileSalesAgent/1.0'
      }
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch URL ${fileOrUrl}: HTTP ${response.status}`);
    }
    const html = await response.text();
    const $ = cheerio.load(html);

    // Remove script, style, nav, footer tags for clean text extraction
    $('script, style, nav, footer, iframe, header').remove();
    rawText = $('body').text().replace(/\s+/g, ' ').trim();
    metadata.type = 'web_link';
    metadata.source = fileOrUrl;
  }
  // Case 2: Local File Buffer or File Path
  else {
    const ext = originalName.split('.').pop().toLowerCase();
    const buffer = await fs.readFile(fileOrUrl);

    if (ext === 'pdf') {
      console.log(`[DocumentLoader] Parsing PDF document: ${originalName}`);
      const pdfData = await pdfParse(buffer);
      rawText = pdfData.text;
      metadata.type = 'pdf';
      metadata.pageCount = pdfData.numpages;
    } else if (ext === 'docx' || ext === 'doc') {
      console.log(`[DocumentLoader] Parsing DOCX document: ${originalName}`);
      const result = await mammoth.extractRawText({ buffer });
      rawText = result.value;
      metadata.type = 'docx';
    } else if (ext === 'txt') {
      console.log(`[DocumentLoader] Parsing TXT document: ${originalName}`);
      rawText = buffer.toString('utf-8');
      metadata.type = 'txt';
    } else if (['png', 'jpg', 'jpeg', 'webp', 'bmp', 'tiff'].includes(ext)) {
      console.log(`[DocumentLoader] Performing OCR on image document: ${originalName}`);
      const { data } = await Tesseract.recognize(buffer, 'eng');
      rawText = data.text;
      metadata.type = 'image';
      metadata.ocrConfidence = data.confidence;
    } else {
      // Fallback text format attempt
      rawText = buffer.toString('utf-8');
      metadata.type = ext;
    }
  }

  if (!rawText || rawText.trim().length === 0) {
    throw new Error(`No extractable text found in ${metadata.source}`);
  }

  // Create LangChain Document and chunk with RecursiveCharacterTextSplitter
  const doc = new Document({
    pageContent: rawText,
    metadata
  });

  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 800,
    chunkOverlap: 150
  });

  const chunks = await splitter.splitDocuments([doc]);
  console.log(`[DocumentLoader] Extracted ${chunks.length} chunks from ${metadata.source}`);
  return chunks;
}
