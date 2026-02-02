const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/events_db',
});

const MAX_RETRIES = 15;
const RETRY_DELAY_MS = 2000;

async function initDb() {
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const client = await pool.connect();
      try {
        await client.query(`
          CREATE TABLE IF NOT EXISTS reservations (
            id SERIAL PRIMARY KEY,
            user_id VARCHAR(255) NOT NULL,
            event_id INTEGER NOT NULL,
            nb_places INTEGER NOT NULL DEFAULT 1,
            status VARCHAR(50) DEFAULT 'pending',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
          )
        `);
        return;
      } finally {
        client.release();
      }
    } catch (err) {
      if (attempt === MAX_RETRIES) throw err;
      console.warn(`Postgres non prêt (tentative ${attempt}/${MAX_RETRIES}), nouvel essai dans ${RETRY_DELAY_MS / 1000}s...`);
      await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
    }
  }
}

module.exports = { pool, initDb };
