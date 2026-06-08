/**
 * scheduler.js – Cron jobs that run on a schedule.
 * Current jobs:
 *   - Midnight daily: increment day_number and generate next-day tasks for all active deals.
 *
 * To add a new cron job: add a new cron.schedule() call below.
 */

const cron = require('node-cron');
const { advanceAllDeals } = require('./workflowEngine');

function startScheduler() {
  // Run at midnight every day (server time)
  cron.schedule('0 0 * * *', async () => {
    console.log('[Scheduler] Running midnight day advance...');
    try {
      const results = await advanceAllDeals();
      console.log('[Scheduler] Day advance complete:', results);
    } catch (err) {
      console.error('[Scheduler] Day advance failed:', err.message);
    }
  });

  console.log('[Scheduler] Cron jobs registered.');
}

module.exports = { startScheduler };
