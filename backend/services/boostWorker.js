const pool = require('../config/db');
const mailer = require('../utils/mailer');

/**
 * Service pour gérer le boost automatique des profils Talents/Associés
 */
const checkAndProcessAutoBoosts = async () => {
    console.log(`[BoostWorker] 🔍 Vérification des boosts automatiques à ${new Date().toLocaleString()}`);
    
    const client = await pool.connect();
    try {
        // 1. Trouver les talents qui ont des crédits et dont le boost expire bientôt (ou n'est pas encore activé)
        // On cible ceux qui expirent dans moins de 24h pour assurer une continuité sans "trou"
        const query = `
            SELECT id, email, nom, prenom, credits, featured_until 
            FROM utilisateurs 
            WHERE (type = 'talent' OR type = 'associe') 
              AND credits > 0 
              AND (featured_until IS NULL OR featured_until < (NOW() + INTERVAL '24 hours'))
        `;
        
        const { rows: usersToBoost } = await client.query(query);
        
        if (usersToBoost.length === 0) {
            console.log('[BoostWorker] Aucun profil à booster pour le moment.');
            return;
        }

        console.log(`[BoostWorker] 🚀 Traitement de ${usersToBoost.length} boosts...`);

        for (const user of usersToBoost) {
            try {
                await client.query('BEGIN');

                // Déduire 1 crédit et prolonger featured_until
                const updateQuery = `
                    UPDATE utilisateurs 
                    SET credits = credits - 1,
                        featured_until = GREATEST(COALESCE(featured_until, NOW()), NOW()) + INTERVAL '7 days'
                    WHERE id = $1
                    RETURNING credits, featured_until
                `;
                
                const { rows: updatedRows } = await client.query(updateQuery, [user.id]);
                const updatedUser = updatedRows[0];

                // Créer une notification interne
                const notifQuery = `
                    INSERT INTO notifications (user_id, type, title, message, read)
                    VALUES ($1, 'system', $2, $3, false)
                `;
                const notifTitle = "Profil boosté ! 🚀";
                const notifMsg = `Votre profil est mis en avant pendant 7 jours. Il vous reste ${updatedUser.credits} crédits.`;
                await client.query(notifQuery, [user.id, notifTitle, notifMsg]);

                await client.query('COMMIT');

                // Envoyer l'email (en dehors de la transaction DB pour ne pas bloquer)
                const expiryDate = new Date(updatedUser.featured_until).toLocaleDateString('fr-FR');
                await mailer.sendBoostRenewedEmail(
                    user.email, 
                    user.prenom || user.nom, 
                    updatedUser.credits, 
                    expiryDate
                );

                console.log(`[BoostWorker] ✅ Boost traité pour ${user.email} (Crédits restants: ${updatedUser.credits})`);
            } catch (err) {
                await client.query('ROLLBACK');
                console.error(`[BoostWorker] ❌ Erreur pour l'utilisateur ${user.id}:`, err);
            }
        }
    } catch (error) {
        console.error('[BoostWorker] ❌ Erreur globale du worker:', error);
    } finally {
        client.release();
    }
};

/**
 * Démarre le worker avec un intervalle régulier
 */
const startBoostWorker = () => {
    // Exécuter une première fois au démarrage
    checkAndProcessAutoBoosts();
    
    // Puis toutes les 12 heures
    setInterval(checkAndProcessAutoBoosts, 12 * 60 * 60 * 1000);
    console.log('[BoostWorker] Worker démarré (Fréquence: 12h)');
};

module.exports = {
    checkAndProcessAutoBoosts,
    startBoostWorker
};
