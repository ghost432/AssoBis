const pool = require('../config/db');

async function migrate() {
    try {
        console.log('--- Migration: Changing experience_annees to VARCHAR ---');
        
        // Change type of experience_annees column
        // We use USING to cast correctly if current values are integers
        await pool.query(`
            ALTER TABLE utilisateurs 
            ALTER COLUMN experience_annees TYPE VARCHAR(50) 
            USING experience_annees::VARCHAR(50)
        `);

        console.log('✅ Migration terminée avec succès !');
        process.exit(0);
    } catch (err) {
        console.error('❌ Erreur lors de la migration:', err);
        process.exit(1);
    }
}

migrate();
