require('dotenv').config({ path: '../../.env' });
const { Pool } = require('pg');

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
});

async function migrate() {
    try {
        console.log('--- Migration Colonnes Sociales ---');

        await pool.query(`
            ALTER TABLE utilisateurs 
            ADD COLUMN IF NOT EXISTS facebook_url TEXT,
            ADD COLUMN IF NOT EXISTS tiktok_url TEXT,
            ADD COLUMN IF NOT EXISTS instagram_url TEXT,
            ADD COLUMN IF NOT EXISTS social_type TEXT DEFAULT 'personnel';
        `);
        console.log('✅ Colonnes sociales ajoutées.');

    } catch (err) {
        console.error('❌ Erreur lors de la migration:', err);
    } finally {
        await pool.end();
    }
}

migrate();
