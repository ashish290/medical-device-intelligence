import { BaseIngestor } from './baseIngestor.js';
import { normalizeRecord } from '../normalization/normalizer.js';
import dotenv from 'dotenv';
dotenv.config();

const limit = 100;
const FDA_BASE = process.env.FDA_API_BASE || 'https://api.fda.gov/device';

export class FDAIngestor extends BaseIngestor {
  constructor() {
    super('USFDA');
  }

  async run() {
    this.logger.info('Starting FDA ingestion...');
    const results = [];
    let rawDataAggregated = {
      recalls: [],
      events: [],
      enforcements: []
    };

    // 1. Recalls
    try {
      const recallData = await this.fetchWithRetry(`${FDA_BASE}/recall.json?limit=${limit}`);
      rawDataAggregated.recalls = recallData.results || [];
      results.push(...this.normalize(rawDataAggregated.recalls, 'recall'));
    } catch (e) {
      this.logger.error(`FDA Recall fetch failed: ${e.message}`);
    }

    // 2. Events
    try {
      const eventData = await this.fetchWithRetry(`${FDA_BASE}/event.json?limit=${limit}`);
      rawDataAggregated.events = eventData.results || [];
      results.push(...this.normalize(rawDataAggregated.events, 'adverse_event'));
    } catch (e) {
      this.logger.error(`FDA Event fetch failed: ${e.message}`);
    }

    // 3. Enforcements
    try {
      const enforceData = await this.fetchWithRetry(`${FDA_BASE}/enforcement.json?limit=${limit}`);
      rawDataAggregated.enforcements = enforceData.results || [];
      results.push(...this.normalize(rawDataAggregated.enforcements, 'safety_alert'));
    } catch (e) {
      this.logger.error(`FDA Enforcement fetch failed: ${e.message}`);
    }

    // Save aggregated raw data
    await this.saveRawData(rawDataAggregated);

    this.logger.info(`FDA ingestion complete. Found ${results.length} records.`);
    return results;
  }

  normalize(records, eventType) {
    const normalized = [];
    for (const record of records) {
      try {
        let deviceName = record.device?.[0]?.generic_name || record.product_description || 'Unknown Device';
        let companyName = record.recalling_firm || record.manufacturer_d_name || 'Unknown Company';
        let eventDateStr = record.date_created || record.recall_initiation_date || record.report_date || '';
        
        let eventDate = new Date();
        if (eventDateStr && eventDateStr.length === 8) {
          // FDA dates are often YYYYMMDD
          const year = eventDateStr.substring(0,4);
          const month = eventDateStr.substring(4,6);
          const day = eventDateStr.substring(6,8);
          eventDate = new Date(`${year}-${month}-${day}`);
        } else if (eventDateStr) {
          eventDate = new Date(eventDateStr);
        }
        
        let description = record.reason_for_recall || record.event_description || record.mdr_text?.[0]?.text || '';
        
        if (isNaN(eventDate.getTime())) {
          eventDate = new Date();
        }

        const normEvent = normalizeRecord({
          ...record,
          mapped_device_name: deviceName,
          mapped_company_name: companyName,
          mapped_event_date: eventDate.toISOString().split('T')[0],
          mapped_description: description,
          mapped_event_type: eventType,
          mapped_country: 'USA'
        }, 'USFDA');
        
        normalized.push(normEvent);
      } catch (e) {
        this.logger.warn(`Failed to normalize FDA record: ${e.message}`);
      }
    }
    return normalized;
  }
}
