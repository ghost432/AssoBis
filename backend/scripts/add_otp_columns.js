const pool = require('../config/db');

async function addOtpColumns() {
  const client = await pool.connect();
  try {
    console.log('--- Ajout des colonnes pour le système OTP ---');

    await client.query(`
      ALTER TABLE utilisateurs 
      ADD COLUMN IF NOT EXISTS otp_code VARCHAR(6),
      ADD COLUMN IF NOT EXISTS otp_expires_at TIMESTAMP,
      ADD COLUMN IF NOT EXISTS is_verified BOOLEAN DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS last_login TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
    `);

    console.log('✅ Colonnes ajoutées avec succès (utilisateurs)');

  } catch (err) {
    console.error('❌ Erreur lors de la migration:', err);
  } finally {
    client.release();
    process.exit();
  }
}

addOtpColumns();
