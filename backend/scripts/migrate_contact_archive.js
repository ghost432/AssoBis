const pool = require('../config/db');

async function migrate() {
  const client = await pool.connect();
  try {
    console.log('--- Migration: Ajout de is_archived à contact_messages ---');
    await client.query('ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS is_archived BOOLEAN DEFAULT FALSE;');
    console.log('✅ Migration terminée');
  } catch (err) {
    console.error('❌ Erreur migration:', err);
  } finally {
    client.release();
    process.exit();
  }
}

migrate();
