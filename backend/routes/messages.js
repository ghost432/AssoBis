const express = require('express');
const pool = require('../config/db');
const { authMiddleware } = require('../middleware/auth');
const { sendNewMessageEmail } = require('../utils/mailer');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const router = express.Router();

// Configuration Multer pour les pièces jointes des messages
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = 'public/uploads/messages';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'msg-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png|webp|pdf|doc|docx|xls|xlsx|txt/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error("Format de fichier non supporté"));
    }
});

// POST /api/messages/upload - Upload d'une pièce jointe (image ou document)
router.post('/upload', authMiddleware, upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'Aucun fichier téléchargé' });
    }
    const pjUrl = `/public/uploads/messages/${req.file.filename}`;
    res.json({ pjUrl });
});

// GET /api/messages - Conversations de l'utilisateur
router.get('/', authMiddleware, async (req, res) => {
    try {
        // Toutes les conversations (groupées par destinataire)
        const result = await pool.query(`
      SELECT DISTINCT ON (partner.id)
        m.id, m.contenu, m.date_envoi, m.lu,
        partner.id as partner_id, partner.nom as partner_nom, partner.avatar_url as partner_avatar,
        partner.type as partner_type,
        (SELECT COUNT(*) FROM messages WHERE receiver_id = $1 AND sender_id = partner.id AND lu = FALSE) as non_lus
      FROM messages m
      JOIN utilisateurs partner ON (
        CASE WHEN m.sender_id = $1 THEN m.receiver_id ELSE m.sender_id END = partner.id
      )
      WHERE m.sender_id = $1 OR m.receiver_id = $1
      ORDER BY partner.id, m.date_envoi DESC
    `, [req.user.id]);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// GET /api/messages/notifications - Notifications utilisateur
router.get('/notifications', authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM notifications WHERE user_id = $1 ORDER BY date_creation DESC LIMIT 50',
            [req.user.id]
        );
        res.json(result.rows);
    } catch (err) {
        const fs = require('fs');
        const path = require('path');
        const errorLog = `[${new Date().toISOString()}] ERROR in /api/messages/notifications\n${err.stack}\n\n`;
        fs.appendFileSync(path.join(__dirname, '../error_debug.log'), errorLog);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// PUT /api/messages/notifications/read-all
router.put('/notifications/read-all', authMiddleware, async (req, res) => {
    try {
        await pool.query('UPDATE notifications SET lue = TRUE WHERE user_id = $1', [req.user.id]);
        res.json({ success: true });
    } catch (err) {
        const fs = require('fs');
        const path = require('path');
        const errorLog = `[${new Date().toISOString()}] ERROR in /api/messages/notifications/read-all\n${err.stack}\n\n`;
        fs.appendFileSync(path.join(__dirname, '../error_debug.log'), errorLog);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// GET /api/messages/:partnerId - Messages avec un utilisateur spécifique
router.get('/:partnerId', authMiddleware, async (req, res) => {
    const partnerId = parseInt(req.params.partnerId);
    if (isNaN(partnerId)) {
        return res.status(400).json({ error: 'ID partenaire invalide' });
    }
    const limit = parseInt(req.query.limit) || 50;
    const offset = parseInt(req.query.offset) || 0;

    try {
        const result = await pool.query(`
      SELECT m.*, u.nom as sender_nom, u.avatar_url as sender_avatar
      FROM messages m
      LEFT JOIN utilisateurs u ON m.sender_id = u.id
      WHERE (m.sender_id = $1 AND m.receiver_id = $2)
         OR (m.sender_id = $2 AND m.receiver_id = $1)
      ORDER BY m.date_envoi DESC
      LIMIT $3 OFFSET $4
    `, [req.user.id, partnerId, limit, offset]);

        // On renvoie les messages par ordre chronologique pour le frontend
        const messages = [...result.rows].reverse();

        // Marquer comme lu
        await pool.query(
            'UPDATE messages SET lu = TRUE WHERE receiver_id = $1 AND sender_id = $2',
            [req.user.id, partnerId]
        );
        res.json(messages);
    } catch (err) {
        const fs = require('fs');
        const path = require('path');
        const errorLog = `[${new Date().toISOString()}] ERROR in /api/messages/:partnerId\n${err.stack}\n\n`;
        fs.appendFileSync(path.join(__dirname, '../error_debug.log'), errorLog);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

const { createNotification } = require('../utils/notificationService');

// POST /api/messages - Envoyer un message
router.post('/', authMiddleware, async (req, res) => {
    const { receiver_id, contenu, pj_url } = req.body;
    if (!receiver_id || !contenu) return res.status(400).json({ error: 'receiver_id et contenu requis' });
    if (parseInt(receiver_id) === req.user.id) return res.status(400).json({ error: 'Vous ne pouvez pas vous envoyer un message' });

    try {
        // Check if it's a new conversation
        const existingConv = await pool.query(
            'SELECT id FROM messages WHERE (sender_id = $1 AND receiver_id = $2) OR (sender_id = $2 AND receiver_id = $1) LIMIT 1',
            [req.user.id, receiver_id]
        );

        if (existingConv.rows.length === 0) {
            // New conversation, check limits
            const planRes = await pool.query(
                `SELECT pp.limit_discussions, pp.unlimited_discussions 
                 FROM pricing_plans pp
                 JOIN utilisateurs u ON u.current_plan = pp.name
                 WHERE u.id = $1`,
                [req.user.id]
            );

            if (planRes.rows.length > 0) {
                const { limit_discussions, unlimited_discussions } = planRes.rows[0];

                if (!unlimited_discussions && limit_discussions !== null) {
                    // Count unique conversations started in the last 30 days
                    const countRes = await pool.query(
                        `SELECT COUNT(DISTINCT CASE WHEN sender_id = $1 THEN receiver_id ELSE sender_id END) 
                         FROM messages 
                         WHERE (sender_id = $1 OR receiver_id = $1) 
                         AND date_envoi > NOW() - INTERVAL '30 days'`,
                        [req.user.id]
                    );
                    const currentConvs = parseInt(countRes.rows[0].count);

                    if (currentConvs >= limit_discussions) {
                        await createNotification({
                            userId: req.user.id,
                            type: 'limite',
                            titre: 'Limite atteinte ⚠️',
                            contenu: `Vous avez atteint votre limite de ${limit_discussions} nouvelles discussions pour ce mois.`,
                            lien: '/dashboard/abonnement'
                        });
                        return res.status(403).json({ 
                            error: 'Limite de discussions atteinte', 
                            message: `Votre forfait limite à ${limit_discussions} nouvelles discussions par mois.` 
                        });
                    }
                }
            }
        }

        const result = await pool.query(
            'INSERT INTO messages (sender_id, receiver_id, contenu, pj_url) VALUES ($1, $2, $3, $4) RETURNING *',
            [req.user.id, receiver_id, contenu, pj_url]
        );

        // Real-time Notification
        await createNotification({
            userId: receiver_id,
            type: 'nouveau_message',
            titre: 'Nouveau message 💬',
            contenu: `Vous avez reçu un message de ${req.user.nom}`,
            lien: `/dashboard/messages?partnerId=${req.user.id}`
        });

        // Notifier l'expéditeur (confirmation d'envoi)
        await createNotification({
            userId: req.user.id,
            type: 'message_envoye',
            titre: 'Message envoyé 💬',
            contenu: 'Votre message a bien été transmis.',
            lien: `/dashboard/messages?partnerId=${receiver_id}`
        });

        // Envoyer Email (non-bloquant)
        const receiverRes = await pool.query('SELECT nom, prenom, email FROM utilisateurs WHERE id = $1', [receiver_id]);
        if (receiverRes.rows.length > 0) {
            const receiver = receiverRes.rows[0];
            sendNewMessageEmail(receiver.email, receiver.prenom || receiver.nom, req.user.nom, contenu)
                .catch(err => console.error('Erreur email message:', err));
        }

        res.status(201).json(result.rows[0]);
    } catch (err) {
        const fs = require('fs');
        const path = require('path');
        const errorLog = `[${new Date().toISOString()}] ERROR in /api/messages\n${err.stack}\n\n`;
        fs.appendFileSync(path.join(__dirname, '../error_debug.log'), errorLog);
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});


module.exports = router;
