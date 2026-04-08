import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { executeNLQuery } from '../../nlQuery/nlQueryEngine.js';

const router = Router();

const nlSchema = z.object({
  q: z.string().min(3, "Query must be at least 3 characters").max(500, "Query too long")
});

/**
 * GET /api/events/nl-query
 * Natural language search for events
 */
router.get('/', validate(nlSchema), async (req, res, next) => {
  try {
    const { q } = req.query;
    
    // Will throw if ANTHROPIC_API_KEY is missing
    const results = await executeNLQuery(q);
    res.json(results);
    
  } catch (error) {
    if (error.message.includes('Anthropic API key')) {
      return res.status(503).json({ 
        error: true, 
        message: 'Natural language search is currently unavailable. API key is missing.' 
      });
    }
    next(error);
  }
});

export default router;
