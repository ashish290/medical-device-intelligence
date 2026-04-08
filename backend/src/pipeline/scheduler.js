import cron from 'node-cron';
import { runPipeline } from './pipeline.js';
import winston from 'winston';
import dotenv from 'dotenv';
dotenv.config();

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.simple()
  ),
  transports: [new winston.transports.Console()]
});

let isRunning = false;
const schedule = process.env.PIPELINE_SCHEDULE || '0 0 * * *'; // Default: midnight daily

export async function triggerNow() {
  if (isRunning) {
    logger.warn('Pipeline trigger ignored: already running');
    return { status: 'ignored', reason: 'already_running' };
  }
  
  isRunning = true;
  logger.info(`Pipeline execution started at ${new Date().toISOString()}`);
  
  try {
    const results = await runPipeline(['fda', 'cdsco'], { dryRun: false });
    logger.info(`Pipeline execution completed at ${new Date().toISOString()}`);
    return { status: 'success', results };
  } catch (error) {
    logger.error(`Pipeline execution failed: ${error.message}`);
    return { status: 'failed', error: error.message };
  } finally {
    isRunning = false;
  }
}

// Start cron scheduler if run directly
if (process.argv[1] && process.argv[1].endsWith('scheduler.js')) {
  logger.info(`Starting pipeline scheduler with cron: ${schedule}`);
  
  cron.schedule(schedule, () => {
    logger.info('Cron triggered pipeline execution');
    triggerNow();
  });
}
