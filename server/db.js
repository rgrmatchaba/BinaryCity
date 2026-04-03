/**
 * db.js — Neon database connection
 *
 * Uses the standard `pg` library with a connection pool.
 * Neon is just Postgres — the connection string is the only thing
 * that makes it "Neon" specifically.
 *
 * We export the pool so any route/repository can run queries
 * by calling pool.query(sql, params).
 */

import pg from 'pg';
import 'dotenv/config';

const { Pool } = pg;
const pool = new Pool({
  connectionString: process.env.NEON_DATABASE_URL,
  ssl: { rejectUnauthorized: false }, // required for Neon
  max: 10,                            // max simultaneous connections
});

// Test the connection on startup so you know immediately if .env is wrong.
pool.query('SELECT NOW()')
  .then(() => console.log('[db] Connected to Neon ✓'))
  .catch(err => {
    console.error('[db] Connection failed:', err.message);
    process.exit(1); // crash early rather than silently fail
  });

export { pool };