const pool = require('./db');

const Deal = {
  async findAll() {
    const { rows } = await pool.query(
      `SELECT * FROM deals ORDER BY created_at DESC`
    );
    return rows;
  },

  async findActive() {
    const { rows } = await pool.query(
      `SELECT * FROM deals WHERE status = 'active' ORDER BY day_number DESC, created_at DESC`
    );
    return rows;
  },

  async findById(id) {
    const { rows } = await pool.query(`SELECT * FROM deals WHERE id = $1`, [id]);
    return rows[0] || null;
  },

  async create({ address, market }) {
    const { rows } = await pool.query(
      `INSERT INTO deals (address, market, status, day_number) VALUES ($1,$2,'active',1) RETURNING *`,
      [address, market]
    );
    return rows[0];
  },

  async update(id, fields) {
    const allowed = ['address', 'market', 'status', 'day_number'];
    const updates = Object.keys(fields).filter(k => allowed.includes(k));
    if (!updates.length) return null;
    const sets = updates.map((k, i) => `${k} = $${i + 2}`).join(', ');
    const values = updates.map(k => fields[k]);
    const { rows } = await pool.query(
      `UPDATE deals SET ${sets}, updated_at = NOW() WHERE id = $1 RETURNING *`,
      [id, ...values]
    );
    return rows[0] || null;
  },

  async incrementAllDayNumbers() {
    await pool.query(
      `UPDATE deals SET day_number = day_number + 1, updated_at = NOW() WHERE status = 'active'`
    );
  },
};

module.exports = Deal;
