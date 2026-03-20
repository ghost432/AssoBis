const pool = require('../config/db');

async function updateSchema() {
    try {
        console.log('🚀 Début de la mise à jour du schéma...');

        // Ajout des nouveaux champs à la table utilisateurs
        await pool.query(`
      ALTER TABLE utilisateurs 
      ADD COLUMN IF NOT EXISTS prenom VARCHAR(100),
      ADD COLUMN IF NOT EXISTS telephone VARCHAR(20),
      ADD COLUMN IF NOT EXISTS adresse TEXT,
      ADD COLUMN IF NOT EXISTS ville VARCHAR(100),
      ADD COLUMN IF NOT EXISTS code_postal VARCHAR(20),
      ADD COLUMN IF NOT EXISTS description_projet TEXT,
      ADD COLUMN IF NOT EXISTS besoins TEXT,
      ADD COLUMN IF NOT EXISTS titre_professionnel VARCHAR(255),
      ADD COLUMN IF NOT EXISTS experience_annees INTEGER;
    `);

        console.log('✅ Schéma mis à jour avec succès !');
        process.exit(0);
    } catch (err) {
        console.error('❌ Erreur lors de la mise à jour du schéma:', err);
        process.exit(1);
    }
}

updateSchema();
