const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../config/db');
const { sendAccompagnementEmails } = require('../utils/mailer');
const { authMiddleware: auth } = require('../middleware/auth');

const router = express.Router();

// POST /api/accompagnement - Submit a new request
router.post('/', [
    body('nom').notEmpty().trim(),
    body('prenom').notEmpty().trim(),
    body('email').isEmail().normalizeEmail(),
    body('date_rdv').notEmpty(),
    body('heure_rdv').notEmpty(),
    body('message').notEmpty().isLength({ min: 3 })
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { nom, prenom, email, telephone, date_rdv, heure_rdv, message } = req.body;

    try {
        const result = await pool.query(
            `INSERT INTO accompagnement_requests (nom, prenom, email, telephone, date_rdv, heure_rdv, message) 
             VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
            [nom, prenom, email, telephone, date_rdv, heure_rdv, message]
        );

        // 2. Envoi des emails (non-bloquant)
        sendAccompagnementEmails({ nom, prenom, email, telephone, date_rdv, heure_rdv, message })
            .catch(mailErr => console.error('Erreur emails accompagnement:', mailErr));

        res.status(201).json({ 
            message: 'Votre demande d\'accompagnement a bien été envoyée !',
            data: result.rows[0]
        });
    } catch (err) {
        console.error('Erreur submission accompagnement:', err);
        res.status(500).json({ error: 'Erreur serveur lors de l\'envoi' });
    }
});

// Admin routes
router.get('/admin/requests', auth, async (req, res) => {
    if (req.user.type !== 'admin') return res.status(403).json({ error: 'Accès réservé aux administrateurs' });

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const archived = req.query.archived === 'true';

    try {
        const result = await pool.query(
            `SELECT * FROM accompagnement_requests 
             WHERE is_archived = $1 
             ORDER BY created_at DESC 
             LIMIT $2 OFFSET $3`,
            [archived, limit, offset]
        );
        
        const totalResult = await pool.query('SELECT COUNT(*) FROM accompagnement_requests WHERE is_archived = $1', [archived]);
        const countUnread = await pool.query('SELECT COUNT(*) FROM accompagnement_requests WHERE is_read = FALSE AND is_archived = FALSE');
        
        res.json({
            requests: result.rows,
            total: parseInt(totalResult.rows[0].count),
            unread: parseInt(countUnread.rows[0].count),
            page,
            pages: Math.ceil(parseInt(totalResult.rows[0].count) / limit)
        });
    } catch (err) {
        console.error('Erreur fetch admin accompagnement:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

router.patch('/admin/requests/:id/read', auth, async (req, res) => {
    if (req.user.type !== 'admin') return res.status(403).json({ error: 'Accès réservé aux administrateurs' });

    try {
        await pool.query('UPDATE accompagnement_requests SET is_read = TRUE, is_archived = TRUE WHERE id = $1', [req.params.id]);
        res.json({ message: 'Demande marquée comme vue et archivée' });
    } catch (err) {
        console.error('Erreur update accompagnement status:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

router.patch('/admin/requests/:id/unarchive', auth, async (req, res) => {
    if (req.user.type !== 'admin') return res.status(403).json({ error: 'Accès réservé aux administrateurs' });
    try {
        await pool.query('UPDATE accompagnement_requests SET is_archived = FALSE WHERE id = $1', [req.params.id]);
        res.json({ message: 'Demande désarchivée' });
    } catch (err) {
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

module.exports = router;
