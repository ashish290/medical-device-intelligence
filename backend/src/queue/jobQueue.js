import crypto from 'crypto';

/**
 * Simple in-memory queue class simulating Bull + Redis.
 * Production: replace with Bull + Redis
 */
class JobQueue {
  constructor() {
    this.jobs = new Map();
    this.isProcessing = false;
  }

  /**
   * Add a new job to the queue.
   * @param {string} type 
   * @param {object} payload 
   * @returns {object} Job wrapper
   */
  enqueue(type, payload = {}) {
    const jobId = crypto.randomUUID();
    const job = {
      id: jobId,
      type,
      payload,
      status: 'pending',
      createdAt: new Date(),
      completedAt: null,
      error: null
    };
    this.jobs.set(jobId, job);
    return { jobId, status: 'pending' };
  }

  /**
   * Get a job by ID.
   * @param {string} jobId 
   * @returns {object|null}
   */
  getJob(jobId) {
    return this.jobs.get(jobId) || null;
  }

  /**
   * Get all jobs.
   * @returns {Array} List of all jobs
   */
  getAll() {
    return Array.from(this.jobs.values()).sort((a, b) => b.createdAt - a.createdAt);
  }

  /**
   * Process pending jobs one by one.
   * @param {Function} handler - The async function to execute for each job.
   */
  async process(handler) {
    if (this.isProcessing) return;
    this.isProcessing = true;

    try {
      const pendingJobs = Array.from(this.jobs.values()).filter(j => j.status === 'pending');
      
      for (const job of pendingJobs) {
        job.status = 'running';
        try {
          await handler(job);
          job.status = 'completed';
        } catch (e) {
          job.status = 'failed';
          job.error = e.message;
        } finally {
          job.completedAt = new Date();
        }
      }
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Get all pending jobs.
   * @returns {Array} List of pending jobs
   */
  getPending() {
    return Array.from(this.jobs.values()).filter(j => j.status === 'pending');
  }
}

// Export singleton instance
export const jobQueue = new JobQueue();
