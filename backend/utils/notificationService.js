const pool = require('../config/db');
const { emitToUser, emitToAdmin } = require('../socket');

/**
 * Créer et envoyer une notification
 * @param {Object} data 
 * @param {number} data.userId - ID du destinataire
 * @param {string} data.type - 'message', 'systeme', 'proposition', etc.
 * @param {string} data.titre - Titre court
 * @param {string} data.contenu - Message détaillé
 * @param {string} [data.lien] - URL de redirection (optionnel)
 */
const createNotification = async ({ userId, type, titre, contenu, lien }) => {
    try {
        const result = await pool.query(
            `INSERT INTO notifications (user_id, type, titre, contenu, lien) 
             VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [userId, type, titre, contenu, lien]
        );

        const notification = result.rows[0];

        // Émettre via socket pour le temps réel
        emitToUser(userId, 'new_notification', notification);

        return notification;
    } catch (err) {
        console.error('❌ Erreur createNotification:', err);
    }
};

/**
 * Notifier les administrateurs
 */
const notifyAdmins = async ({ titre, contenu, lien }) => {
    try {
        // Optionnel: On peut aussi enregistrer en DB pour chaque admin
        // Mais pour l'instant on émet juste un événement global "admin"
        emitToAdmin('notification', { titre, contenu, lien, type: 'admin_alert', created_at: new Date() });
    } catch (err) {
        console.error('❌ Erreur notifyAdmins:', err);
    }
};

module.exports = { createNotification, notifyAdmins };
