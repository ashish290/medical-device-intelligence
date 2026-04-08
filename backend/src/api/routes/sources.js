import { Router } from 'express';
import { query } from '../../db/database.js';

const router = Router();

/**
 * GET /api/sources
 * List all configured data sources
 */
router.get('/', async (req, res, next) => {
  try {
    const { rows } = await query('SELECT * FROM sources ORDER BY name ASC');
    res.json({
      sources: rows,
      total: rows.length
    });
  } catch (error) {
    next(error);
  }
});

export default router;
