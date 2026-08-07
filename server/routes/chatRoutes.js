import express from 'express';
import { processCustomerQuery } from '../services/ragChain.js';

const router = express.Router();

/**
 * POST /api/chat
 * Accepts customer question & chat history, processes RAG query with Automobile Sales Agent guardrails
 */
router.post('/', async (req, res) => {
  try {
    const { question, history } = req.body;
    if (!question || typeof question !== 'string' || question.trim().length === 0) {
      return res.status(400).json({ error: 'Question string is required.' });
    }

    console.log(`[chatRoutes] Customer query received: "${question}"`);
    const result = await processCustomerQuery(question, history || []);

    res.json({
      success: true,
      answer: result.answer,
      sources: result.sources,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error(`[chatRoutes] Error processing query:`, error);
    res.status(500).json({
      error: error.message || 'An error occurred while generating sales agent response.',
      answer: "I apologize, but I encountered a technical issue retrieving inventory details. Please ensure ChromaDB is active and try asking your question again."
    });
  }
});

export default router;
