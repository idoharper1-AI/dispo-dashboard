const pool = require('./db');

const Task = {
  async findByDeal(dealId) {
    const { rows } = await pool.query(
      `SELECT t.*, d.address, d.day_number FROM tasks t
       JOIN deals d ON d.id = t.deal_id
       WHERE t.deal_id = $1
       ORDER BY t.priority_order ASC`,
      [dealId]
    );
    return rows;
  },

  async findTodayForAll() {
    const { rows } = await pool.query(
      `SELECT t.*, d.address, d.market, d.day_number
       FROM tasks t
       JOIN deals d ON d.id = t.deal_id
       WHERE t.assigned_date = CURRENT_DATE AND d.status = 'active'
       ORDER BY t.priority_order ASC`
    );
    return rows;
  },

  async findById(id) {
    const { rows } = await pool.query(
      `SELECT t.*, d.address, d.market, d.day_number FROM tasks t
       JOIN deals d ON d.id = t.deal_id WHERE t.id = $1`,
      [id]
    );
    return rows[0] || null;
  },

  async create({ deal_id, task_type, priority_order, is_locked = false, assigned_date }) {
    const { rows } = await pool.query(
      `INSERT INTO tasks (deal_id, task_type, assigned_date, priority_order, status, is_locked)
       VALUES ($1,$2,$3,$4,'pending',$5) RETURNING *`,
      [deal_id, task_type, assigned_date || new Date().toISOString().split('T')[0], priority_order, is_locked]
    );
    return rows[0];
  },

  async update(id, fields) {
    const allowed = ['status', 'priority_order', 'is_locked', 'manager_override', 'task_type'];
    const updates = Object.keys(fields).filter(k => allowed.includes(k));
    if (!updates.length) return null;
    const sets = updates.map((k, i) => `${k} = $${i + 2}`).join(', ');
    const values = updates.map(k => fields[k]);
    const { rows } = await pool.query(
      `UPDATE tasks SET ${sets}, updated_at = NOW() WHERE id = $1 RETURNING *`,
      [id, ...values]
    );
    return rows[0] || null;
  },

  async delete(id) {
    await pool.query(`DELETE FROM tasks WHERE id = $1`, [id]);
  },

  async countByDealAndStatus(dealId, status) {
    const { rows } = await pool.query(
      `SELECT COUNT(*) FROM tasks WHERE deal_id = $1 AND status = $2 AND assigned_date = CURRENT_DATE`,
      [dealId, status]
    );
    return parseInt(rows[0].count, 10);
  },

  async getCallStats(taskId) {
    const { rows } = await pool.query(
      `SELECT COUNT(*) as total,
        SUM(CASE WHEN result = 'answered' THEN 1 ELSE 0 END) as answered,
        SUM(CASE WHEN result = 'interested' THEN 1 ELSE 0 END) as interested,
        SUM(CASE WHEN price_offered = true THEN 1 ELSE 0 END) as price_offered,
        SUM(CASE WHEN wants_visit = true THEN 1 ELSE 0 END) as wants_visit
       FROM calls WHERE task_id = $1`,
      [taskId]
    );
    return rows[0];
  },
};

module.exports = Task;
