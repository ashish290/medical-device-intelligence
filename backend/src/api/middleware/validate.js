import { z } from 'zod';

/**
 * Middleware factory for validating query parameters or request body 
 * against a Zod schema.
 * 
 * @param {z.ZodSchema} schema The schema to validate against
 * @param {'query'|'body'} source The request property to validate
 */
export const validate = (schema, source = 'query') => {
  return (req, res, next) => {
    try {
      const parsed = schema.parse(req[source]);
      // Override the original property with the parsed (and potentially coerced) values
      req[source] = parsed;
      next();
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(422).json({
          error: true,
          status: 422,
          message: 'Validation failed',
          details: err.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message
          }))
        });
      }
      next(err);
    }
  };
};

/**
 * Shared schemas for reuse across routes
 */
export const schemas = {
  // Common pagination and sorting params
  paginationOptions: z.object({
    page: z.coerce.number().int().min(1).default(1),
    page_size: z.coerce.number().int().min(1).max(100).default(20),
    sort_by: z.enum(['event_date', 'company_name', 'device_name']).default('event_date'),
    sort_order: z.enum(['asc', 'desc']).default('desc'),
  }),
  
  // Event filters
  eventFilters: z.object({
    start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be YYYY-MM-DD').optional().nullable(),
    end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be YYYY-MM-DD').optional().nullable(),
    company_name: z.string().optional().nullable(),
    device_name: z.string().optional().nullable(),
    event_type: z.enum(['recall', 'adverse_event', 'safety_alert', '']).optional().nullable().transform(v => v === '' ? null : v),
    country: z.string().optional().nullable(),
    source: z.enum(['USFDA', 'CDSCO', '']).optional().nullable().transform(v => v === '' ? null : v),
    severity: z.enum(['high', 'medium', 'low', 'unknown', '']).optional().nullable().transform(v => v === '' ? null : v)
  })
};
