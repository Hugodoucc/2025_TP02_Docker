const express = require('express');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;
const APP_ENV = process.env.APP_ENV || 'dev';
const APP_NAME = process.env.APP_NAME || 'tp02-docker-app';
const DATABASE_URL = process.env.DATABASE_URL; // forma: postgres://usuario:pass@host:5432/db

let pool = null;
if (DATABASE_URL) {
  pool = new Pool({ connectionString: DATABASE_URL });
  // Crear tabla y registrar un saludo por entorno (idempotente)
  (async () => {
    try {
      await pool.query(`CREATE TABLE IF NOT EXISTS greetings (
        id SERIAL PRIMARY KEY,
        env TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );`);
      await pool.query('INSERT INTO greetings(env, message) VALUES($1, $2);', [APP_ENV, `Hola desde ${APP_ENV}`]);
      console.log(`[db] Tabla lista y saludo insertado para ${APP_ENV}`);
    } catch (e) {
      console.error('[db] Error init:', e.message);
    }
  })();
}

app.get('/', (req, res) => {
  res.json({ app: APP_NAME, env: APP_ENV, port: PORT, db: !!DATABASE_URL });
});

app.get('/health', (req, res) => res.send('ok'));

app.get('/db/time', async (req, res) => {
  if (!pool) return res.status(200).json({ db: false, now: null });
  try {
    const { rows } = await pool.query('SELECT NOW() as now');
    res.json({ db: true, now: rows[0].now });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/db/records', async (req, res) => {
  if (!pool) return res.json({ db: false, count: 0 });
  try {
    const { rows } = await pool.query('SELECT COUNT(*)::int AS c FROM greetings');
    res.json({ db: true, count: rows[0].c });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.listen(PORT, () => console.log(`[${APP_ENV}] ${APP_NAME} escuchando en :${PORT}`));