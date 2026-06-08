require('dotenv').config();
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');
const { WORKFLOW_RULES } = require('../config/workflowRules');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Create users
    const managerHash = await bcrypt.hash('manager123', 10);
    const vaHash = await bcrypt.hash('va123', 10);

    await client.query(`DELETE FROM calls; DELETE FROM tasks; DELETE FROM deals; DELETE FROM users;`);

    const managerRes = await client.query(
      `INSERT INTO users (name, email, password_hash, role) VALUES ($1,$2,$3,$4) RETURNING id`,
      ['Ido', 'ido@gocashhomes.com', managerHash, 'manager']
    );
    const vaRes = await client.query(
      `INSERT INTO users (name, email, password_hash, role) VALUES ($1,$2,$3,$4) RETURNING id`,
      ['VA', 'va@gocashhomes.com', vaHash, 'va']
    );

    console.log(`Created manager: ido@gocashhomes.com / manager123`);
    console.log(`Created VA:      va@gocashhomes.com / va123`);

    // Create a sample deal on Day 1
    const dealRes = await client.query(
      `INSERT INTO deals (address, market, status, day_number) VALUES ($1,$2,$3,$4) RETURNING id`,
      ['1234 Elm Street, Phoenix, AZ 85001', 'Phoenix', 'active', 1]
    );
    const dealId = dealRes.rows[0].id;

    // Generate Day 1 tasks (ARTEMIS_MODE locked until done, AI_LEAD_BOARD locked)
    const day1Tasks = WORKFLOW_RULES.day1;
    for (let i = 0; i < day1Tasks.length; i++) {
      const isLocked = i > 0; // first task is unlocked, rest locked
      await client.query(
        `INSERT INTO tasks (deal_id, task_type, assigned_date, priority_order, status, is_locked)
         VALUES ($1,$2,CURRENT_DATE,$3,$4,$5)`,
        [dealId, day1Tasks[i], i + 1, 'pending', isLocked]
      );
    }

    // Create a second deal on Day 3 to show Day 2+ workflow
    const deal2Res = await client.query(
      `INSERT INTO deals (address, market, status, day_number) VALUES ($1,$2,$3,$4) RETURNING id`,
      ['5678 Oak Ave, Scottsdale, AZ 85260', 'Scottsdale', 'active', 3]
    );
    const deal2Id = deal2Res.rows[0].id;

    const day2Tasks = WORKFLOW_RULES.day2plus;
    for (let i = 0; i < day2Tasks.length; i++) {
      const isLocked = i > 0;
      await client.query(
        `INSERT INTO tasks (deal_id, task_type, assigned_date, priority_order, status, is_locked)
         VALUES ($1,$2,CURRENT_DATE,$3,$4,$5)`,
        [deal2Id, day2Tasks[i], i + 1, 'pending', isLocked]
      );
    }

    await client.query('COMMIT');
    console.log('Seed complete. 2 deals created.');
    process.exit(0);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Seed failed:', err.message);
    process.exit(1);
  } finally {
    client.release();
  }
}

seed();
