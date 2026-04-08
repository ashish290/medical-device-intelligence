import crypto from 'crypto';

/**
 * Computes a SHA256 hash to act as a unique identifier for the record.
 * @param {string} source 
 * @param {string} deviceName 
 * @param {string} companyName 
 * @param {string} eventDate 
 * @param {string} eventType 
 * @returns {string} SHA256 Hash
 */
export function computeHash(source, deviceName, companyName, eventDate, eventType) {
  const str = `${source}|${deviceName}|${companyName}|${eventDate}|${eventType}`;
  return crypto.createHash('sha256').update(str).digest('hex');
}

/**
 * Auto-classifies severity based on description text.
 * @param {string} description 
 * @returns {string}
 */
export function classifySeverity(description) {
  if (!description) return 'unknown';
  const descLower = description.toLowerCase();
  
  if (descLower.match(/(death|fatal|serious injury|life-threatening|hospitalization|permanent damage|urgent)/)) {
    return 'high';
  }
  if (descLower.match(/(injury|malfunction|failure|defect|risk|adverse|complication|infection)/)) {
    return 'medium';
  }
  if (descLower.match(/(minor|cosmetic|labeling|packaging|administrative)/)) {
    return 'low';
  }
  return 'unknown';
}

/**
 * Normalizes a raw event record.
 * @param {object} record 
 * @param {string} source 
 * @returns {object} Normalized Event
 */
export function normalizeRecord(record, source) {
  const {
    mapped_device_name,
    mapped_company_name,
    mapped_event_date,
    mapped_description,
    mapped_event_type,
    mapped_country
  } = record;

  const severity = classifySeverity(mapped_description);
  
  const hash = computeHash(
    source, 
    mapped_device_name, 
    mapped_company_name, 
    mapped_event_date, 
    mapped_event_type
  );

  return {
    source_name: source,
    device_name: mapped_device_name,
    company_name: mapped_company_name,
    event_date: mapped_event_date,
    event_type: mapped_event_type,
    country: mapped_country,
    description: mapped_description,
    severity: severity,
    unique_hash: hash,
    raw_data: record
  };
}
