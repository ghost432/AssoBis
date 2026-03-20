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
        console.log('--- Migration Slugs Utilisateurs ---');

        // 1. Ajouter la colonne slug
        await pool.query(`
            ALTER TABLE utilisateurs ADD COLUMN IF NOT EXISTS slug TEXT UNIQUE;
        `);
        console.log('✅ Colonne slug ajoutée.');

        // 2. Récupérer les utilisateurs sans slug ou à mettre à jour
        const users = await pool.query('SELECT id, nom, prenom FROM utilisateurs');

        function slugifyUser(prenom, nom, id) {
            const text = prenom ? `${prenom} ${nom}` : nom;
            const base = text.toString().toLowerCase().trim()
                .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
                .replace(/\s+/g, '-')
                .replace(/[^\w-]+/g, '')
                .replace(/--+/g, '-');
            return `${base}-${id}`;
        }

        for (const user of users.rows) {
            const slug = slugifyUser(user.prenom, user.nom, user.id);
            await pool.query('UPDATE utilisateurs SET slug = $1 WHERE id = $2', [slug, user.id]);
            console.log(`✅ Slug généré pour ${user.nom} : ${slug}`);
        }

        console.log(`✅ ${users.rows.length} utilisateurs mis à jour avec des slugs.`);

    } catch (err) {
        console.error('❌ Erreur lors de la migration:', err);
    } finally {
        await pool.end();
    }
}

migrate();
