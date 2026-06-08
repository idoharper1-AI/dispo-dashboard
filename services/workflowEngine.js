/**
 * workflowEngine.js – All daily workflow priority logic lives here.
 * To change task order:         edit /config/workflowRules.js
 * To add a new task type:       add it to /config/taskTypes.js and /config/workflowRules.js
 * To change blocking behavior:  edit BLOCKING_ENABLED in /config/workflowRules.js
 *
 * This service is called by:
 *   - scheduler.js  (midnight day increment + task generation)
 *   - dealController (when a new deal is created)
 *   - taskController (when task status changes to unlock next)
 */

const { WORKFLOW_RULES, BLOCKING_ENABLED } = require('../config/workflowRules');
const { TASK_TYPE_MAP } = require('../config/taskTypes');
const pool = require('../models/db');

/**
 * Returns the ordered task type list for a given day number.
 */
function getTaskOrderForDay(dayNumber) {
  return dayNumber === 1 ? WORKFLOW_RULES.day1 : WORKFLOW_RULES.day2plus;
}

/**
 * Generates today's tasks for a deal based on its day_number.
 * Skips task types that already have a task record for today.
 * Sets is_locked = true for all tasks except the first one.
 */
async function generateTasksForDeal(dealId, dayNumber) {
  const taskOrder = getTaskOrderForDay(dayNumber);
  const today = new Date().toISOString().split('T')[0];

  // Find which task types already exist for today
  const { rows: existing } = await pool.query(
    `SELECT task_type FROM tasks WHERE deal_id = $1 AND assigned_date = $2`,
    [dealId, today]
  );
  const existingTypes = new Set(existing.map(r => r.task_type));

  const toCreate = taskOrder.filter(t => !existingTypes.has(t));
  if (!toCreate.length) return [];

  const created = [];
  for (let i = 0; i < toCreate.length; i++) {
    const taskType = toCreate[i];
    const isLocked = BLOCKING_ENABLED && i > 0;
    const priority = i + 1;

    const { rows } = await pool.query(
      `INSERT INTO tasks (deal_id, task_type, assigned_date, priority_order, status, is_locked)
       VALUES ($1,$2,$3,$4,'pending',$5) RETURNING *`,
      [dealId, taskType, today, priority, isLocked]
    );
    created.push(rows[0]);
  }
  return created;
}

/**
 * Called when a task is marked done. Unlocks the next pending task for that deal (same day).
 * Respects manager_override: if next task already has manager_override=true, it's already unlocked.
 */
async function unlockNextTask(completedTaskId) {
  if (!BLOCKING_ENABLED) return;

  const { rows: [completed] } = await pool.query(
    `SELECT * FROM tasks WHERE id = $1`, [completedTaskId]
  );
  if (!completed) return;

  // Find next locked task for this deal on same date, ordered by priority
  const { rows: [next] } = await pool.query(
    `SELECT * FROM tasks
     WHERE deal_id = $1 AND assigned_date = $2 AND is_locked = true AND status = 'pending'
     ORDER BY priority_order ASC LIMIT 1`,
    [completed.deal_id, completed.assigned_date]
  );

  if (next) {
    await pool.query(
      `UPDATE tasks SET is_locked = false, updated_at = NOW() WHERE id = $1`,
      [next.id]
    );
  }
}

/**
 * Reorders tasks for a deal. Called by manager drag-and-drop.
 * taskIds is an ordered array of task IDs representing the new priority order.
 * Re-evaluates which tasks should be locked based on new order.
 */
async function reorderTasks(dealId, taskIds) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    for (let i = 0; i < taskIds.length; i++) {
      await client.query(
        `UPDATE tasks SET priority_order = $1, updated_at = NOW() WHERE id = $2 AND deal_id = $3`,
        [i + 1, taskIds[i], dealId]
      );
    }

    // Re-evaluate locks: first non-done task is unlocked, rest are locked
    // (unless manager_override is true on a task)
    const { rows: tasks } = await client.query(
      `SELECT * FROM tasks WHERE deal_id = $1 AND assigned_date = CURRENT_DATE
       ORDER BY priority_order ASC`,
      [dealId]
    );

    let foundFirstPending = false;
    for (const task of tasks) {
      if (task.manager_override) continue; // manager-unlocked tasks stay unlocked
      if (task.status === 'done') continue;

      if (!foundFirstPending) {
        foundFirstPending = true;
        await client.query(`UPDATE tasks SET is_locked = false WHERE id = $1`, [task.id]);
      } else {
        await client.query(`UPDATE tasks SET is_locked = true WHERE id = $1`, [task.id]);
      }
    }

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

/**
 * Increments day_number for all active deals and generates new tasks.
 * Called by scheduler.js at midnight.
 */
async function advanceAllDeals() {
  const { rows: activeDeals } = await pool.query(
    `UPDATE deals SET day_number = day_number + 1, updated_at = NOW()
     WHERE status = 'active' RETURNING *`
  );

  const results = [];
  for (const deal of activeDeals) {
    const tasks = await generateTasksForDeal(deal.id, deal.day_number);
    results.push({ deal: deal.id, newDayNumber: deal.day_number, tasksCreated: tasks.length });
  }
  return results;
}

module.exports = {
  getTaskOrderForDay,
  generateTasksForDeal,
  unlockNextTask,
  reorderTasks,
  advanceAllDeals,
};
