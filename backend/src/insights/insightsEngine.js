import { query } from '../db/database.js';

export async function getEventsBySource() {
  const result = await query(`
    SELECT source_name as name, COUNT(*) as count 
    FROM events 
    GROUP BY source_name
  `);
  return result.rows.reduce((acc, row) => ({ ...acc, [row.name]: parseInt(row.count) }), {});
}

export async function getEventsByCountry() {
  const result = await query(`
    SELECT country as name, COUNT(*) as count 
    FROM events 
    GROUP BY country
  `);
  return result.rows.reduce((acc, row) => ({ ...acc, [row.name]: parseInt(row.count) }), {});
}

export async function getEventsByType() {
  const result = await query(`
    SELECT event_type as name, COUNT(*) as count 
    FROM events 
    GROUP BY event_type
  `);
  return result.rows.reduce((acc, row) => ({ ...acc, [row.name]: parseInt(row.count) }), {});
}

export async function getBySeverity() {
  const result = await query(`
    SELECT severity as name, COUNT(*) as count 
    FROM events 
    GROUP BY severity
  `);
  return result.rows.reduce((acc, row) => ({ ...acc, [row.name]: parseInt(row.count) }), {});
}

export async function getDailyTrend(days = 30) {
  const result = await query(`
    SELECT DATE(event_date) as date, COUNT(*) as count
    FROM events
    WHERE event_date >= NOW() - INTERVAL '${days} days'
    GROUP BY DATE(event_date)
    ORDER BY date ASC
  `);
  return {
    labels: result.rows.map(r => r.date.toISOString().split('T')[0]),
    counts: result.rows.map(r => parseInt(r.count))
  };
}

export async function getWeeklyTrend(weeks = 12) {
  const result = await query(`
    SELECT DATE_TRUNC('week', event_date) as week, COUNT(*) as count
    FROM events
    WHERE event_date >= NOW() - INTERVAL '${weeks} weeks'
    GROUP BY week 
    ORDER BY week ASC
  `);
  return {
    labels: result.rows.map(r => r.week.toISOString().split('T')[0]),
    counts: result.rows.map(r => parseInt(r.count))
  };
}

export async function getTopCompanies(n = 10) {
  const result = await query(`
    SELECT company_name as name, COUNT(*) as count 
    FROM events 
    GROUP BY company_name 
    ORDER BY count DESC 
    LIMIT $1
  `, [n]);
  return result.rows.map(r => ({ name: r.name, count: parseInt(r.count) }));
}

export async function getTopDevices(n = 10) {
  const result = await query(`
    SELECT device_name as name, COUNT(*) as count 
    FROM events 
    GROUP BY device_name 
    ORDER BY count DESC 
    LIMIT $1
  `, [n]);
  return result.rows.map(r => ({ name: r.name, count: parseInt(r.count) }));
}

export async function getRecentActivity(hours = 24) {
  const result = await query(`
    SELECT * FROM events
    WHERE created_at >= NOW() - INTERVAL '${hours} hours'
    ORDER BY created_at DESC
  `);
  return result.rows;
}

export async function getFullReport() {
  const [
    by_source, by_country, by_type, by_severity,
    daily_trends, top_companies, top_devices, totalRes
  ] = await Promise.all([
    getEventsBySource(),
    getEventsByCountry(),
    getEventsByType(),
    getBySeverity(),
    getDailyTrend(30),
    getTopCompanies(10),
    getTopDevices(10),
    query(`SELECT COUNT(*) as total FROM events`)
  ]);

  return {
    total_events: parseInt(totalRes.rows[0].total),
    by_source,
    by_country,
    by_type,
    by_severity,
    daily_trends,
    top_companies,
    top_devices,
    last_updated: new Date()
  };
}
