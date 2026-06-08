const pool = require('./db');

const Call = {
  async findRecent(limit = 20) {
    const { rows } = await pool.query(
      `SELECT c.*, t.task_type, d.address
       FROM calls c
       JOIN tasks t ON t.id = c.task_id
       JOIN deals d ON d.id = t.deal_id
       ORDER BY c.called_at DESC
       LIMIT $1`,
      [limit]
    );
    return rows;
  },

  async findByTask(taskId) {
    const { rows } = await pool.query(
      `SELECT * FROM calls WHERE task_id = $1 ORDER BY called_at DESC`,
      [taskId]
    );
    return rows;
  },

  async create({ task_id, ghl_contact_id, result, notes, price_offered, wants_visit, contact_name, contact_phone }) {
    const { rows } = await pool.query(
      `INSERT INTO calls (task_id, ghl_contact_id, result, notes, price_offered, wants_visit, contact_name, contact_phone)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [task_id, ghl_contact_id || null, result, notes || '', price_offered || false, wants_visit || false, contact_name || '', contact_phone || '']
    );
    return rows[0];
  },

  async todaySummary() {
    const { rows } = await pool.query(
      `SELECT
        COUNT(*) as total_calls,
        SUM(CASE WHEN result = 'answered' THEN 1 ELSE 0 END) as answered,
        SUM(CASE WHEN result = 'interested' THEN 1 ELSE 0 END) as interested,
        SUM(CASE WHEN price_offered = true THEN 1 ELSE 0 END) as price_offered,
        SUM(CASE WHEN wants_visit = true THEN 1 ELSE 0 END) as wants_visit,
        SUM(CASE WHEN result = 'not_a_buyer' THEN 1 ELSE 0 END) as not_a_buyer,
        SUM(CASE WHEN result = 'no_answer' THEN 1 ELSE 0 END) as no_answer
       FROM calls WHERE DATE(called_at) = CURRENT_DATE`
    );
    return rows[0];
  },

  async todayHotLeadDeals() {
    const { rows } = await pool.query(
      `SELECT DISTINCT d.address, d.id
       FROM calls c
       JOIN tasks t ON t.id = c.task_id
       JOIN deals d ON d.id = t.deal_id
       WHERE DATE(c.called_at) = CURRENT_DATE
         AND (c.result = 'interested' OR c.price_offered = true OR c.wants_visit = true)`
    );
    return rows;
  },
};

module.exports = Call;
