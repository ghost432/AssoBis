const express = require('express');
const pool = require('../config/db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Middleware admin
const adminMiddleware = (req, res, next) => {
    if (req.user.type !== 'admin') {
        return res.status(403).json({ error: 'Accès réservé aux administrateurs' });
    }
    next();
};

// ========================
// ROUTES PUBLIQUES
// ========================

// GET /api/sectors - Liste tous les secteurs
router.get('/', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM sectors ORDER BY name ASC');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// GET /api/sectors/:id/skills - Liste les compétences d'un secteur
router.get('/:id/skills', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM skills WHERE sector_id = $1 ORDER BY name ASC', [req.params.id]);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// ========================
// ROUTES ADMIN
// ========================

// POST /api/sectors - Ajouter un secteur
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
    const { name } = req.body;
    const slug = name.toLowerCase().replace(/[^a-z0-8]/g, '-');
    try {
        const result = await pool.query(
            'INSERT INTO sectors (name, slug) VALUES ($1, $2) RETURNING *',
            [name, slug]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// POST /api/sectors/:id/skills - Ajouter une compétence à un secteur
router.post('/:id/skills', authMiddleware, adminMiddleware, async (req, res) => {
    const { name } = req.body;
    try {
        const result = await pool.query(
            'INSERT INTO skills (sector_id, name) VALUES ($1, $2) RETURNING *',
            [req.params.id, name]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// DELETE /api/sectors/:id - Supprimer un secteur
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        await pool.query('DELETE FROM sectors WHERE id = $1', [req.params.id]);
        res.json({ message: 'Secteur supprimé' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// DELETE /api/skills/:id - Supprimer une compétence
router.delete('/skills/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        await pool.query('DELETE FROM skills WHERE id = $1', [req.params.id]);
        res.json({ message: 'Compétence supprimée' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

module.exports = router;
