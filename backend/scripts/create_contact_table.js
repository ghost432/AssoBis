const pool = require('../config/db');

async function createContactTable() {
  const client = await pool.connect();
  try {
    console.log('--- Création de la table contact_messages ---');

    await client.query(`
      CREATE TABLE IF NOT EXISTS contact_messages (
        id SERIAL PRIMARY KEY,
        nom VARCHAR(100) NOT NULL,
        prenom VARCHAR(100) NOT NULL,
        email VARCHAR(150) NOT NULL,
        telephone VARCHAR(20),
        sujet VARCHAR(100) NOT NULL,
        sujet_precision TEXT,
        message TEXT NOT NULL,
        is_read BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log('✅ Table contact_messages créée avec succès');

  } catch (err) {
    console.error('❌ Erreur lors de la création de la table:', err);
  } finally {
    client.release();
    process.exit();
  }
}

createContactTable();
