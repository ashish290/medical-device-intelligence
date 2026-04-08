import { Command } from 'commander';
import chalk from 'chalk';
import dotenv from 'dotenv';
import { query } from './db/database.js';
import { runPipeline } from './pipeline/pipeline.js';
import { 
  getFullReport, 
  getDailyTrend, 
  getTopCompanies, 
  getTopDevices,
  getBySeverity 
} from './insights/insightsEngine.js';
import { executeNLQuery } from './nlQuery/nlQueryEngine.js';

dotenv.config();

const program = new Command();

program
  .name('mdis')
  .description('Medical Device Intelligence System — CLI')
  .version('1.0.0');

// Pipeline Command
const pipelineCmd = program
  .command('pipeline')
  .description('Pipeline management');

pipelineCmd
  .command('run')
  .description('Run the data pipeline')
  .option('--source <source>', 'Run for specific source (fda|cdsco)')
  .option('--dry-run', 'Simulate without inserting')
  .action(async (opts) => {
    const sources = opts.source ? [opts.source] : ['fda', 'cdsco'];
    console.log(chalk.blue(`\n  Running pipeline for: ${sources.join(', ')}${opts.dryRun ? ' (DRY RUN)' : ''}\n`));
    try {
      const result = await runPipeline(sources, { dryRun: opts.dryRun });
      console.log(chalk.green('\n  Pipeline completed!\n'));
      console.table(Object.values(result.results));
      process.exit(0);
    } catch (err) {
      console.error(chalk.red(`\n  Pipeline failed: ${err.message}\n`));
      process.exit(1);
    }
  });

// Summary Command
program
  .command('summary')
  .description('Show full event summary')
  .action(async () => {
    try {
      const summary = await getFullReport();
      console.log(chalk.blue('\n  ═══════════════════════════════════════'));
      console.log(chalk.blue('  Medical Device Intelligence — Summary'));
      console.log(chalk.blue('  ═══════════════════════════════════════\n'));
      console.log(`  ${chalk.bold('Total Events:')} ${chalk.green(summary.total_events)}`);
      
      console.log(`\n  ${chalk.bold('By Source:')}`);
      Object.entries(summary.by_source).forEach(([k, v]) => console.log(`    ${k.padEnd(10)}: ${chalk.cyan(v)}`));
      
      console.log(`\n  ${chalk.bold('By Type:')}`);
      Object.entries(summary.by_type).forEach(([k, v]) => console.log(`    ${k.padEnd(15)}: ${chalk.cyan(v)}`));
      
      console.log(`\n  ${chalk.bold('By Country:')}`);
      Object.entries(summary.by_country).forEach(([k, v]) => console.log(`    ${k.padEnd(10)}: ${chalk.cyan(v)}`));

      console.log(`\n  ${chalk.bold('Top Manufacturers:')}`);
      summary.top_companies.slice(0, 5).forEach((c, i) => console.log(`    ${i+1}. ${c.name.padEnd(30)} (${chalk.yellow(c.count)})`));
      
      console.log(`\n  ${chalk.gray(`Last updated: ${summary.last_updated}`)}\n`);
      process.exit(0);
    } catch (e) {
      console.error(chalk.red('Error: ' + e.message));
      process.exit(1);
    }
  });

