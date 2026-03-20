const express = require('express');
const pool = require('../config/db');
const { authMiddleware } = require('../middleware/auth');
const { sendSupportConfirmationEmail, sendAdminSupportAlertEmail } = require('../utils/mailer');
const { createNotification } = require('../utils/notificationService');

const router = express.Router();

const { emitToAdmin } = require('../socket');

// POST /api/support - Créer un ticket
router.post('/', authMiddleware, async (req, res) => {
    const { sujet, message } = req.body;
    if (!sujet || !message) return res.status(400).json({ error: 'Sujet et message requis' });

    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        
        // 1. Créer le ticket
        const ticketResult = await client.query(
            'INSERT INTO support_tickets (user_id, sujet, message) VALUES ($1, $2, $3) RETURNING *',
            [req.user.id, sujet, message]
        );
        const ticketId = ticketResult.rows[0].id;

        // 2. Créer le premier message dans le thread
        await client.query(
            'INSERT INTO support_messages (ticket_id, sender_id, message) VALUES ($1, $2, $3)',
            [ticketId, req.user.id, message]
        );

        // 3. Notifier les admins par Socket.io
        emitToAdmin('support_new_ticket', {
            id: ticketId,
            sujet,
            user_nom: req.user.nom,
            user_email: req.user.email
        });

        // 4. Créer une notification en base pour les admins
        await client.query('COMMIT');

        // Envoyer Emails (non-bloquant)
        sendSupportConfirmationEmail(req.user.email, req.user.prenom || req.user.nom, ticketId, sujet)
            .catch(err => console.error('Erreur email confirmation support:', err));
        
        sendAdminSupportAlertEmail(ticketId, req.user.nom, req.user.email, sujet)
            .catch(err => console.error('Erreur email admin support:', err));

        res.status(201).json(ticketResult.rows[0]);
    } catch (err) {
        await client.query('ROLLBACK');
        console.error('Erreur POST /api/support:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    } finally {
        client.release();
    }
});

// GET /api/support/me - Voir mes tickets
router.get('/me', authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM support_tickets WHERE user_id = $1 ORDER BY date_creation DESC',
            [req.user.id]
        );
        res.json(result.rows);
    } catch (err) {
        console.error('Erreur GET /api/support/me:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// GET /api/support/:id/messages - Voir les messages d'un ticket
router.get('/:id/messages', authMiddleware, async (req, res) => {
    try {
        // Vérifier que le ticket appartient à l'utilisateur ou qu'il est admin
        const ticketCheck = await pool.query('SELECT user_id FROM support_tickets WHERE id = $1', [req.params.id]);
        if (ticketCheck.rows.length === 0) return res.status(404).json({ error: 'Ticket non trouvé' });
        
        if (ticketCheck.rows[0].user_id !== req.user.id && req.user.type !== 'admin') {
            return res.status(403).json({ error: 'Accès refusé' });
        }

        const result = await pool.query(
            `SELECT m.*, u.nom as sender_nom, u.avatar_url as sender_avatar, u.type as sender_type
             FROM support_messages m
             LEFT JOIN utilisateurs u ON m.sender_id = u.id
             WHERE m.ticket_id = $1
             ORDER BY m.created_at ASC`,
            [req.params.id]
        );
        res.json(result.rows);
    } catch (err) {
        console.error('Erreur GET /api/support/:id/messages:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// POST /api/support/:id/messages - Répondre à un ticket
router.post('/:id/messages', authMiddleware, async (req, res) => {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: 'Message requis' });

    try {
        // Vérifier accès
        const ticketCheck = await pool.query('SELECT user_id, sujet, status FROM support_tickets WHERE id = $1', [req.params.id]);
        if (ticketCheck.rows.length === 0) return res.status(404).json({ error: 'Ticket non trouvé' });
        
        const isUser = ticketCheck.rows[0].user_id === req.user.id;
        const isAdmin = req.user.type === 'admin';

        if (!isUser && !isAdmin) {
            return res.status(403).json({ error: 'Accès refusé' });
        }

        // Ajouter le message
        const result = await pool.query(
            'INSERT INTO support_messages (ticket_id, sender_id, message) VALUES ($1, $2, $3) RETURNING *',
            [req.params.id, req.user.id, message]
        );

        // Mettre à jour le statut et la date de réponse si admin
        if (isAdmin) {
            await pool.query(
                "UPDATE support_tickets SET status = 'resolu', reponse_admin = $1, date_reponse = NOW() WHERE id = $2",
                [message, req.params.id]
            );
            
            // Notifier l'utilisateur
            const { emitToUser } = require('../socket');
            emitToUser(ticketCheck.rows[0].user_id, 'support_reply', {
                ticket_id: req.params.id,
                message,
                sujet: ticketCheck.rows[0].sujet
            });
            
            await pool.query(
                `INSERT INTO notifications (user_id, type, titre, contenu, lien)
                 VALUES ($1, 'support', 'Nouvelle réponse support', $2, $3)`,
                [ticketCheck.rows[0].user_id, `L'équipe Assobis a répondu à votre ticket : ${ticketCheck.rows[0].sujet}`, `/dashboard/assistance?id=${req.params.id}`]
            );
        } else {
            // Si l'utilisateur répond, on remet le ticket en attente si besoin
            await pool.query(
                "UPDATE support_tickets SET status = 'en_attente' WHERE id = $1",
                [req.params.id]
            );
            
            // Notifier les admins
            emitToAdmin('support_new_message', {
                ticket_id: req.params.id,
                message,
                user_nom: req.user.nom
            });

            await pool.query(
                `INSERT INTO notifications (user_id, type, titre, contenu, lien)
                 SELECT id, 'support', 'Nouveau message support', $1, $2
                 FROM utilisateurs WHERE type = 'admin'`,
                [`Nouveau message de ${req.user.nom} sur le ticket : ${ticketCheck.rows[0].sujet}`, `/admin/assistance?id=${req.params.id}`]
            );
        }

        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('Erreur POST /api/support/:id/messages:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// GET /api/support/admin - Liste pour les admins
router.get('/admin', authMiddleware, async (req, res) => {
    if (req.user.type !== 'admin') {
        return res.status(403).json({ error: 'Accès refusé' });
    }
    try {
        const result = await pool.query(
            `SELECT s.*, u.nom as user_nom, u.prenom as user_prenom, u.email as user_email, u.type as user_type 
             FROM support_tickets s 
             JOIN utilisateurs u ON s.user_id = u.id 
             ORDER BY s.date_creation DESC`
        );
        res.json(result.rows);
    } catch (err) {
        console.error('Erreur GET /api/support/admin:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// PUT /api/support/admin/:id - Ancienne route de réponse (gardée pour compatibilité ou mise à jour statut)
router.put('/admin/:id', authMiddleware, async (req, res) => {
    if (req.user.type !== 'admin') {
        return res.status(403).json({ error: 'Accès refusé' });
    }
    const { status } = req.body;

    try {
        const result = await pool.query(
            `UPDATE support_tickets SET 
                status = $1
             WHERE id = $2 RETURNING *`,
            [status || 'resolu', req.params.id]
        );
        res.json(result.rows[0]);
    } catch (err) {
        console.error('Erreur PUT /api/support/admin/:id:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

module.exports = router;
