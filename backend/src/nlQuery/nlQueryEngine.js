import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';
import { query } from '../db/database.js';
import winston from 'winston';

dotenv.config();

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.simple()
  ),
  transports: [new winston.transports.Console()]
});

let anthropic = null;
if (process.env.ANTHROPIC_API_KEY && process.env.ANTHROPIC_API_KEY !== 'your_key_here') {
  anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });
}

function getSystemPrompt() {
  const today = new Date().toISOString().split('T')[0];
  return `You are a query parser for a medical device events database.
Available fields: source_name, country, event_type, device_name,
company_name, event_date, severity.

Event types: recall, adverse_event, safety_alert
Sources: USFDA, CDSCO
Countries: USA, India
Severities: high, medium, low, unknown

Convert the user query to ONLY this JSON (no explanation, no markdown):
{
  "start_date": "YYYY-MM-DD or null",
  "end_date": "YYYY-MM-DD or null",
  "source": "USFDA or CDSCO or null",
  "country": "string or null",
  "event_type": "recall or adverse_event or safety_alert or null",
  "company_name": "string or null",
  "device_name": "string or null",
  "severity": "high or medium or low or null",
  "limit": "number default 20"
}
Today's date: ${today}`;
}

export async function parseNLQuery(userQuery) {
  if (!anthropic) {
    throw new Error('Anthropic API key is missing or not configured');
  }

  try {
    const response = await anthropic.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 1024,
      system: getSystemPrompt(),
      messages: [{ role: "user", content: userQuery }]
    });

    const content = response.content[0].text.trim();
    // In case the model adds markdown block like ```json
    const cleanContent = content.replace(/```json/g, '').replace(/```/g, '').trim();
    const filters = JSON.parse(cleanContent);
    
    return { filters, rawResponse: content };
  } catch (error) {
    logger.error(`Failed to parse NL query: ${error.message}`);
    throw new Error('Could not understand the query format: ' + error.message);
  }
}

export async function executeNLQuery(userQuery) {
  const { filters } = await parseNLQuery(userQuery);
  
  const conditions = [];
  const params = [];
  let paramCount = 1;

  if (filters.start_date) { conditions.push(`event_date >= $${paramCount++}`); params.push(filters.start_date); }
  if (filters.end_date) { conditions.push(`event_date <= $${paramCount++}`); params.push(filters.end_date); }
  if (filters.source) { conditions.push(`source_name = $${paramCount++}`); params.push(filters.source); }
  if (filters.country) { conditions.push(`country = $${paramCount++}`); params.push(filters.country); }
  if (filters.event_type) { conditions.push(`event_type = $${paramCount++}`); params.push(filters.event_type); }
  if (filters.company_name) { conditions.push(`company_name ILIKE $${paramCount++}`); params.push(`%${filters.company_name}%`); }
  if (filters.device_name) { conditions.push(`device_name ILIKE $${paramCount++}`); params.push(`%${filters.device_name}%`); }
  if (filters.severity) { conditions.push(`severity = $${paramCount++}`); params.push(filters.severity); }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const limit = filters.limit ? parseInt(filters.limit) : 20;

  params.push(limit); // limit will always be the last parameter ($paramCount)
  
  const sql = `
    SELECT id, device_name, company_name, event_type, severity, country, source_name, event_date
    FROM events 
    ${whereClause} 
    ORDER BY event_date DESC 
    LIMIT $${paramCount}
  `;

  try {
    const res = await query(sql, params);
    return { 
      query: userQuery, 
      understood_as: filters, 
      events: res.rows, 
      total: res.rows.length 
    };
  } catch (dbErr) {
    logger.error(`Database error during NL query: ${dbErr.message}`);
    throw dbErr;
  }
}