// Search Command (Manual Filtering)
program
  .command('events')
  .description('Search and filter event database')
  .option('--company <name>', 'Filter by company name')
  .option('--device <name>', 'Filter by device name')
  .option('--type <recall|adverse_event|safety_alert>', 'Filter by event type')
  .option('--country <name>', 'Filter by country')
  .option('--source <USFDA|CDSCO>', 'Filter by source authority')
  .option('--severity <high|medium|low|unknown>', 'Filter by severity')
  .option('--limit <number>', 'Number of results', 20)
  .action(async (opts) => {
    console.log(chalk.blue(`\n  Searching database...`));
    
    const conditions = [];
    const params = [];
    let paramCount = 1;

    if (opts.type) { conditions.push(`event_type = $${paramCount++}`); params.push(opts.type); }
    if (opts.country) { conditions.push(`country = $${paramCount++}`); params.push(opts.country); }
    if (opts.source) { conditions.push(`source_name = $${paramCount++}`); params.push(opts.source); }
    if (opts.severity) { conditions.push(`severity = $${paramCount++}`); params.push(opts.severity); }
    if (opts.company) { conditions.push(`company_name ILIKE $${paramCount++}`); params.push(`%${opts.company}%`); }
    if (opts.device) { conditions.push(`device_name ILIKE $${paramCount++}`); params.push(`%${opts.device}%`); }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const sql = `
      SELECT id, device_name, company_name, event_type, severity, country, source_name, event_date
      FROM events 
      ${whereClause}
      ORDER BY event_date DESC
      LIMIT $${paramCount}
    `;
    params.push(opts.limit);

    try {
      const res = await query(sql, params);
      if (res.rows.length === 0) {
        console.log(chalk.yellow('\n  No events found matching those filters.\n'));
      } else {
        console.log(chalk.green(`\n  Found ${res.rows.length} events:\n`));
        console.table(res.rows.map(e => ({
          ID: e.id,
          Device: e.device_name?.substring(0, 30),
          Company: e.company_name?.substring(0, 20),
          Type: e.event_type,
          Severity: e.severity,
          Date: e.event_date ? new Date(e.event_date).toISOString().split('T')[0] : ''
        })));
      }
      process.exit(0);
    } catch (e) {
      console.error(chalk.red(`\n  Search failed: ${e.message}\n`));
      process.exit(1);
    }
  });

// Insights Command
const insightsCmd = program
  .command('insights')
  .description('Analytical deep-dives');

insightsCmd
  .command('top-companies')
  .option('--limit <n>', 'Number of companies', 10)
  .action(async (opts) => {
    const data = await getTopCompanies(opts.limit);
    console.log(chalk.bold.blue('\n  Top Manufacturers by Event Count:'));
    console.table(data);
    process.exit(0);
  });

insightsCmd
  .command('top-devices')
  .option('--limit <n>', 'Number of devices', 10)
  .action(async (opts) => {
    const data = await getTopDevices(opts.limit);
    console.log(chalk.bold.blue('\n  Top Devices by Event Count:'));
    console.table(data);
    process.exit(0);
  });

insightsCmd
  .command('trends')
  .option('--days <n>', 'Lookback period', 30)
  .action(async (opts) => {
    const data = await getDailyTrend(opts.days);
    console.log(chalk.bold.blue(`\n  Event Trends (Last ${opts.days} days):`));
    data.labels.forEach((l, i) => {
      const bar = '█'.repeat(Math.min(data.counts[i], 50));
      console.log(`  ${l}: ${bar} (${data.counts[i]})`);
    });
    process.exit(0);
  });

// Ask (Natural Language Query) - Bonus Feature
program
  .command('ask <query...>')
  .description('Natural language query (requires ANTHROPIC_API_KEY)')
  .action(async (queryParts) => {
    const queryStr = queryParts.join(' ');
    console.log(chalk.blue(`\n  Analyzing: "${queryStr}"...\n`));
    try {
      const res = await executeNLQuery(queryStr);
      console.log(chalk.gray('  Parsed filters:'), JSON.stringify(res.understood_as, null, 2));
      
      if (res.events && res.events.length > 0) {
        console.log(chalk.green(`\n  Found ${res.events.length} events:\n`));
        console.table(res.events.map(e => ({
          ID: e.id,
          Device: e.device_name?.substring(0, 30),
          Company: e.company_name?.substring(0, 20),
          Type: e.event_type,
          Severity: e.severity,
          Date: e.event_date ? new Date(e.event_date).toISOString().split('T')[0] : ''
        })));
      } else {
        console.log(chalk.yellow('  No events found.\n'));
      }
      process.exit(0);
    } catch (e) {
      console.error(chalk.red(`\n  Query failed: ${e.message}\n`));
      process.exit(1);
    }
  });

program.parse();
