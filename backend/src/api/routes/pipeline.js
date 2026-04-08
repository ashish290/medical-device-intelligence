import { Router } from 'express';
import { query } from '../../db/database.js';
import { triggerNow } from '../../pipeline/scheduler.js';

const router = Router();

/**
 * GET /api/pipeline/status
 * Get the last 10 pipeline runs
 */
router.get('/status', async (req, res, next) => {
  try {
    const { rows } = await query(`
      SELECT * FROM pipeline_runs 
      ORDER BY id DESC 
      LIMIT 10
    `);
    
    // Check if any run is currently 'running'
    const isRunning = rows.some(r => r.status === 'running');

    res.json({ runs: rows, is_running: isRunning });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/pipeline/trigger
 * Manually trigger a pipeline run
 */
router.post('/trigger', async (req, res, next) => {
  try {
    // We execute async to avoid blocking the HTTP response
    triggerNow().catch(err => console.error('Background pipeline trigger failed:', err));
    
    res.json({ 
      success: true, 
      message: 'Pipeline trigger initiated successfully.' 
    });
  } catch (error) {
    next(error);
  }
});

export default router;
