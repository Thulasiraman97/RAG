import express from 'express';
import cors from 'cors';
import fs from 'fs/promises';
import path from 'path';
import { config } from './config.js';
import docRoutes from './routes/docRoutes.js';
import chatRoutes from './routes/chatRoutes.js';

const app = express();

// Middleware
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:4173',
    process.env.FRONTEND_URL || 'https://rag-frontend.onrender.com'
  ],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ensure uploads directory exists
await fs.mkdir('uploads', { recursive: true }).catch(() => {});

// Routes
app.use('/api/documents', docRoutes);
app.use('/api/chat', chatRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    service: 'Automobile Sales Agent RAG Server',
    model: config.openRouterModel,
    embedding: config.embeddingModel,
    chromaUrl: config.chromaUrl
  });
});

app.listen(config.port, () => {
  console.log(`=======================================================`);
  console.log(`🚗 Automobile Sales RAG Server is live!`);
  console.log(`📍 Listening on: http://localhost:${config.port}`);
  console.log(`🤖 LLM Model: OpenRouter (${config.openRouterModel})`);
  console.log(`🧠 Embeddings: Local Xenova (${config.embeddingModel})`);
  console.log(`📦 Vector DB: ChromaDB (${config.chromaUrl})`);
  console.log(`=======================================================`);
});
