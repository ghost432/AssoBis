const pool = require('../config/db');
const { createNotification } = require('../utils/notificationService');
const { sendProfileIncompleteEmail, sendPremiumUpsellEmail } = require('../utils/mailer');

/**
 * Service pour gérer la complétude des profils et les alertes
 */
class ProfileService {
    /**
     * Vérifie si un profil est incomplet et envoie une alerte si nécessaire
     * @param {number} userId - ID de l'utilisateur
     */
    static async checkAndNotifyIncompleteProfile(userId) {
        try {
            // Récupérer l'utilisateur et la date de la dernière alerte
            const result = await pool.query(
                `SELECT id, nom, prenom, email, type, bio, avatar_url, competences, localisation, secteur, titre_professionnel, last_profile_alert 
                 FROM utilisateurs WHERE id = $1`,
                [userId]
            );

            if (result.rows.length === 0) return;
            const user = result.rows[0];

            // Ne pas alerter plus d'une fois tous les 7 jours
            const oneWeekAgo = new Date();
            oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
            if (user.last_profile_alert && new Date(user.last_profile_alert) > oneWeekAgo) {
                return;
            }

            const missingFields = [];
            if (!user.bio) missingFields.push('Une biographie pour vous présenter');
            if (!user.avatar_url) missingFields.push('Une photo de profil pour instaurer la confiance');
            if (!user.localisation) missingFields.push('Votre localisation (ville/région)');
            if (!user.secteur) missingFields.push('Votre secteur d\'activité');

            if (user.type === 'associe' || user.type === 'investisseur') {
                if (!user.competences) missingFields.push('Vos compétences clés');
                if (!user.titre_professionnel) missingFields.push('Votre titre professionnel');
            }

            // Si le profil est incomplet (plus de 2 champs manquants par exemple, ou juste s'il manque des trucs)
            if (missingFields.length > 0) {
                // Envoyer Notification
                await createNotification({
                    userId: user.id,
                    type: 'systeme',
                    titre: 'Boostez votre profil ! 🚀',
                    contenu: `Complétez votre profil pour être plus visible auprès des porteurs de projets.`,
                    lien: '/dashboard/profil'
                });

                // Envoyer Email
                await sendProfileIncompleteEmail(user.email, user.prenom || user.nom, missingFields);

                // Mettre à jour la date de dernière alerte
                await pool.query(
                    'UPDATE utilisateurs SET last_profile_alert = NOW() WHERE id = $1',
                    [user.id]
                );
            }
        } catch (err) {
            console.error('❌ Erreur checkAndNotifyIncompleteProfile:', err);
        }
    }

    /**
     * Vérifie si un utilisateur est en offre gratuite et propose le passage au Premium
     * @param {number} userId - ID de l'utilisateur
     */
    static async checkAndNotifyPremiumUpsell(userId) {
        try {
            const result = await pool.query(
                `SELECT id, nom, prenom, email, type, current_plan, last_premium_alert 
                 FROM utilisateurs WHERE id = $1`,
                [userId]
            );

            if (result.rows.length === 0) return;
            const user = result.rows[0];

            // Ne proposer qu'aux utilisateurs en plan "Gratuit"
            if (user.current_plan !== 'Gratuit') return;

            // Ne pas alerter plus d'une fois tous les 15 jours
            const fifteenDaysAgo = new Date();
            fifteenDaysAgo.setDate(fifteenDaysAgo.getDate() - 15);
            if (user.last_premium_alert && new Date(user.last_premium_alert) > fifteenDaysAgo) {
                return;
            }

            // Envoyer Notification
            await createNotification({
                userId: user.id,
                type: 'systeme',
                titre: 'Passez au Premium ! 💎',
                contenu: `Débloquez le matching IA illimité et boostez votre visibilité.`,
                lien: '/dashboard/abonnement'
            });

            // Envoyer Email
            await sendPremiumUpsellEmail(user.email, user.prenom || user.nom, user.type);

            // Mettre à jour la date de dernière alerte
            await pool.query(
                'UPDATE utilisateurs SET last_premium_alert = NOW() WHERE id = $1',
                [user.id]
            );
        } catch (err) {
            console.error('❌ Erreur checkAndNotifyPremiumUpsell:', err);
        }
    }
}

module.exports = ProfileService;
