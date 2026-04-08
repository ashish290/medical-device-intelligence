import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import chalk from 'chalk';
import { query } from './database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function init() {
  try {
    console.log(chalk.blue('Starting PostgreSQL database initialization...'));
    
    // Read schema.sql
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf-8');

    // Execute schema
    await query(schema);
    console.log(chalk.green('✅ Schema executed successfully.'));

    // Seed sources
    const seedSourcesQuery = `
      INSERT INTO sources (name, country, url) VALUES
        ('USFDA', 'USA', 'https://api.fda.gov/device'),
        ('CDSCO', 'India', 'https://cdsco.gov.in')
      ON CONFLICT (name) DO NOTHING;
    `;
    await query(seedSourcesQuery);
    console.log(chalk.green('✅ Sources seeded successfully.'));

    console.log(chalk.blue('Database initialization complete.'));
    process.exit(0);
  } catch (error) {
    console.error(chalk.red('❌ Database initialization failed:'), error);
    process.exit(1);
  }
}

init();
