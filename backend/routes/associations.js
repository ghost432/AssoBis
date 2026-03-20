const express = require('express');
const pool = require('../config/db');
const { authMiddleware } = require('../middleware/auth');
const { sendProposalEmail, sendMatchEmail, sendProposalConfirmationEmail } = require('../utils/mailer');
const { createNotification } = require('../utils/notificationService');

const router = express.Router();

// GET /api/associations - Propositions reçues (pour porteur) ou envoyées (pour investisseur)
router.get('/', authMiddleware, async (req, res) => {
    const { role } = req.query; // 'porteur' ou 'investisseur'
    try {
        let query, params;
        if (role === 'porteur') {
            query = `
        SELECT a.*, p.titre as projet_titre, p.secteur as projet_secteur,
          u.nom as investisseur_nom, u.avatar_url as investisseur_avatar,
          u.bio as investisseur_bio, u.budget as investisseur_budget,
          u.id as investisseur_id
        FROM associations a
        LEFT JOIN projets p ON a.id_projet = p.id
        LEFT JOIN utilisateurs u ON a.id_investisseur = u.id
        WHERE p.porteur_id = $1
        ORDER BY a.date_proposition DESC`;
            params = [req.user.id];
        } else {
            query = `
        SELECT a.*, p.titre as projet_titre, p.secteur as projet_secteur,
          u.nom as porteur_nom, u.avatar_url as porteur_avatar,
          u.id as porteur_id
        FROM associations a
        LEFT JOIN projets p ON a.id_projet = p.id
        LEFT JOIN utilisateurs u ON p.porteur_id = u.id
        WHERE a.id_investisseur = $1
        ORDER BY a.date_proposition DESC`;
            params = [req.user.id];
        }
        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// POST /api/associations - Proposer une association
router.post('/', authMiddleware, async (req, res) => {
    const { id_projet, message_intro } = req.body;
    if (!id_projet) return res.status(400).json({ error: 'id_projet requis' });

    try {
        // Check monthly limits
        const planRes = await pool.query(
            `SELECT pp.limit_proposals 
             FROM pricing_plans pp
             JOIN utilisateurs u ON u.current_plan = pp.name
             WHERE u.id = $1`,
            [req.user.id]
        );

        const limitProposals = planRes.rows.length > 0 ? planRes.rows[0].limit_proposals : null;

        if (limitProposals !== null) {
            const countRes = await pool.query(
                `SELECT COUNT(*) FROM associations 
                 WHERE id_investisseur = $1 AND date_proposition > NOW() - INTERVAL '30 days'`,
                [req.user.id]
            );
            const currentProposals = parseInt(countRes.rows[0].count);
            
            if (currentProposals >= limitProposals) {
                await createNotification({
                    userId: req.user.id,
                    type: 'limite',
                    titre: 'Limite atteinte ⚠️',
                    contenu: `Vous avez atteint votre limite de ${limitProposals} propositions pour ce mois.`,
                    lien: '/dashboard/abonnement'
                });
                return res.status(403).json({ 
                    error: 'Limite de propositions atteinte', 
                    message: `Votre forfait limite à ${limitProposals} propositions par mois.` 
                });
            }
        }

        const result = await pool.query(
            `INSERT INTO associations (id_projet, id_investisseur, message_intro)
       VALUES ($1, $2, $3)
       ON CONFLICT (id_projet, id_investisseur) DO NOTHING
       RETURNING *`,
            [id_projet, req.user.id, message_intro]
        );
        if (result.rows.length === 0) return res.status(409).json({ error: 'Proposition déjà envoyée' });

        // Créer une notification pour le porteur
        const projetRes = await pool.query(
            `SELECT p.porteur_id, p.titre, u.nom as porteur_nom, u.prenom as porteur_prenom, u.email as porteur_email 
             FROM projets p 
             JOIN utilisateurs u ON p.porteur_id = u.id 
             WHERE p.id = $1`, 
            [id_projet]
        );

        const senderRes = await pool.query('SELECT nom, prenom FROM utilisateurs WHERE id = $1', [req.user.id]);

        if (projetRes.rows.length > 0 && senderRes.rows.length > 0) {
            const projet = projetRes.rows[0];
            const sender = senderRes.rows[0];
            const porteurName = projet.porteur_prenom || projet.porteur_nom;
            const senderName = sender.prenom || sender.nom;

            await createNotification({
                userId: projet.porteur_id,
                type: 'nouvelle_proposition',
                titre: 'Nouvelle proposition reçue 💡',
                contenu: `${senderName} a envoyé une proposition pour "${projet.titre}"`,
                lien: `/dashboard/projets?tab=propositions`
            });

            // Email au porteur (non-bloquant)
            sendProposalEmail(projet.porteur_email, porteurName, senderName, projet.titre)
                .catch(err => console.error('Erreur email proposition:', err));

            // Notifier le talent (l'expéditeur)
            await createNotification({
                userId: req.user.id,
                type: 'proposition_envoyee',
                titre: 'Proposition transmise ! 🚀',
                contenu: `Votre proposition pour "${projet.titre}" a été envoyée.`,
                lien: `/dashboard/projets?tab=propositions`
            });

            // Email au talent (non-bloquant)
            sendProposalConfirmationEmail(req.user.email, senderName, projet.titre)
                .catch(err => console.error('Erreur email confirmation proposition:', err));
        }
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// PUT /api/associations/:id - Modifier le statut (accepter, refuser...)
router.put('/:id', authMiddleware, async (req, res) => {
    const { statut } = req.body;
    const validStatuts = ['en_attente', 'accepte', 'refuse', 'en_discussion', 'en_cours', 'conclu', 'ferme'];
    if (!validStatuts.includes(statut)) return res.status(400).json({ error: 'Statut invalide' });

    try {
        const result = await pool.query(
            `UPDATE associations SET statut = $1, date_mise_a_jour = NOW()
       WHERE id = $2 RETURNING *`,
            [statut, req.params.id]
        );
        if (result.rows.length === 0) return res.status(404).json({ error: 'Association non trouvée' });
        
        const assoc = await pool.query(
            `SELECT a.*, p.titre as projet_titre, p.porteur_id,
             u1.nom as porteur_nom, u1.prenom as porteur_prenom, u1.email as porteur_email,
             u2.nom as inv_nom, u2.prenom as inv_prenom, u2.email as inv_email
             FROM associations a
             JOIN projets p ON a.id_projet = p.id
             JOIN utilisateurs u1 ON p.porteur_id = u1.id
             JOIN utilisateurs u2 ON a.id_investisseur = u2.id
             WHERE a.id = $1`,
            [req.params.id]
        );

        if (assoc.rows.length > 0) {
            const data = assoc.rows[0];
            const porteurName = data.porteur_prenom || data.porteur_nom;
            const invName = data.inv_prenom || data.inv_nom;

            // Logique de notification selon le nouveau statut
            if (statut === 'en_cours') {
                // Notif Investisseur (Talent)
                await createNotification({
                    userId: data.id_investisseur,
                    type: 'match',
                    titre: 'Candidature acceptée ! 🚀',
                    contenu: `${porteurName} a accepté votre candidature pour "${data.projet_titre}". Les discussions sont en cours.`,
                    lien: `/dashboard/messages?partnerId=${data.porteur_id}`
                });
                // On peut aussi envoyer un email spécifique
                const { sendStatusUpdateEmail } = require('../utils/mailer');
                sendStatusUpdateEmail(data.inv_email, invName, 'acceptée (En cours)', data.projet_titre);
            } else if (statut === 'refuse') {
                 await createNotification({
                    userId: data.id_investisseur,
                    type: 'systeme',
                    titre: 'Mise à jour candidature 📋',
                    contenu: `Votre proposition pour "${data.projet_titre}" n'a pas été retenue.`,
                    lien: `/dashboard/projets`
                });
                
                // Email de refus poli
                const { sendRefusalEmail } = require('../utils/mailer');
                sendRefusalEmail(data.inv_email, invName, data.projet_titre);
            } else if (statut === 'conclu') {
                const isPorteur = req.user.id === data.porteur_id;
                const targetUserId = isPorteur ? data.id_investisseur : data.porteur_id;
                const actorName = isPorteur ? porteurName : invName;

                await createNotification({
                    userId: targetUserId,
                    type: 'systeme',
                    titre: 'Association conclue ! 🎉',
                    contenu: `${actorName} a marqué votre projet "${data.projet_titre}" comme conclu. Félicitations !`,
                    lien: `/dashboard/projets`
                });

                // Email de félicitations
                const { sendConclusionEmail } = require('../utils/mailer');
                const targetEmail = isPorteur ? data.inv_email : data.porteur_email;
                const targetName = isPorteur ? invName : porteurName;
                const actorNameEmail = isPorteur ? porteurName : invName;
                
                sendConclusionEmail(targetEmail, targetName, actorNameEmail, data.projet_titre);
                
                // Notif pour celui qui a fait l'action
                await createNotification({
                    userId: req.user.id,
                    type: 'systeme',
                    titre: 'Félicitations ! 🎉',
                    contenu: `Vous avez marqué le projet "${data.projet_titre}" comme conclu.`,
                    lien: `/dashboard/projets`
                });
            }
        }

        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

module.exports = router;
