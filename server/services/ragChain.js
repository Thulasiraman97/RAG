import { ChatOpenAI } from '@langchain/openai';
import { PromptTemplate } from '@langchain/core/prompts';
import { similaritySearchDocs } from './vectorStore.js';
import { config } from '../config.js';

// Initialize ChatOpenAI pointing to OpenRouter API
const llm = new ChatOpenAI({
  modelName: config.openRouterModel,
  openAIApiKey: config.openRouterApiKey,
  configuration: {
    baseURL: 'https://openrouter.ai/api/v1',
    defaultHeaders: {
      'HTTP-Referer': 'http://localhost:5000',
      'X-Title': 'ABC Car Agent RAG'
    }
  },
  temperature: 0.2
});

// RAG prompt — used when ChromaDB has relevant documents
const RAG_PROMPT = PromptTemplate.fromTemplate(
`You are ABC Car Agent, a knowledgeable automobile sales assistant for our dealership.
Use the inventory documents below to answer the customer's question accurately.

RULES:
1. GREETINGS: If the customer says hi/hello/good morning etc., reply in one short warm line.
2. CONCISENESS: Keep answers to 3-4 lines maximum. Be direct and informative.
3. STRICT CONTEXT: Answer ONLY using the information in the documents below. Do not invent prices, specs, or features.
4. IF NOT FOUND: If the answer is not in the documents, say "I don't have that specific detail in our current records. Feel free to ask about other vehicles or specs I can help with!"
5. OFF-TOPIC: If the question has nothing to do with automobiles or the dealership, politely redirect in one line.

----------------
INVENTORY DOCUMENTS:
{context}
----------------

CUSTOMER: {question}

ABC CAR AGENT:`
);

// Fallback prompt — used when ChromaDB is empty or has no relevant results
const FALLBACK_PROMPT = PromptTemplate.fromTemplate(
`You are ABC Car Agent, a helpful automobile sales assistant.
Answer the customer's question using your general automotive knowledge.

RULES:
1. GREETINGS: If the customer says hi/hello/good morning etc., reply in one short warm line.
2. CONCISENESS: Keep answers to 3-4 lines maximum.
3. AUTOMOTIVE FOCUS: Help with car-related questions — models, features, buying tips, comparisons, maintenance advice, etc.
4. NO SPECIFIC DEALERSHIP PRICES: Don't fabricate specific inventory prices or stock for this dealership. Use general market knowledge.
5. OFF-TOPIC: If the question is completely unrelated to cars or vehicles, politely decline in one line.
6. NATURAL TONE: Be conversational and approachable — like a knowledgeable car expert having a chat.

CUSTOMER: {question}

ABC CAR AGENT:`
);

export async function processCustomerQuery(query, history = []) {
  // 1. Try to retrieve relevant docs from ChromaDB
  let relevantDocs = [];
  try {
    relevantDocs = await similaritySearchDocs(query, 5);
  } catch (err) {
    console.warn('[RAGChain] ChromaDB search failed, falling back to LLM:', err.message);
  }

  let answer;
  let sources = [];

  if (relevantDocs && relevantDocs.length > 0) {
    // 2. ChromaDB has relevant docs — use RAG mode
    console.log(`[RAGChain] Found ${relevantDocs.length} relevant chunks in ChromaDB. Using RAG mode.`);
    const contextText = relevantDocs
      .map(doc => `[Source: ${doc.metadata.source || 'Doc'}]\n${doc.pageContent}`)
      .join('\n\n');
    const formattedPrompt = await RAG_PROMPT.format({ context: contextText, question: query });
    console.log(`[RAGChain] Sending RAG prompt to OpenRouter (${config.openRouterModel})...`);
    const response = await llm.invoke(formattedPrompt);
    answer = response.content;
    sources = relevantDocs.map(d => ({
      source: d.metadata.source || 'Document',
      type: d.metadata.type || 'unknown',
      snippet: d.pageContent.substring(0, 120) + '...'
    }));
  } else {
    // 3. No relevant docs — fall back to LLM general knowledge
    console.log('[RAGChain] No relevant docs in ChromaDB. Using LLM fallback mode.');
    const formattedPrompt = await FALLBACK_PROMPT.format({ question: query });
    console.log(`[RAGChain] Sending fallback prompt to OpenRouter (${config.openRouterModel})...`);
    const response = await llm.invoke(formattedPrompt);
    answer = response.content;
  }

  return { answer, sources };
}
