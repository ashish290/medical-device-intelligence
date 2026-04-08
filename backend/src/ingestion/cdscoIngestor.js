import { BaseIngestor } from './baseIngestor.js';
import { normalizeRecord } from '../normalization/normalizer.js';

const devices = [
  "Cardiac Stent", "Mechanical Ventilator", "Infusion Pump",
  "Blood Glucose Monitor", "Pacemaker", "Defibrillator",
  "MRI Machine", "Surgical Robot", "Hearing Aid",
  "Orthopedic Implant", "Dialysis Machine", "Pulse Oximeter",
  "CT Scanner", "Ultrasound Machine", "ECG Monitor"
];

const companies = [
  "Skanray Technologies", "Trivitron Healthcare",
  "BPL Medical Technologies", "Medtronic India",
  "Siemens Healthineers India", "Philips India",
  "Wipro GE Healthcare", "HLL Lifecare",
  "Polymed Medical Devices", "Meril Life Sciences",
  "Opto Circuits India", "Niramai Health Analytix",
  "Innaccel Technologies", "Perfint Healthcare"
];

const eventTypes = ['recall', 'adverse_event', 'safety_alert'];

export class CDSCOIngestor extends BaseIngestor {
  constructor() {
    super('CDSCO');
  }

  async run() {
    this.logger.info('Starting CDSCO (mocked) ingestion...');
    
    // Generate 200 mock records
    const rawData = [];
    for (let i = 0; i < 200; i++) {
        const typeIndex = i < 60 ? 0 : i < 140 ? 1 : 2; 
        const date = new Date(Date.now() - Math.floor(Math.random() * 365 * 24 * 60 * 60 * 1000));
        
        rawData.push({
            mock_id: `IND-CDSCO-${1000 + i}`,
            product_category: "Medical Device",
            generic_name: devices[Math.floor(Math.random() * devices.length)],
            manufacturer: companies[Math.floor(Math.random() * companies.length)],
            event_date: date.toISOString(),
            event_type: eventTypes[typeIndex],
            details: `Simulated regulatory event report referencing potential complications with ${devices[Math.floor(Math.random() * devices.length)]}.`
        });
    }

    await this.saveRawData(rawData);

    const results = this.normalize(rawData);
    this.logger.info(`CDSCO ingestion complete. Found ${results.length} records.`);
    return results;
  }

  normalize(records) {
    const normalized = [];
    for (const record of records) {
      try {
        const normEvent = normalizeRecord({
          ...record,
          mapped_device_name: record.generic_name,
          mapped_company_name: record.manufacturer,
          mapped_event_date: record.event_date.split('T')[0],
          mapped_description: record.details,
          mapped_event_type: record.event_type,
          mapped_country: 'India'
        }, 'CDSCO');
        normalized.push(normEvent);
      } catch (e) {
        this.logger.warn(`Failed to normalize CDSCO record: ${e.message}`);
      }
    }
    return normalized;
  }
}
