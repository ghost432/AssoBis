const express = require('express');
const pool = require('../config/db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Middleware pour vérifier si admin
const adminMiddleware = (req, res, next) => {
    if (req.user.type !== 'admin') {
        return res.status(403).json({ error: 'Accès réservé aux administrateurs' });
    }
    next();
};

const bcrypt = require('bcryptjs');

// GET /api/admin/stats - Statistiques globales
router.get('/stats', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const usersCount = await pool.query('SELECT COUNT(*) FROM utilisateurs');
        const projectsCount = await pool.query('SELECT COUNT(*) FROM projets');
        const blogCount = await pool.query('SELECT COUNT(*) FROM blog_articles');

        res.json({
            users: parseInt(usersCount.rows[0].count),
            projects: parseInt(projectsCount.rows[0].count),
            blog: parseInt(blogCount.rows[0].count)
        });
    } catch (err) {
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// GET /api/admin/users - Liste tous les utilisateurs avec pagination
router.get('/users', authMiddleware, adminMiddleware, async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const { type } = req.query;
    const offset = (page - 1) * limit;

    try {
        let countQuery = 'SELECT COUNT(*) FROM utilisateurs';
        let dataQuery = `
            SELECT id, nom, prenom, email, type, actif, date_inscription, avatar_url, current_plan, is_verified, slug 
            FROM utilisateurs 
        `;
        const params = [];
        const countParams = [];

        if (type && type !== 'all') {
            countQuery += ' WHERE type = $1';
            countParams.push(type);
            dataQuery += ' WHERE type = $1';
            params.push(type);
        }

        const totalResult = await pool.query(countQuery, countParams);
        const total = parseInt(totalResult.rows[0].count);

        dataQuery += ` ORDER BY date_inscription DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
        params.push(limit, offset);

        const result = await pool.query(dataQuery, params);

        res.json({
            users: result.rows,
            pagination: {
                total,
                page,
                limit,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (err) {
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// POST /api/admin/users - Créer un utilisateur
router.post('/users', authMiddleware, adminMiddleware, async (req, res) => {
    const { nom, prenom, email, mot_de_passe, type, current_plan } = req.body;
    try {
        const hash = await bcrypt.hash(mot_de_passe, 10);
        const result = await pool.query(`
            INSERT INTO utilisateurs (nom, prenom, email, mot_de_passe, type, current_plan, is_verified, actif)
            VALUES ($1, $2, $3, $4, $5, $6, TRUE, TRUE)
            RETURNING id, nom, email, type, current_plan
        `, [nom, prenom, email, hash, type, current_plan || 'gratuit']);
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// PUT /api/admin/users/:id - Modifier un utilisateur
router.put('/users/:id', authMiddleware, adminMiddleware, async (req, res) => {
    const { nom, prenom, email, type, current_plan, actif } = req.body;
    try {
        const result = await pool.query(`
            UPDATE utilisateurs 
            SET nom = $1, prenom = $2, email = $3, type = $4, current_plan = $5, actif = $6
            WHERE id = $7
            RETURNING id, nom, email, type, current_plan, actif
        `, [nom, prenom, email, type, current_plan, actif, req.params.id]);
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// GET /api/admin/projects - Liste tous les projets avec pagination
router.get('/projects', authMiddleware, adminMiddleware, async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    try {
        const totalResult = await pool.query('SELECT COUNT(*) FROM projets');
        const total = parseInt(totalResult.rows[0].count);

        const result = await pool.query(`
            SELECT p.id, p.titre, p.statut, p.secteur, p.date_creation, p.image_en_avant, p.slug, u.nom as porteur_nom 
            FROM projets p 
            LEFT JOIN utilisateurs u ON p.porteur_id = u.id 
            ORDER BY p.date_creation DESC
            LIMIT $1 OFFSET $2
        `, [limit, offset]);
        
        res.json({
            projects: result.rows,
            pagination: {
                total,
                page,
                limit,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (err) {
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// PUT /api/admin/projects/:id - Modifier un projet
router.put('/projects/:id', authMiddleware, adminMiddleware, async (req, res) => {
    const { titre, description, statut, budget, categorie, mis_en_avant } = req.body;
    try {
        // If trying to set as Top Project, check limits
        if (mis_en_avant === true) {
            const projectInfo = await pool.query('SELECT porteur_id FROM projets WHERE id = $1', [req.params.id]);
            if (projectInfo.rows.length > 0) {
                const porteurId = projectInfo.rows[0].porteur_id;
                const userPlanRes = await pool.query(`
                    SELECT pp.limit_top_projects, 
                           (SELECT COUNT(*) FROM projets WHERE porteur_id = $1 AND mis_en_avant = TRUE) as current_top_count
                    FROM pricing_plans pp
                    JOIN utilisateurs u ON u.current_plan = pp.name
                    WHERE u.id = $1
                `, [porteurId]);

                if (userPlanRes.rows.length > 0) {
                    const { limit_top_projects, current_top_count } = userPlanRes.rows[0];
                    // Check if this project is already top
                    const isAlreadyTop = await pool.query('SELECT mis_en_avant FROM projets WHERE id = $1', [req.params.id]);
                    
                    if (!isAlreadyTop.rows[0].mis_en_avant && current_top_count >= limit_top_projects) {
                        return res.status(400).json({ 
                            error: 'limit_reached', 
                            message: `Ce porteur a atteint sa limite de ${limit_top_projects} Top Projets.` 
                        });
                    }
                }
            }
        }

        const result = await pool.query(`
            UPDATE projets 
            SET titre = $1, description = $2, statut = $3, budget = $4, categorie = $5, mis_en_avant = $6
            WHERE id = $7
            RETURNING *
        `, [titre, description, statut, budget, categorie, mis_en_avant ?? false, req.params.id]);
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// DELETE /api/admin/users/:id - Supprimer un utilisateur
router.delete('/users/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        await pool.query('DELETE FROM utilisateurs WHERE id = $1', [req.params.id]);
        res.json({ message: 'Utilisateur supprimé avec succès' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur lors de la suppression' });
    }
});

// DELETE /api/admin/projects/:id - Supprimer un projet
router.delete('/projects/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        await pool.query('DELETE FROM projets WHERE id = $1', [req.params.id]);
        res.json({ message: 'Projet supprimé avec succès' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur lors de la suppression' });
    }
});

module.exports = router;
