import { FDAIngestor } from '../ingestion/fdaIngestor.js';
import { CDSCOIngestor } from '../ingestion/cdscoIngestor.js';
import { query } from '../db/database.js';
import winston from 'winston';

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.simple()
  ),
  transports: [new winston.transports.Console()]
});

/**
 * Runs the data ingestion, normalization, and insertion pipeline.
 * @param {Array<string>} sources - Array of sources to run ('fda', 'cdsco')
 * @param {object} options - Options (dryRun: boolean)
 * @returns {object} Pipeline results
 */
export async function runPipeline(sources = ['fda', 'cdsco'], options = { dryRun: false }) {
  const results = { fda: null, cdsco: null };

  const ingestors = [];
  if (sources.includes('fda')) ingestors.push(new FDAIngestor());
  if (sources.includes('cdsco')) ingestors.push(new CDSCOIngestor());

  for (const ingestor of ingestors) {
    let runId = null;

    try {
      // 1. Insert pipeline_run row with status='running'
      if (!options.dryRun) {
        const runRes = await query(`
          INSERT INTO pipeline_runs (source, status, started_at) 
          VALUES ($1, 'running', NOW()) RETURNING id
        `, [ingestor.sourceName]);
        runId = runRes.rows[0].id;
      }

      // 2, 3, 4. Fetch, save raw, and normalize
      const records = await ingestor.run();
      const recordsFetched = records.length;
      let recordsInserted = 0;
      let recordsSkipped = 0;

      // 5. Begin PostgreSQL transaction
      if (!options.dryRun && recordsFetched > 0) {
        await query('BEGIN');
        
        try {
          // 6. Batch Insert (100 records per transaction)
          const batchSize = 100;
          for (let i = 0; i < recordsFetched; i += batchSize) {
            const batch = records.slice(i, i + batchSize);
            
            for (const rec of batch) {
              const res = await query(`
                INSERT INTO events (
                  source_id, source_name, event_type, device_name, 
                  company_name, event_date, description, severity, 
                  country, unique_hash, raw_data
                ) VALUES (
                  (SELECT id FROM sources WHERE name = $1),
                  $1, $2, $3, $4, $5, $6, $7, $8, $9, $10
                ) ON CONFLICT (unique_hash) DO NOTHING
              `, [
                rec.source_name,
                rec.event_type,
                rec.device_name,
                rec.company_name,
                rec.event_date,
                rec.description,
                rec.severity,
                rec.country,
                rec.unique_hash,
                JSON.stringify(rec.raw_data)
              ]);
              
              if (res.rowCount > 0) {
                recordsInserted++;
              } else {
                recordsSkipped++;
              }
            }
          }
          
          // 7. COMMIT transaction
          await query('COMMIT');
        } catch (dbErr) {
          await query('ROLLBACK');
          throw dbErr;
        }

        // 8. UPDATE pipeline_runs SET status='success'
        await query(`
          UPDATE pipeline_runs 
          SET status = 'success', records_fetched = $1, records_inserted = $2, 
              records_skipped = $3, completed_at = NOW() 
          WHERE id = $4
        `, [recordsFetched, recordsInserted, recordsSkipped, runId]);

        // 9. UPDATE sources SET last_fetched_at=NOW()
        await query(`
          UPDATE sources SET last_fetched_at = NOW(), total_records = total_records + $1
          WHERE name = $2
        `, [recordsInserted, ingestor.sourceName]);
      }

      // 10. Log summary
      logger.info(`[${ingestor.sourceName}] Pipeline completed. Fetched: ${recordsFetched}, Inserted: ${recordsInserted}, Skipped: ${recordsSkipped}`);
      
      results[ingestor.sourceName.toLowerCase()] = {
        fetched: recordsFetched,
        inserted: recordsInserted,
        skipped: recordsSkipped,
        status: 'success'
      };

    } catch (err) {
      logger.error(`[${ingestor.sourceName}] Pipeline failed: ${err.message}`);
      
      if (!options.dryRun && runId) {
        await query(`
          UPDATE pipeline_runs 
          SET status = 'failed', error_message = $1, completed_at = NOW() 
          WHERE id = $2
        `, [err.message, runId]);
      }
      
      results[ingestor.sourceName.toLowerCase()] = {
        status: 'failed',
        error: err.message
      };
    }
  }

  return { results };
}

// Support being run directly via CLI (e.g. npm run pipeline)
if (process.argv[1] && process.argv[1].endsWith('pipeline.js') && !process.argv[1].includes('scheduler')) {
  const dryRun = process.argv.includes('--dry-run');
  runPipeline(['fda', 'cdsco'], { dryRun })
    .then(res => {
      console.log('Manual Pipeline Execution Completed:\n', res.results);
      process.exit(0);
    })
    .catch(console.error);
}
