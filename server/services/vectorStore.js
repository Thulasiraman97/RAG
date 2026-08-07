import { Chroma } from '@langchain/community/vectorstores/chroma';
import { ChromaClient } from 'chromadb';
import { xenovaEmbeddings } from './embeddings.js';
import { config } from '../config.js';

let vectorStoreInstance = null;

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const chromaClientConfig = {
  path: config.chromaUrl,
  tenant: 'default_tenant',
  database: 'default_database',
};

export async function getVectorStore(retries = 5, delayMs = 5000) {
  if (!vectorStoreInstance) {
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        console.log(`[ChromaDB] Connecting at ${config.chromaUrl}... (attempt ${attempt}/${retries})`);
        // Test connection first
        const client = new ChromaClient(chromaClientConfig);
        await client.listCollections();
        // If connection succeeds, create the LangChain vector store
        vectorStoreInstance = new Chroma(xenovaEmbeddings, {
          collectionName: config.collectionName,
          url: config.chromaUrl,
          chromaClientParams: chromaClientConfig,
        });
        console.log(`[ChromaDB] Connected! Collection: ${config.collectionName}`);
        break;
      } catch (error) {
        console.error(`[ChromaDB] Attempt ${attempt} failed:`, error.message);
        vectorStoreInstance = null;
        if (attempt < retries) {
          console.log(`[ChromaDB] Retrying in ${delayMs / 1000}s...`);
          await sleep(delayMs);
        } else {
          throw new Error(`Could not connect to ChromaDB at ${config.chromaUrl} after ${retries} attempts.`);
        }
      }
    }
  }
  return vectorStoreInstance;
}


export async function addDocumentsToStore(docs) {
  const store = await getVectorStore();
  await store.addDocuments(docs);
  console.log(`[ChromaDB] Added ${docs.length} document chunks to vector store.`);
}

export async function similaritySearchDocs(query, k = 4) {
  const store = await getVectorStore();
  const results = await store.similaritySearch(query, k);
  return results;
}

export async function getCollectionStats() {
  try {
    const client = new ChromaClient(chromaClientConfig);
    const collection = await client.getOrCreateCollection({ name: config.collectionName });
    const count = await collection.count();
    return { 
      totalDocuments: count, 
      collectionName: config.collectionName, 
      status: count > 0 ? 'Active' : 'Connected (Empty)' 
    };
  } catch (err) {
    console.error('[ChromaDB] getCollectionStats error:', err);
    return { totalDocuments: 0, collectionName: config.collectionName, status: 'Disconnected', error: err.message };
  }
}

export async function getCollectionChunks() {
  try {
    const client = new ChromaClient(chromaClientConfig);
    const collection = await client.getOrCreateCollection({ name: config.collectionName });
    const data = await collection.get({ include: ['documents', 'metadatas', 'embeddings'] });
    
    const chunks = (data.ids || []).map((id, index) => ({
      id,
      document: data.documents?.[index] || '',
      metadata: data.metadatas?.[index] || {},
      embedding: data.embeddings?.[index] ? Array.from(data.embeddings[index]) : []
    }));

    return {
      success: true,
      collectionName: config.collectionName,
      totalCount: chunks.length,
      chunks
    };
  } catch (err) {
    console.error('[ChromaDB] getCollectionChunks error:', err);
    return {
      success: false,
      collectionName: config.collectionName,
      totalCount: 0,
      chunks: [],
      error: err.message
    };
  }
}

export async function clearVectorCollection() {
  try {
    const client = new ChromaClient(chromaClientConfig);
    await client.deleteCollection({ name: config.collectionName });
    vectorStoreInstance = null;
    return { success: true, message: 'Collection cleared successfully.' };
  } catch (err) {
    return { success: false, message: err.message };
  }
}
