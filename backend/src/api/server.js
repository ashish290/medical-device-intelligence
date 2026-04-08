import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import chalk from 'chalk';
import winston from 'winston';

import { requestLogger } from './middleware/requestLogger.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { query } from '../db/database.js';

// Import Routes
import eventsRoutes from './routes/events.js';
import sourcesRoutes from './routes/sources.js';
import insightsRoutes from './routes/insights.js';
import pipelineRoutes from './routes/pipeline.js';
import nlQueryRoutes from './routes/nlQuery.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.simple()
  ),
  transports: [new winston.transports.Console()]
});

// Security & Utility Middleware
app.use(helmet());
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());
app.use(requestLogger);

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 200, // Limit each IP to 200 requests per `window` (here, per 15 minutes).
  standardHeaders: 'draft-7', // draft-6: `RateLimit-*` headers; draft-7: combined `RateLimit` header
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
});
app.use('/api', limiter);

// Mount Routes
app.use('/api/events', eventsRoutes);
// Important: Specific route /api/events/nl-query must be mounted first or explicitly inside events router
// BUT we mounted it as a separate router from the spec:
app.use('/api/events/nl-query', nlQueryRoutes);
app.use('/api/sources', sourcesRoutes);
app.use('/api/insights', insightsRoutes);
app.use('/api/pipeline', pipelineRoutes);

// Health Endpoint
app.get('/api/health', async (req, res) => {
  let dbStatus = false;
  let eventCount = 0;
  
  try {
    const { rows } = await query('SELECT COUNT(*) as count FROM events');
    dbStatus = true;
    eventCount = parseInt(rows[0].count);
  } catch(e) {
    logger.error('Health check DB error: ' + e.message);
  }

  res.json({
    status: 'healthy',
    uptime: process.uptime(),
    database: { connected: dbStatus, events: eventCount },
    timestamp: new Date().toISOString()
  });
});

// 404 & Error Handling
app.use(notFoundHandler);
app.use(errorHandler);

// Start Server
app.listen(PORT, () => {
  console.log(chalk.blue('\n ═══════════════════════════════════════════════════════'));
  console.log(chalk.bold.white('   Medical Device Intelligence - API Backend'));
  console.log(chalk.blue(' ═══════════════════════════════════════════════════════'));
  console.log(`   ${chalk.green('▶')} Server running on  ${chalk.cyan(`http://localhost:${PORT}`)}`);
  console.log(`   ${chalk.green('▶')} Environment:       ${chalk.yellow(process.env.NODE_ENV || 'development')}`);
  console.log(`   ${chalk.green('▶')} Health Check:      ${chalk.cyan(`http://localhost:${PORT}/api/health`)}`);
  console.log(chalk.blue(' ═══════════════════════════════════════════════════════\n'));
});
