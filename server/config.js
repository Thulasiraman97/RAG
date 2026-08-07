import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: process.env.PORT || 5000,
  openRouterApiKey: process.env.OPENROUTER_API_KEY,
  openRouterModel: process.env.OPENROUTER_MODEL || 'inclusionai/ling-3.0-flash:free',
  chromaUrl: process.env.CHROMA_URL || 'http://localhost:8000',
  collectionName: 'automobile_sales_inventory',
  embeddingModel: 'Xenova/all-MiniLM-L6-v2'
};
