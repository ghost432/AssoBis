require('dotenv').config({ path: '../../.env' });
const { Pool } = require('pg');

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
});

function slugify(text) {
    if (!text) return '';
    return text.toString().toLowerCase().trim()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/\s+/g, '-')
        .replace(/[^\w-]+/g, '')
        .replace(/--+/g, '-');
}

async function migrate() {
    try {
        console.log('--- Migration Slugs Projets ---');

        // 1. Ajouter la colonne slug
        await pool.query(`
            ALTER TABLE projets ADD COLUMN IF NOT EXISTS slug TEXT UNIQUE;
        `);
        console.log('✅ Colonne slug ajoutée.');

        // 2. Récupérer les projets
        const projects = await pool.query('SELECT id, titre FROM projets');

        for (const project of projects.rows) {
            const baseSlug = slugify(project.titre);
            const slug = `${baseSlug}-${project.id}`;
            await pool.query('UPDATE projets SET slug = $1 WHERE id = $2', [slug, project.id]);
            console.log(`✅ Slug généré pour "${project.titre}" : ${slug}`);
        }

        console.log(`✅ ${projects.rows.length} projets mis à jour avec des slugs.`);

    } catch (err) {
        console.error('❌ Erreur lors de la migration:', err);
    } finally {
        await pool.end();
    }
}

migrate();
