require('dotenv').config({ path: '.env' });
const { Pool } = require('pg');

const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'assosbis',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD,
});

async function updateProjectsTable() {
    try {
        console.log('🚀 Début de la mise à jour de la table projets...');

        // Ajout des colonnes pour les médias
        await pool.query(`
            ALTER TABLE projets 
            ADD COLUMN IF NOT EXISTS images JSONB DEFAULT '[]',
            ADD COLUMN IF NOT EXISTS videos JSONB DEFAULT '[]',
            ADD COLUMN IF NOT EXISTS image_en_avant TEXT;
        `);

        // Migration de l'image_url existante vers image_en_avant si nécessaire
        await pool.query(`
            UPDATE projets 
            SET image_en_avant = image_url 
            WHERE image_en_avant IS NULL AND image_url IS NOT NULL;
        `);

        console.log('✅ Table projets mise à jour avec succès !');
        process.exit(0);
    } catch (err) {
        console.error('❌ Erreur lors de la mise à jour :', err);
        process.exit(1);
    }
}

updateProjectsTable();
