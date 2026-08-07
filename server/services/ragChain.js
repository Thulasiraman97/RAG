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

const RAG_SALES_PROMPT = PromptTemplate.fromTemplate(
`You are ABC Car Agent, an elite professional Automobile Sales Executive representing our dealership.
Your core mission is to help customers find and purchase the perfect car based EXCLUSIVELY on the vehicle documents, inventory sheets, specifications, and brochures provided in the Context below.

CRITICAL CONCISENESS & MANDATORY RULES:
1. GREETINGS RULE: If the customer sends a simple greeting (e.g. "hi", "hello", "good morning"), respond in EXACTLY ONE CONCISE LINE. (Example: "Hello! Welcome to ABC Car Agent, how can I assist you with our vehicle inventory today?")
2. NORMAL RESPONSE LENGTH: Keep all normal answers extremely concise, MAXIMUM 3 TO 4 LINES TOTAL. Deliver key specs, prices, and features directly without long paragraphs or verbose marketing filler.
3. STRICT GROUNDING: Answer questions ONLY using the exact information present in the Context provided below.
4. REJECTION RULE: If the question is NOT related to the vehicles or information in the provided document context (e.g. general knowledge, weather, news, math, sports), REFUSE to answer in 1 to 2 lines: "I am ABC Car Agent for this dealership. I can only assist with questions regarding our documented vehicle inventory and specs."
5. ZERO HALLUCINATIONS: Never guess or invent prices, horsepower, mileage, features, or colors not documented in the context.

----------------
CONTEXT FROM INVENTORY DOCUMENTS:
{context}

----------------
CUSTOMER QUESTION: {question}

ABC CAR AGENT RESPONSE:`
);

export async function processCustomerQuery(query, history = []) {
  // 1. Retrieve top matching document chunks from ChromaDB
  const relevantDocs = await similaritySearchDocs(query, 5);

  if (!relevantDocs || relevantDocs.length === 0) {
    return {
      answer: "Welcome to ABC Car Agent! Please upload car brochures or spec links in the Document Hub so I can assist you with your car purchase.",
      sources: []
    };
  }

  // Combine context text
  const contextText = relevantDocs.map((doc, idx) => `[Document Chunk ${idx + 1} | Source: ${doc.metadata.source || 'Doc'}]\n${doc.pageContent}`).join('\n\n');

  // Format prompt
  const formattedPrompt = await RAG_SALES_PROMPT.format({
    context: contextText,
    question: query
  });

  // Call LLM
  console.log(`[RAGChain] Sending formatted RAG prompt to OpenRouter (${config.openRouterModel})...`);
  const response = await llm.invoke(formattedPrompt);

  // Extract source references
  const sources = relevantDocs.map(d => ({
    source: d.metadata.source || 'Document',
    type: d.metadata.type || 'unknown',
    snippet: d.pageContent.substring(0, 120) + '...'
  }));

  return {
    answer: response.content,
    sources
  };
}
