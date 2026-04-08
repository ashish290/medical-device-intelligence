import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { getDailyTrend, getWeeklyTrend, getTopCompanies, getTopDevices, getBySeverity } from '../../insights/insightsEngine.js';

const router = Router();

const trendSchema = z.object({
  period: z.enum(['daily', 'weekly']).default('weekly')
});

const topNSchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(10)
});

/**
 * GET /api/insights/trends
 */
router.get('/trends', validate(trendSchema), async (req, res, next) => {
  try {
    const { period } = req.query;
    const data = period === 'daily' 
      ? await getDailyTrend(30) 
      : await getWeeklyTrend(12);
    
    res.json(data);
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/insights/top-companies
 */
router.get('/top-companies', validate(topNSchema), async (req, res, next) => {
  try {
    const { limit } = req.query;
    const data = await getTopCompanies(limit);
    res.json({ companies: data });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/insights/top-devices
 */
router.get('/top-devices', validate(topNSchema), async (req, res, next) => {
  try {
    const { limit } = req.query;
    const data = await getTopDevices(limit);
    res.json({ devices: data });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/insights/severity
 */
router.get('/severity', async (req, res, next) => {
  try {
    const data = await getBySeverity();
    res.json(data);
  } catch (error) {
    next(error);
  }
});

export default router;
