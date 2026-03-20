const express = require('express');
const pool = require('../config/db');
const { authMiddleware } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const router = express.Router();

// Middleware pour vérifier si admin (copié de admin.js pour cohérence)
const adminMiddleware = (req, res, next) => {
    if (req.user.type !== 'admin') {
        return res.status(403).json({ error: 'Accès réservé aux administrateurs' });
    }
    next();
};

// Configuration Multer pour l'upload d'images
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = 'public/uploads/blog';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'blog-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png|webp/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error("Seules les images (jpeg, jpg, png, webp) sont autorisées"));
    }
});

// ========================
// ROUTES PUBLIQUES
// ========================

// GET /api/blog - Liste des articles avec pagination
router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 15;
        const category = req.query.category && req.query.category !== 'Tous' ? req.query.category : null;
        const offset = (page - 1) * limit;

        let query = 'SELECT *, count(*) OVER() AS total_count FROM blog_articles';
        let params = [];

        if (category) {
            query += ' WHERE category = $1';
            params.push(category);
            query += ` ORDER BY published_at DESC LIMIT $2 OFFSET $3`;
            params.push(limit, offset);
        } else {
            query += ` ORDER BY published_at DESC LIMIT $1 OFFSET $2`;
            params.push(limit, offset);
        }

        const result = await pool.query(query, params);

        const total = result.rows.length > 0 ? parseInt(result.rows[0].total_count) : 0;
        const totalPages = Math.ceil(total / limit);

        res.json({
            articles: result.rows,
            pagination: {
                total,
                page,
                limit,
                totalPages
            }
        });
    } catch (err) {
        console.error('Erreur GET /api/blog:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// GET /api/blog/:id/similar - Articles similaires
router.get('/:id/similar', async (req, res) => {
    try {
        const { id } = req.params;
        
        // On récupère d'abord la catégorie de l'article actuel
        const artCheck = await pool.query('SELECT category FROM blog_articles WHERE id = $1', [id]);
        if (artCheck.rows.length === 0) return res.status(404).json({ error: 'Article non trouvé' });
        
        const category = artCheck.rows[0].category;

        // On cherche 3 autres articles de la même catégorie
        const result = await pool.query(
            'SELECT id, title, slug, image_url, category, published_at FROM blog_articles WHERE category = $1 AND id != $2 ORDER BY published_at DESC LIMIT 3',
            [category, id]
        );

        // Si on n'en trouve pas assez dans la même catégorie, on complète avec les derniers articles
        let similar = result.rows;
        if (similar.length < 3) {
            const excludeIds = [id, ...similar.map(a => a.id)];
            const placeholders = excludeIds.map((_, i) => `$${i + 1}`).join(',');
            const extra = await pool.query(
                `SELECT id, title, slug, image_url, category, published_at FROM blog_articles WHERE id NOT IN (${placeholders}) ORDER BY published_at DESC LIMIT $${excludeIds.length + 1}`,
                [...excludeIds, 3 - similar.length]
            );
            similar = [...similar, ...extra.rows];
        }

        res.json(similar);
    } catch (err) {
        console.error('Erreur GET /api/blog/:id/similar:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// GET /api/blog/:slug - Détail d'un article
router.get('/:slug', async (req, res) => {
    try {
        const { slug } = req.params;
        const result = await pool.query(
            'SELECT * FROM blog_articles WHERE slug = $1',
            [slug]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Article non trouvé' });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error('Erreur GET /api/blog/:slug:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// POST /api/blog/:id/feedback - Voter utile ou non
router.post('/:id/feedback', async (req, res) => {
    try {
        const { id } = req.params;
        const { type } = req.body; // 'yes' ou 'no'

        if (!['yes', 'no'].includes(type)) {
            return res.status(400).json({ error: 'Type de feedback invalide' });
        }

        const column = type === 'yes' ? 'useful_yes' : 'useful_no';
        const result = await pool.query(
            `UPDATE blog_articles SET ${column} = ${column} + 1 WHERE id = $1 RETURNING *`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Article non trouvé' });
        }

        res.json({ message: 'Merci pour votre feedback !', article: result.rows[0] });
    } catch (err) {
        console.error('Erreur POST /api/blog/:id/feedback:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// ========================
// ROUTES ADMIN
// ========================

// POST /api/blog/admin/upload - Upload d'image pour un article
router.post('/admin/upload', authMiddleware, adminMiddleware, upload.single('image'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'Aucun fichier téléchargé' });
        }
        const fileUrl = `/public/uploads/blog/${req.file.filename}`;
        res.json({ url: fileUrl });
    } catch (err) {
        console.error('Erreur upload:', err);
        res.status(500).json({ error: 'Erreur lors de l\'upload' });
    }
});

// POST /api/blog/admin - Créer un article
router.post('/admin', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const { title, slug, content, excerpt, image_url, category, author } = req.body;

        if (!title || !slug || !content) {
            return res.status(400).json({ error: 'Titre, slug et contenu sont obligatoires' });
        }

        const result = await pool.query(
            `INSERT INTO blog_articles (title, slug, content, excerpt, image_url, category, author) 
             VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
            [title, slug, content, excerpt, image_url, category, author]
        );

        res.status(201).json(result.rows[0]);
    } catch (err) {
        if (err.code === '23505') {
            return res.status(400).json({ error: 'Ce slug existe déjà' });
        }
        console.error('Erreur POST /api/blog/admin:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// PUT /api/blog/admin/:id - Modifier un article
router.put('/admin/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const { title, slug, content, excerpt, image_url, category, author } = req.body;

        const result = await pool.query(
            `UPDATE blog_articles 
             SET title = $1, slug = $2, content = $3, excerpt = $4, image_url = $5, category = $6, author = $7, updated_at = CURRENT_TIMESTAMP
             WHERE id = $8 RETURNING *`,
            [title, slug, content, excerpt, image_url, category, author, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Article non trouvé' });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error('Erreur PUT /api/blog/admin/:id:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// DELETE /api/blog/admin/:id - Supprimer un article
router.delete('/admin/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('DELETE FROM blog_articles WHERE id = $1 RETURNING *', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Article non trouvé' });
        }

        res.json({ message: 'Article supprimé avec succès' });
    } catch (err) {
        console.error('Erreur DELETE /api/blog/admin/:id:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

module.exports = router;
