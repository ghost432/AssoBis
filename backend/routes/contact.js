const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../config/db');
const { sendContactEmails } = require('../utils/mailer');
const { authMiddleware: auth } = require('../middleware/auth');

const router = express.Router();

// POST /api/contact - Envoi d'un message de contact
router.post('/', [
    body('nom').notEmpty().trim(),
    body('prenom').notEmpty().trim(),
    body('email').isEmail().normalizeEmail(),
    body('sujet').notEmpty(),
    body('message').notEmpty().isLength({ min: 3 })
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { nom, prenom, email, telephone, sujet, sujet_precision = null, message, date_rdv, heure_rdv } = req.body;

    try {
        // 1. Sauvegarde en BDD
        const result = await pool.query(
            `INSERT INTO contact_messages (nom, prenom, email, telephone, sujet, sujet_precision, message, date_rdv, heure_rdv) 
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
            [nom, prenom, email, telephone, sujet, sujet_precision, message, date_rdv, heure_rdv]
        );

        // 2. Envoi des emails (non-bloquant)
        sendContactEmails({ nom, prenom, email, telephone, sujet, sujet_precision, message, date_rdv, heure_rdv })
            .catch(mailErr => console.error('Erreur emails contact:', mailErr));

        res.status(201).json({ 
            message: 'Votre message a bien été envoyé !',
            data: result.rows[0]
        });
    } catch (err) {
        console.error('Erreur submission contact:', err);
        res.status(500).json({ error: 'Erreur serveur lors de l\'envoi' });
    }
});

// GET /api/contact/admin/messages - Récupérer les messages (Admin only)
router.get('/admin/messages', auth, async (req, res) => {
    if (req.user.type !== 'admin') return res.status(403).json({ error: 'Accès réservé aux administrateurs' });

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const archived = req.query.archived === 'true'; // Filter by archived or not

    try {
        const result = await pool.query(
            `SELECT * FROM contact_messages 
             WHERE is_archived = $1 
             ORDER BY created_at DESC 
             LIMIT $2 OFFSET $3`,
            [archived, limit, offset]
        );
        
        const totalResult = await pool.query('SELECT COUNT(*) FROM contact_messages WHERE is_archived = $1', [archived]);
        const countUnread = await pool.query('SELECT COUNT(*) FROM contact_messages WHERE is_read = FALSE AND is_archived = FALSE');
        
        res.json({
            messages: result.rows,
            total: parseInt(totalResult.rows[0].count),
            unread: parseInt(countUnread.rows[0].count),
            page,
            pages: Math.ceil(parseInt(totalResult.rows[0].count) / limit)
        });
    } catch (err) {
        console.error('Erreur fetch admin contact:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// PATCH /api/contact/admin/messages/:id/read - Marquer comme lu ET archiver
router.patch('/admin/messages/:id/read', auth, async (req, res) => {
    if (req.user.type !== 'admin') return res.status(403).json({ error: 'Accès réservé aux administrateurs' });

    try {
        await pool.query('UPDATE contact_messages SET is_read = TRUE, is_archived = TRUE WHERE id = $1', [req.params.id]);
        res.json({ message: 'Message marqué comme lu et archivé' });
    } catch (err) {
        console.error('Erreur update contact read/archive:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// PATCH /api/contact/admin/messages/:id/unarchive - Désarchiver (si besoin)
router.patch('/admin/messages/:id/unarchive', auth, async (req, res) => {
    if (req.user.type !== 'admin') return res.status(403).json({ error: 'Accès réservé aux administrateurs' });
    try {
        await pool.query('UPDATE contact_messages SET is_archived = FALSE WHERE id = $1', [req.params.id]);
        res.json({ message: 'Message désarchivé' });
    } catch (err) {
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

module.exports = router;
