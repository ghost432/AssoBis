const bcrypt = require('bcryptjs');
const { Pool } = require('pg');

const pool = new Pool({
    host: 'localhost',
    port: 5432,
    database: 'assosbis',
    user: 'postgres',
    password: 'root',
});

async function run() {
    try {
        const hash = await bcrypt.hash('admin123', 10);
        await pool.query('UPDATE utilisateurs SET mot_de_passe = $1 WHERE email = $2', [hash, 'admin@assobis.be']);
        console.log('Mot de passe admin mis à jour avec succès : admin123');
    } catch (err) {
        console.error('Erreur:', err);
    } finally {
        await pool.end();
    }
}
run();
