/**
 * Global error handler middleware
 */
export const errorHandler = (err, req, res, next) => {
  // Console log error strictly for debugging
  console.error('[Error Handler]', err);

  const status = err.status || 500;
  let message = err.message || 'Internal Server Error';

  // Map common PostgreSQL error codes to friendly messages
  if (err.code) {
    switch (err.code) {
      case '23505': // unique_violation
        message = 'A duplicate record already exists.';
        break;
      case '23503': // foreign_key_violation
        message = 'A referenced record was not found.';
        break;
      case '22P02': // invalid_text_representation
        message = 'Invalid data provided to database.';
        break;
      case '42P01': // undefined_table
        message = 'Database schema issue: table is missing.';
        break;
      default:
        // Expose general database errors only in development
        if (process.env.NODE_ENV === 'development') {
          message = `Database Error: ${err.message}`;
        } else {
          message = 'A database error occurred.';
        }
    }
  }

  res.status(status).json({
    error: true,
    status: status,
    message: message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
};

/**
 * 404 handler for unknown routes
 */
export const notFoundHandler = (req, res, next) => {
  res.status(404).json({
    error: true,
    status: 404,
    message: 'API route not found'
  });
};
