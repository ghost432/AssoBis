const express = require('express');
const pool = require('../config/db');
const { authMiddleware, optionalAuthMiddleware } = require('../middleware/auth');
const { calculateMatchScore } = require('../services/matchingService');
const { sendSmartMatchEmail } = require('../utils/mailer');
const ProfileService = require('../services/profileService');

const router = express.Router();

// GET /api/users - Liste tous les utilisateurs (talents/associés/investisseurs)
router.get('/', async (req, res) => {
    const { type, localisation, secteur, budget_min, budget_max, search, q, page = 1, limit = 12 } = req.query;
    const searchTerm = q || search;
    const offset = (page - 1) * limit;

    let query = `SELECT u.id, u.nom, u.email, u.type, u.localisation, u.bio, u.competences, u.budget, u.secteur, u.avatar_url, u.linkedin_url, u.disponibilite, u.date_inscription, u.slug,
        u.participation_max, u.show_phone_public, u.show_email_public, u.competences_manageriales, u.motivations_entreprendre,
        u.niveau_diplome, u.formation_experience, u.type_association_recherche, u.liker_auto_matching,
        u.show_email_matching, u.show_phone_matching, u.recommandations_activees, u.date_naissance, u.lien_rdv, u.current_plan, u.featured_until,
        (u.featured_until > NOW()) as is_featured,
        pp.has_badge
        FROM utilisateurs u
        LEFT JOIN pricing_plans pp ON u.current_plan = pp.name AND pp.type = u.type
        WHERE u.actif = TRUE`;
    const params = [];
    let paramIdx = 1;

    if (type) { query += ` AND u.type = $${paramIdx++}`; params.push(type); }
    if (localisation) { query += ` AND u.localisation ILIKE $${paramIdx++}`; params.push(`%${localisation}%`); }
    if (secteur) { query += ` AND u.secteur ILIKE $${paramIdx++}`; params.push(`%${secteur}%`); }
    if (budget_min) { query += ` AND u.budget >= $${paramIdx++}`; params.push(budget_min); }
    if (budget_max) { query += ` AND u.budget <= $${paramIdx++}`; params.push(budget_max); }
    if (searchTerm) {
        query += ` AND (u.nom ILIKE $${paramIdx} OR u.email ILIKE $${paramIdx} OR u.competences ILIKE $${paramIdx} OR u.bio ILIKE $${paramIdx} OR u.titre_professionnel ILIKE $${paramIdx})`;
        params.push(`%${searchTerm}%`);
        paramIdx++;
    }

    query += ` ORDER BY is_featured DESC, u.date_inscription DESC LIMIT $${paramIdx++} OFFSET $${paramIdx++}`;
    params.push(limit, offset);

    try {
        const result = await pool.query(query, params);
        const countResult = await pool.query('SELECT COUNT(*) FROM utilisateurs WHERE actif = TRUE');
        res.json({
            users: result.rows,
            total: parseInt(countResult.rows[0].count),
            page: parseInt(page),
            pages: Math.ceil(countResult.rows[0].count / limit)
        });
    } catch (err) {
        console.error('Erreur GET /api/users:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// GET /api/users/:identifier - Profil utilisateur (ID ou Slug)
router.get('/:identifier', optionalAuthMiddleware, async (req, res) => {
    const { identifier } = req.params;
    const isId = /^\d+$/.test(identifier);

    try {
        const result = await pool.query(
            `SELECT u.id, u.nom, u.email, u.type, u.localisation, u.bio, u.competences, u.budget, u.secteur,
        u.avatar_url, u.linkedin_url, u.website_url, u.disponibilite, u.date_inscription, u.slug,
        u.prenom, u.telephone, u.adresse, u.ville, u.code_postal,
        u.facebook_url, u.tiktok_url, u.instagram_url, u.social_type,
        u.description_projet, u.besoins, u.titre_professionnel, u.experience_annees,
        u.participation_max, u.show_phone_public, u.show_email_public, u.competences_manageriales, u.motivations_entreprendre,
        u.niveau_diplome, u.formation_experience, u.type_association_recherche, u.liker_auto_matching,
        u.show_email_matching, u.show_phone_matching, u.recommandations_activees, u.date_naissance, u.lien_rdv, u.current_plan,
        pp.has_badge,
        (SELECT json_agg(p.*) FROM projets p WHERE p.porteur_id = u.id) as projets
       FROM utilisateurs u 
       LEFT JOIN pricing_plans pp ON u.current_plan = pp.name AND pp.type = u.type
       WHERE (u.${isId ? 'id' : 'slug'} = $1) AND u.actif = TRUE`,
            [isId ? parseInt(identifier) : identifier]
        );
        if (result.rows.length === 0) return res.status(404).json({ error: 'Utilisateur non trouvé' });
        
        let userProfile = result.rows[0];
        const isSelf = req.user && req.user.id === userProfile.id;
        const isAdmin = req.user && req.user.type === 'admin';
        
        // Fetch viewer's plan settings
        let contactVisibility = 'none';
        if (req.user) {
            const planRes = await pool.query(
                `SELECT contact_visibility FROM pricing_plans WHERE name = $1`,
                [req.user.current_plan]
            );
            contactVisibility = planRes.rows.length > 0 ? planRes.rows[0].contact_visibility : 'none';
        }

        const canSeeAll = isSelf || isAdmin || contactVisibility === 'full';

        if (!canSeeAll) {
            if (contactVisibility === 'partial') {
                // Masking logic
                if (userProfile.email) {
                    const [user, domain] = userProfile.email.split('@');
                    userProfile.email = `${user.substring(0, 3)}***@${domain}`;
                }
                if (userProfile.telephone) {
                    userProfile.telephone = `${userProfile.telephone.substring(0, 4)}*******`;
                }
            } else {
                // 'none' or not logged in
                userProfile.email = null;
                userProfile.telephone = null;
            }
        }

        // --- TRACK PROFILE VISIT ---
        if (req.user && req.user.id !== userProfile.id && !isAdmin) {
            try {
                // Prevent duplicate visits within 24h
                const visitCheck = await pool.query(
                    "SELECT id FROM profile_visits WHERE profile_id = $1 AND visitor_id = $2 AND visited_at > NOW() - INTERVAL '24 hours'",
                    [userProfile.id, req.user.id]
                );
                
                if (visitCheck.rows.length === 0) {
                    await pool.query(
                        "INSERT INTO profile_visits (profile_id, visitor_id) VALUES ($1, $2)",
                        [userProfile.id, req.user.id]
                    );

                    // Send notification to profile owner
                    await createNotification({
                        userId: userProfile.id,
                        type: 'visite',
                        titre: 'Nouveau visiteur ! 👀',
                        contenu: `${req.user.prenom || req.user.nom} a consulté votre profil.`,
                        lien: '/dashboard/vues-profil'
                    });
                }
            } catch (vErr) {
                console.error('Error tracking profile visit:', vErr);
            }
        }

        res.json(userProfile);
    } catch (err) {
        console.error('Erreur GET /api/users/:identifier:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// PUT /api/users/:id - Modifier son profil
router.put('/:id', authMiddleware, async (req, res) => {
    if (req.user.id !== parseInt(req.params.id)) {
        return res.status(403).json({ error: 'Action non autorisée' });
    }

    const {
        nom, prenom, localisation, bio, competences, budget, secteur,
        linkedin_url, website_url, disponibilite, avatar_url,
        telephone, adresse, ville, code_postal,
        facebook_url, tiktok_url, instagram_url, social_type,
        description_projet, besoins, titre_professionnel, experience_annees,
        participation_max, show_phone_public, show_email_public, competences_manageriales, motivations_entreprendre,
        niveau_diplome, formation_experience, type_association_recherche, liker_auto_matching,
        show_email_matching, show_phone_matching, recommandations_activees,
        date_naissance, lien_rdv
    } = req.body;

    // Sanitization des champs numériques pour éviter les erreurs de cast (chaîne vide -> null)
    const sanitizedBudget = (budget === '' || budget === undefined) ? null : budget;
    const sanitizedExperience = (experience_annees === '' || experience_annees === undefined) ? null : experience_annees;
    const sanitizedBirthdate = (date_naissance === '' || date_naissance === undefined) ? null : date_naissance;

    try {
        const result = await pool.query(
            `UPDATE utilisateurs SET
                nom = $1,
                prenom = $2,
                localisation = $3,
                bio = $4,
                competences = $5,
                budget = $6,
                secteur = $7,
                linkedin_url = $8,
                website_url = $9,
                disponibilite = $10,
                avatar_url = $11,
                telephone = $12,
                adresse = $13,
                ville = $14,
                code_postal = $15,
                facebook_url = $16,
                tiktok_url = $17,
                instagram_url = $18,
                social_type = $19,
                description_projet = $20,
                besoins = $21,
                titre_professionnel = $22,
                experience_annees = $23,
                participation_max = $24,
                show_phone_public = $25,
                show_email_public = $26,
                competences_manageriales = $27,
                motivations_entreprendre = $28,
                niveau_diplome = $29,
                formation_experience = $30,
                type_association_recherche = $31,
                liker_auto_matching = $32,
                show_email_matching = $33,
                show_phone_matching = $34,
                recommandations_activees = $35,
                date_naissance = $36,
                lien_rdv = $37
            WHERE id = $38
            RETURNING * `,
            [
                nom || null, 
                prenom || null, 
                localisation || null, 
                bio || null, 
                competences || null, 
                sanitizedBudget, 
                secteur || null,
                linkedin_url || null, 
                website_url || null, 
                disponibilite || null, 
                avatar_url || null,
                telephone || null, 
                adresse || null, 
                ville || null, 
                code_postal || null,
                facebook_url || null, 
                tiktok_url || null, 
                instagram_url || null, 
                social_type || 'personnel',
                description_projet || null, 
                besoins || null, 
                titre_professionnel || null, 
                experience_annees || null,
                participation_max || 0, 
                show_phone_public ?? false, 
                show_email_public ?? false, 
                competences_manageriales || null, 
                motivations_entreprendre || null,
                niveau_diplome || null, 
                formation_experience || null, 
                type_association_recherche || null, 
                liker_auto_matching ?? true,
                show_email_matching ?? false, 
                show_phone_matching ?? false, 
                recommandations_activees ?? true,
                sanitizedBirthdate, 
                lien_rdv || null,
                req.params.id
            ]
        );

        // Vérifier la complétude du profil (non-bloquant) après la mise à jour
        ProfileService.checkAndNotifyIncompleteProfile(req.user.id)
            .catch(err => console.error('Erreur check profil update:', err));

        // Matching Scan (Non-bloquant)
        (async () => {
            try {
                const updatedUser = result.rows[0];
                if (updatedUser.type === 'investisseur') {
                    const projects = await pool.query("SELECT * FROM projets WHERE statut = 'actif'");
                    for (const proj of projects.rows) {
                        const match = calculateMatchScore(updatedUser, proj);
                        if (match.score >= 70) {
                            await createNotification({
                                userId: updatedUser.id,
                                type: 'matching',
                                titre: 'Nouveau match IA détecté ! 🤖',
                                contenu: `Votre profil mis à jour matche à ${match.score}% avec le projet "${proj.titre}".`,
                                lien: `/dashboard/matching`
                            });
                            await sendSmartMatchEmail(updatedUser.email, updatedUser.prenom || updatedUser.nom, proj.titre, match.score);
                        }
                    }
                }
            } catch (err) {
                console.error('Erreur scan matching après update profil:', err);
            }
        })();

        res.json(result.rows[0]);
    } catch (err) {
        console.error('Erreur PUT /api/users/:id:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// PUT /api/users/me/settings - Modifier ses préférences (notifications, matching)
router.put('/me/settings', authMiddleware, async (req, res) => {
    const { email_notifs_enabled, push_notifs_enabled, recommandations_activees } = req.body;

    try {
        const result = await pool.query(
            `UPDATE utilisateurs SET
                email_notifs_enabled = COALESCE($1, email_notifs_enabled),
                push_notifs_enabled = COALESCE($2, push_notifs_enabled),
                recommandations_activees = COALESCE($3, recommandations_activees)
             WHERE id = $4 RETURNING email_notifs_enabled, push_notifs_enabled, recommandations_activees`,
            [email_notifs_enabled, push_notifs_enabled, recommandations_activees, req.user.id]
        );
        res.json(result.rows[0]);
    } catch (err) {
        console.error('Erreur PUT /me/settings:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// DELETE /api/users/me - Désactiver son compte
router.delete('/me', authMiddleware, async (req, res) => {
    try {
        await pool.query('UPDATE utilisateurs SET actif = FALSE WHERE id = $1', [req.user.id]);
        res.json({ message: 'Compte désactivé avec succès' });
    } catch (err) {
        console.error('Erreur DELETE /me:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// GET /api/users/match/project/:projectId - Liste les talents qui matchent un projet (pour les porteurs)
router.get('/match/project/:projectId', authMiddleware, async (req, res) => {
    try {
        const { projectId } = req.params;
        const projectRes = await pool.query('SELECT * FROM projets WHERE id = $1', [projectId]);
        
        if (projectRes.rows.length === 0) return res.status(404).json({ error: 'Projet non trouvé' });
        const project = projectRes.rows[0];

        // Seul le porteur du projet ou un admin peut voir les matches détaillés
        if (project.porteur_id !== req.user.id && req.user.type !== 'admin') {
            return res.status(403).json({ error: 'Non autorisé' });
        }

        // Récupérer tous les talents/associés
        const usersRes = await pool.query("SELECT * FROM utilisateurs WHERE type = 'associe' AND actif = TRUE");
        
        const matchedUsers = usersRes.rows.map(user => {
            const match = calculateMatchScore(user, project);
            return {
                ...user,
                // On retire les infos sensibles du map
                password: null,
                match_score: match.score,
                match_details: match.details,
                match_description: match.description
            };
        })
        .filter(u => u.match_score >= 10) // Un minimum de matching
        .sort((a, b) => b.match_score - a.match_score);

        res.json(matchedUsers);
    } catch (err) {
        console.error('Erreur matching talents:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

const { createNotification } = require('../utils/notificationService');

// POST /api/users/use-credit - Utiliser un crédit pour mettre en avant son profil (1 semaine)
router.post('/use-credit', authMiddleware, async (req, res) => {
    try {
        // Vérifier si l'utilisateur a des crédits
        const userRes = await pool.query('SELECT credits, featured_until, nom, prenom FROM utilisateurs WHERE id = $1', [req.user.id]);
        if (userRes.rows.length === 0) return res.status(404).json({ error: 'Utilisateur non trouvé' });
        
        const user = userRes.rows[0];
        if (user.credits <= 0) {
            return res.status(400).json({ error: 'Crédits insuffisants', message: 'Vous avez besoin de 1 crédit pour mettre en avant votre profil.' });
        }

        // Déterminer la nouvelle date d'expiration (on cumule si déjà en cours)
        let newFeaturedUntil = new Date();
        if (user.featured_until && user.featured_until > new Date()) {
            newFeaturedUntil = new Date(user.featured_until);
        }
        newFeaturedUntil.setDate(newFeaturedUntil.getDate() + 7);

        // Déduire le crédit et mettre à jour featured_until
        const updateRes = await pool.query(
            'UPDATE utilisateurs SET credits = credits - 1, featured_until = $1 WHERE id = $2 RETURNING credits, featured_until',
            [newFeaturedUntil, req.user.id]
        );

        // Notifier l'utilisateur
        await createNotification({
            userId: req.user.id,
            type: 'systeme',
            titre: 'Profil mis en avant 🚀',
            contenu: `Vous avez utilisé 1 crédit. Votre profil sera mis en avant jusqu'au ${newFeaturedUntil.toLocaleDateString('fr-FR')}.`,
            lien: '/dashboard'
        });

        res.json({ 
            message: 'Crédit utilisé avec succès', 
            credits: updateRes.rows[0].credits, 
            featured_until: updateRes.rows[0].featured_until 
        });
    } catch (err) {
        console.error('Erreur use-credit:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// GET /api/users/profile-views - Voir qui a visité mon profil
router.get('/me/profile-views', authMiddleware, async (req, res) => {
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

        // 2. Fetch visitors
        const result = await pool.query(
            `SELECT pv.visited_at, u.id, u.nom, u.prenom, u.avatar_url, u.titre_professionnel, u.localisation, u.slug
             FROM profile_visits pv
             JOIN utilisateurs u ON pv.visitor_id = u.id
             WHERE pv.profile_id = $1
             ORDER BY pv.visited_at DESC
             LIMIT 50`,
            [req.user.id]
        );

        res.json(result.rows);
    } catch (err) {
        console.error('Erreur fetch profile views:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

module.exports = router;
