import { Router } from 'express';
import { query } from '../../db/database.js';
import { validate, schemas } from '../middleware/validate.js';
import { getFullReport } from '../../insights/insightsEngine.js';

const router = Router();

/**
 * GET /api/events
 * List events with pagination and filtering
 */
router.get('/', validate(schemas.paginationOptions.merge(schemas.eventFilters)), async (req, res, next) => {
  try {
    const { 
      page, page_size, sort_by, sort_order,
      start_date, end_date, company_name, device_name,
      event_type, country, source, severity
    } = req.query;

    const conditions = [];
    const params = [];
    let paramCount = 1;

    if (start_date) { conditions.push(`event_date >= $${paramCount++}`); params.push(start_date); }
    if (end_date) { conditions.push(`event_date <= $${paramCount++}`); params.push(end_date); }
    if (event_type) { conditions.push(`event_type = $${paramCount++}`); params.push(event_type); }
    if (country) { conditions.push(`country = $${paramCount++}`); params.push(country); }
    if (source) { conditions.push(`source_name = $${paramCount++}`); params.push(source); }
    if (severity) { conditions.push(`severity = $${paramCount++}`); params.push(severity); }
    if (company_name) { conditions.push(`company_name ILIKE $${paramCount++}`); params.push(`%${company_name}%`); }
    if (device_name) { conditions.push(`device_name ILIKE $${paramCount++}`); params.push(`%${device_name}%`); }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    
    // Sort clause
    const validSortCols = ['event_date', 'company_name', 'device_name'];
    const safeSortCol = validSortCols.includes(sort_by) ? sort_by : 'event_date';
    const safeSortDir = sort_order === 'asc' ? 'ASC' : 'DESC';
    
    const offset = (page - 1) * page_size;

    // Get total count (without pagination)
    const countSql = `SELECT COUNT(*) FROM events ${whereClause}`;
    const countRes = await query(countSql, params);
    const total = parseInt(countRes.rows[0].count);

    // Get paginated events
    const dataSql = `
      SELECT id, device_name, company_name, event_type, severity, country, source_name, event_date
      FROM events 
      ${whereClause}
      ORDER BY ${safeSortCol} ${safeSortDir}
      LIMIT $${paramCount} OFFSET $${paramCount + 1}
    `;
    const dataParams = [...params, page_size, offset];
    const dataRes = await query(dataSql, dataParams);

    res.json({
      events: dataRes.rows,
      pagination: {
        page,
        page_size,
        total,
        total_pages: Math.ceil(total / page_size)
      }
    });

  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/events/summary
 * General overview statistics
 */
router.get('/summary', async (req, res, next) => {
  try {
    const summary = await getFullReport();
    res.json(summary);
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/events/:id
 * Get single event with full details including raw JSONB data
 */
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({ error: true, message: 'Invalid ID' });
    }

    const { rows } = await query('SELECT * FROM events WHERE id = $1', [parseInt(id)]);
    if (rows.length === 0) {
      return res.status(404).json({ error: true, message: 'Event not found' });
    }

    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
});

export default router;
