import axios from 'axios';
import fs from 'fs';
import path from 'path';
import winston from 'winston';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.simple()
  ),
  transports: [new winston.transports.Console()]
});

export class BaseIngestor {
  constructor(sourceName) {
    this.sourceName = sourceName;
    this.rawDir = path.join(__dirname, '../../data/raw');
    this.logger = logger;
  }

  /**
   * Fetch data with exponential backoff retry logic.
   * @param {string} url - The URL to fetch.
   * @param {number} retries - Number of retry attempts.
   * @returns {Promise<any>}
   */
  async fetchWithRetry(url, retries = 3) {
    let attempt = 0;
    while (attempt < retries) {
      try {
        this.logger.info(`[${this.sourceName}] Fetching ${url} (attempt ${attempt + 1}/${retries})`);
        const response = await axios.get(url);
        return response.data;
      } catch (error) {
        attempt++;
        this.logger.warn(`[${this.sourceName}] Fetch failed. Error: ${error.message}`);
        if (attempt >= retries) {
          this.logger.error(`[${this.sourceName}] All retries failed for ${url}`);
          throw error;
        }
        // Exponential backoff: 1s, 2s, 4s...
        const delay = Math.pow(2, attempt - 1) * 1000;
        await new Promise(res => setTimeout(res, delay));
      }
    }
  }

  /**
   * Save raw response to disk.
   * @param {any} data - JSON data to save.
   * @returns {string} - The path of the saved file.
   */
  async saveRawData(data) {
    if (!fs.existsSync(this.rawDir)) {
      fs.mkdirSync(this.rawDir, { recursive: true });
    }
    const timestamp = Date.now();
    const filename = `${this.sourceName}_${timestamp}.json`;
    const filePath = path.join(this.rawDir, filename);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
    this.logger.info(`[${this.sourceName}] Raw data saved to ${filename}`);
    return filePath;
  }

  /**
   * Abstract method to normalize records. Must be implemented by subclasses.
   */
  normalize(records) {
    throw new Error('normalize() must be implemented by subclass');
  }

  /**
   * Main execution method. Must be implemented by subclasses.
   */
  async run() {
    throw new Error('run() must be implemented by subclass');
  }
}
