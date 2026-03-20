const express = require('express');
const pool = require('../config/db');
const { authMiddleware } = require('../middleware/auth');
const { sendProfileVisitEmail, sendProjectVisitEmail } = require('../utils/mailer');
const { createNotification } = require('../utils/notificationService');

const router = express.Router();

// POST /api/visits - Enregistrer une visite
router.post('/', authMiddleware, async (req, res) => {
    const { profile_id } = req.body;
    const visitor_id = req.user.id;

    if (!profile_id) return res.status(400).json({ error: 'profile_id requis' });
    if (profile_id === visitor_id) return res.json({ message: 'Auto-visite non enregistrée' });

    try {
        // Enregistrer la visite
        await pool.query(
            'INSERT INTO profile_visits (profile_id, visitor_id) VALUES ($1, $2)',
            [profile_id, visitor_id]
        );

        // Créer une notification pour le propriétaire du profil
        const profileOwnerRes = await pool.query('SELECT nom, prenom, email FROM utilisateurs WHERE id = $1', [profile_id]);
        const visitorRes = await pool.query('SELECT nom, prenom FROM utilisateurs WHERE id = $1', [visitor_id]);
        
        if (profileOwnerRes.rows.length > 0 && visitorRes.rows.length > 0) {
            const owner = profileOwnerRes.rows[0];
            const visitor = visitorRes.rows[0];
            const visitorNom = visitor.prenom || visitor.nom;
            
            await createNotification({
                userId: profile_id,
                type: 'visite',
                titre: 'Nouvelle visite 👁️',
                contenu: `${visitorNom} a visité votre profil.`,
                lien: `/dashboard/profil`
            });

            // Envoyer l'email (non-bloquant)
            sendProfileVisitEmail(owner.email, owner.prenom || owner.nom, visitorNom)
                .catch(err => console.error('Erreur email visite:', err));
        }

        res.status(201).json({ message: 'Visite enregistrée' });
    } catch (err) {
        console.error('Erreur POST /api/visits:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// POST /api/visits/project - Enregistrer une visite sur un projet
router.post('/project', authMiddleware, async (req, res) => {
    const { projet_id } = req.body;
    const visitor_id = req.user.id;

    if (!projet_id) return res.status(400).json({ error: 'projet_id requis' });

    try {
        // Vérifier si le visiteur est le porteur du projet
        const projectRes = await pool.query('SELECT porteur_id, titre FROM projets WHERE id = $1', [projet_id]);
        if (projectRes.rows.length === 0) return res.status(404).json({ error: 'Projet non trouvé' });
        
        const project = projectRes.rows[0];
        if (project.porteur_id === visitor_id) return res.json({ message: 'Auto-visite non enregistrée' });

        // Enregistrer la visite
        await pool.query(
            'INSERT INTO projets_visits (projet_id, visitor_id) VALUES ($1, $2)',
            [projet_id, visitor_id]
        );

        // Notifier le porteur
        const visitorRes = await pool.query('SELECT nom, prenom FROM utilisateurs WHERE id = $1', [visitor_id]);
        if (visitorRes.rows.length > 0) {
            const visitor = visitorRes.rows[0];
            const visitorNom = visitor.prenom || visitor.nom;
            
            await createNotification({
                userId: project.porteur_id,
                type: 'visite_projet',
                titre: 'Visite sur votre projet 🚀',
                contenu: `${visitorNom} a consulté votre projet "${project.titre}".`,
                lien: `/dashboard/projets`
            });

            // Envoyer l'email au porteur
            const porteurRes = await pool.query('SELECT nom, prenom, email FROM utilisateurs WHERE id = $1', [project.porteur_id]);
            if (porteurRes.rows.length > 0) {
                const porteur = porteurRes.rows[0];
                sendProjectVisitEmail(porteur.email, porteur.prenom || porteur.nom, visitorNom, project.titre)
                    .catch(err => console.error('Erreur email visite projet:', err));
            }
        }

        res.status(201).json({ message: 'Visite projet enregistrée' });
    } catch (err) {
        console.error('Erreur POST /api/visits/project:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// GET /api/visits/me - Voir mes visiteurs (Profil)
router.get('/me', authMiddleware, async (req, res) => {
    try {
        // 1. Vérifier si le plan de l'utilisateur autorise cette vue
        const planRes = await pool.query(
            `SELECT pp.can_see_profile_views 
             FROM pricing_plans pp
             JOIN utilisateurs u ON u.current_plan = pp.name
             WHERE u.id = $1`,
            [req.user.id]
        );
        
        const canSee = planRes.rows.length > 0 ? planRes.rows[0].can_see_profile_views : false;
        
        if (!canSee && req.user.type !== 'admin') {
            return res.status(403).json({ 
                error: 'feature_locked', 
                message: 'Veuillez changer de plan d\'abonnement pour découvrir qui visite votre profil.' 
            });
        }

        const result = await pool.query(
            `SELECT v.*, u.nom as visitor_nom, u.avatar_url as visitor_avatar, u.slug as visitor_slug, u.titre_professionnel as visitor_titre
             FROM profile_visits v
             JOIN utilisateurs u ON v.visitor_id = u.id
             WHERE v.profile_id = $1
             ORDER BY v.visited_at DESC
             LIMIT 50`,
            [req.user.id]
        );
        res.json(result.rows);
    } catch (err) {
        console.error('Erreur GET /api/visits/me:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// GET /api/visits/count - Obtenir le nombre total de visites (profil + projets)
router.get('/count', authMiddleware, async (req, res) => {
    try {
        // Compter les visites de profil
        const profileRes = await pool.query(
            'SELECT COUNT(*) FROM profile_visits WHERE profile_id = $1',
            [req.user.id]
        );
        
        // Compter les visites de tous ses projets
        const projectRes = await pool.query(
            `SELECT COUNT(*) FROM projets_visits pv
             JOIN projets p ON pv.projet_id = p.id
             WHERE p.porteur_id = $1`,
            [req.user.id]
        );

        const totalVisits = parseInt(profileRes.rows[0].count) + parseInt(projectRes.rows[0].count);
        res.json({ count: totalVisits });
    } catch (err) {
        console.error('Erreur GET /api/visits/count:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// GET /api/visits/projects/me - Voir les visiteurs de mes projets
router.get('/projects/me', authMiddleware, async (req, res) => {
    try {
        // 1. Vérifier si le plan de l'utilisateur autorise cette vue
        const planRes = await pool.query(
            `SELECT pp.can_see_project_views 
             FROM pricing_plans pp
             JOIN utilisateurs u ON u.current_plan = pp.name
             WHERE u.id = $1`,
            [req.user.id]
        );
        
        const canSee = planRes.rows.length > 0 ? planRes.rows[0].can_see_project_views : false;
        
        if (!canSee && req.user.type !== 'admin') {
            return res.status(403).json({ 
                error: 'feature_locked', 
                message: 'Veuillez changer de plan d\'abonnement pour découvrir qui visite vos projets.' 
            });
        }

        const result = await pool.query(
            `SELECT pv.*, p.titre as projet_titre, p.slug as projet_slug,
                    u.nom as visitor_nom, u.avatar_url as visitor_avatar, u.slug as visitor_slug, u.titre_professionnel as visitor_titre
             FROM projets_visits pv
             JOIN projets p ON pv.projet_id = p.id
             JOIN utilisateurs u ON pv.visitor_id = u.id
             WHERE p.porteur_id = $1
             ORDER BY pv.visited_at DESC
             LIMIT 100`,
            [req.user.id]
        );
        res.json(result.rows);
    } catch (err) {
        console.error('Erreur GET /api/visits/projects/me:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

module.exports = router;
