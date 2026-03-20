const express = require('express');
const pool = require('../config/db');
const { authMiddleware, optionalAuthMiddleware } = require('../middleware/auth');
const { slugify } = require('../utils/helpers');
const { sendLikeConfirmationEmail } = require('../utils/mailer');
const { calculateMatchScore } = require('../services/matchingService');
const { createNotification } = require('../utils/notificationService');

const router = express.Router();

// GET /api/projects - Listing projets avec filtres
router.get('/', optionalAuthMiddleware, async (req, res) => {
    const { secteur, localisation, budget_min, budget_max, statut = 'actif', mis_en_avant, porteur_id, page = 1, limit = 12 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
    SELECT p.*, u.nom as porteur_nom, u.avatar_url as porteur_avatar, u.localisation as porteur_localisation, u.slug as porteur_slug, u.current_plan as porteur_plan, pp.has_badge as porteur_has_badge,
    EXISTS(SELECT 1 FROM likes_projets lp WHERE lp.projet_id = p.id AND lp.utilisateur_id = $2) as is_liked,
    (SELECT json_agg(json_build_object(
        'id', a.id, 'investisseur_nom', inv.nom, 'investisseur_avatar', inv.avatar_url
    )) FROM associations a LEFT JOIN utilisateurs inv ON a.id_investisseur = inv.id
    WHERE a.id_projet = p.id) as associations,
    (p.mis_en_avant OR (p.boost_expires_at > NOW())) as is_boosted_effective
    FROM projets p
    LEFT JOIN utilisateurs u ON p.porteur_id = u.id
    LEFT JOIN pricing_plans pp ON u.current_plan = pp.name AND pp.type = 'porteur'
    WHERE p.statut = $1`;
    const params = [statut, req.user?.id || null];
    let paramIdx = 3;

    if (secteur) { query += ` AND p.secteur ILIKE $${paramIdx++}`; params.push(`%${secteur}%`); }
    if (localisation) { query += ` AND p.localisation ILIKE $${paramIdx++}`; params.push(`%${localisation}%`); }
    if (budget_min) { query += ` AND p.budget_recherche >= $${paramIdx++}`; params.push(budget_min); }
    if (budget_max) { query += ` AND p.budget_recherche <= $${paramIdx++}`; params.push(budget_max); }
    if (mis_en_avant === 'true') { query += ` AND (p.mis_en_avant = TRUE OR p.boost_expires_at > NOW())`; }
    if (porteur_id) { query += ` AND p.porteur_id = $${paramIdx++}`; params.push(porteur_id); }

    query += ` ORDER BY p.date_creation DESC LIMIT $${paramIdx++} OFFSET $${paramIdx++}`;
    params.push(limit, offset);

    try {
        const result = await pool.query(query, params);
        
        // Requête de comptage avec les mêmes filtres
        let countQuery = "SELECT COUNT(*) FROM projets p WHERE p.statut = $1";
        const countParams = [statut];
        let cIdx = 2;
        if (secteur) { countQuery += ` AND p.secteur ILIKE $${cIdx++}`; countParams.push(`%${secteur}%`); }
        if (localisation) { countQuery += ` AND p.localisation ILIKE $${cIdx++}`; countParams.push(`%${localisation}%`); }
        if (budget_min) { countQuery += ` AND p.budget_recherche >= $${cIdx++}`; countParams.push(budget_min); }
        if (budget_max) { countQuery += ` AND p.budget_recherche <= $${cIdx++}`; countParams.push(budget_max); }
        if (mis_en_avant === 'true') { countQuery += ` AND (p.mis_en_avant = TRUE OR p.boost_expires_at > NOW())`; }
        if (porteur_id) { countQuery += ` AND p.porteur_id = $${cIdx++}`; countParams.push(porteur_id); }

        const countRow = await pool.query(countQuery, countParams);
        
        // Calculer le score de matching si l'utilisateur est connecté
        let projects = result.rows;
        if (req.user) {
            const userRes = await pool.query('SELECT * FROM utilisateurs WHERE id = $1', [req.user.id]);
            if (userRes.rows.length > 0) {
                const user = userRes.rows[0];
                projects = projects.map(p => {
                    const match = calculateMatchScore(user, p);
                    return { ...p, match_score: match.score };
                });
            }
        }

        res.json({
            projects,
            total: parseInt(countRow.rows[0].count),
            page: parseInt(page),
            pages: Math.ceil(countRow.rows[0].count / limit)
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// GET /api/projects/:id
router.get('/:id', optionalAuthMiddleware, async (req, res) => {
    try {
        const isNumeric = /^\d+$/.test(req.params.id);
        const query = `
            SELECT p.*,
                u.nom as porteur_nom, u.email as porteur_email, u.avatar_url as porteur_avatar,
                u.bio as porteur_bio, u.linkedin_url as porteur_linkedin, u.slug as porteur_slug,
                u.current_plan as porteur_plan, pp.has_badge as porteur_has_badge,
                (SELECT json_agg(json_build_object(
                    'id', a.id, 'statut', a.statut, 'score_matching', a.score_matching,
                    'date_proposition', a.date_proposition,
                    'investisseur_nom', inv.nom, 'investisseur_avatar', inv.avatar_url
                )) FROM associations a LEFT JOIN utilisateurs inv ON a.id_investisseur = inv.id
                WHERE a.id_projet = p.id) as associations,
                EXISTS(SELECT 1 FROM likes_projets lp WHERE lp.projet_id = p.id AND lp.utilisateur_id = $2) as is_liked,
                (SELECT id FROM associations a WHERE a.id_projet = p.id AND a.id_investisseur = $2 LIMIT 1) as user_proposal_id
            FROM projets p
            LEFT JOIN utilisateurs u ON p.porteur_id = u.id
            LEFT JOIN pricing_plans pp ON u.current_plan = pp.name AND pp.type = 'porteur'
            WHERE ${isNumeric ? 'p.id = $1' : 'p.slug = $1'}`;
        
        const result = await pool.query(query, [req.params.id, req.user?.id || null]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'Projet non trouvé' });
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// POST /api/projects
router.post('/', authMiddleware, async (req, res) => {
    const { titre, description, secteur, budget, budget_recherche, localisation, technologies, image_url, site_url, images, videos, image_en_avant } = req.body;
    if (!titre || !description || !secteur) {
        return res.status(400).json({ error: 'Titre, description et secteur requis' });
    }

    // Sanitization des champs numériques pour éviter les erreurs de cast (chaîne vide -> null)
    const sanitizedBudget = (budget === '' || budget === undefined) ? null : budget;
    const sanitizedBudgetRecherche = (budget_recherche === '' || budget_recherche === undefined) ? null : budget_recherche;

    try {
        // Vérifier les limites du forfait
        const planRes = await pool.query(
            `SELECT pp.limit_projects 
             FROM pricing_plans pp
             JOIN utilisateurs u ON u.current_plan = pp.name
             WHERE u.id = $1`,
            [req.user.id]
        );

        const limitProjects = planRes.rows.length > 0 ? planRes.rows[0].limit_projects : 0;

        if (limitProjects > 0) {
            const countRes = await pool.query(
                "SELECT COUNT(*) FROM projets WHERE porteur_id = $1 AND statut = 'actif'",
                [req.user.id]
            );
            const currentProjects = parseInt(countRes.rows[0].count);

            if (currentProjects >= limitProjects) {
                return res.status(403).json({ 
                    error: 'Limite de projets atteinte',
                    message: `Votre forfait actuel vous permet de publier au maximum ${limitProjects} projets actifs.` 
                });
            }
        }
        const insertResult = await pool.query(
            `INSERT INTO projets (titre, description, secteur, budget, budget_recherche, localisation, technologies, image_url, site_url, porteur_id, images, videos, image_en_avant)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       RETURNING *`,
            [titre, description, secteur, sanitizedBudget, sanitizedBudgetRecherche, localisation, technologies, image_url, site_url, req.user.id, JSON.stringify(images || []), JSON.stringify(videos || []), image_en_avant || image_url]
        );
        
        const newProject = insertResult.rows[0];
        const slug = `${slugify(newProject.titre)}-${newProject.id}`;
        
        const result = await pool.query(
            'UPDATE projets SET slug = $1 WHERE id = $2 RETURNING *',
            [slug, newProject.id]
        );
        
        res.status(201).json(result.rows[0]);

        // Notifier les talents du même secteur ET avec un haut score de matching (Non-bloquant)
        (async () => {
            try {
                const talents = await pool.query(
                    "SELECT id, nom, prenom, email FROM utilisateurs WHERE type = 'investisseur' AND actif = TRUE"
                );
                for (const talent of talents.rows) {
                    const match = calculateMatchScore(talent, result.rows[0]);
                    
                    if (match.score >= 70) {
                        // Notification In-App
                        await createNotification({
                            userId: talent.id,
                            type: 'matching',
                            titre: 'Nouveau match IA ! 🤖',
                            contenu: `Vous avez un score de matching de ${match.score}% avec le nouveau projet "${titre}".`,
                            lien: `/dashboard/matching`
                        });

                        // Email
                        await sendSmartMatchEmail(talent.email, talent.prenom || talent.nom, titre, match.score);
                    } else if (talent.secteur?.toLowerCase().includes(secteur.toLowerCase())) {
                        // Simple notification de secteur si pas de haut match mais même secteur
                        await createNotification({
                            userId: talent.id,
                            type: 'nouveau_projet',
                            titre: 'Nouveau projet dans votre secteur ! 🚀',
                            contenu: `Le projet "${titre}" vient d'être publié dans le secteur ${secteur}.`,
                            lien: `/projet/${slug}`
                        });
                    }
                }
            } catch (err) {
                console.error('Erreur notifications matching nouveau projet:', err);
            }
        })();
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// PUT /api/projects/:id
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const check = await pool.query('SELECT porteur_id, slug FROM projets WHERE id = $1', [req.params.id]);
        if (check.rows.length === 0) return res.status(404).json({ error: 'Projet non trouvé' });
        if (check.rows[0].porteur_id !== req.user.id) return res.status(403).json({ error: 'Non autorisé' });

        const { titre, description, secteur, budget, budget_recherche, localisation, technologies, statut, image_url, site_url, images, videos, image_en_avant } = req.body;
        const currentProject = check.rows[0];
        const newSlug = titre ? `${slugify(titre)}-${req.params.id}` : currentProject.slug;

        // Sanitization des champs numériques
        const sanitizedBudget = (budget === '' || budget === undefined) ? null : budget;
        const sanitizedBudgetRecherche = (budget_recherche === '' || budget_recherche === undefined) ? null : budget_recherche;

        const result = await pool.query(
            `UPDATE projets SET
        titre = COALESCE($1, titre), description = COALESCE($2, description),
        secteur = COALESCE($3, secteur), budget = COALESCE($4, budget),
        budget_recherche = COALESCE($5, budget_recherche), localisation = COALESCE($6, localisation),
        technologies = COALESCE($7, technologies), statut = COALESCE($8, statut),
        image_url = COALESCE($9, image_url), site_url = COALESCE($10, site_url),
        images = COALESCE($11, images), videos = COALESCE($12, videos),
        image_en_avant = COALESCE($13, image_en_avant),
        slug = $14,
        date_mise_a_jour = NOW()
       WHERE id = $15 RETURNING *`,
            [
                titre, description, secteur, sanitizedBudget, sanitizedBudgetRecherche, localisation, technologies, statut, image_url, site_url,
                images ? JSON.stringify(images) : null,
                videos ? JSON.stringify(videos) : null,
                image_en_avant,
                newSlug,
                req.params.id
            ]
        );
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// DELETE /api/projects/:id
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const check = await pool.query('SELECT porteur_id FROM projets WHERE id = $1', [req.params.id]);
        if (check.rows.length === 0) return res.status(404).json({ error: 'Projet non trouvé' });
        if (check.rows[0].porteur_id !== req.user.id) return res.status(403).json({ error: 'Non autorisé' });
        await pool.query("UPDATE projets SET statut = 'archive' WHERE id = $1", [req.params.id]);
        res.json({ message: 'Projet archivé' });
    } catch (err) {
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// GET /api/projects/user/:userId - Projets d'un utilisateur
router.get('/user/:userId', async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM projets WHERE porteur_id = $1 AND statut != 'archive' ORDER BY date_creation DESC",
            [req.params.userId]
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// GET /api/projects/likes - Liste des projets likés par l'utilisateur connecté
router.get('/likes/me', authMiddleware, async (req, res) => {
    const { page = 1, limit = 12 } = req.query;
    const offset = (page - 1) * limit;

    try {
        const result = await pool.query(`
            SELECT p.*, u.nom as porteur_nom, u.avatar_url as porteur_avatar, u.slug as porteur_slug, TRUE as is_liked,
            (SELECT json_agg(json_build_object(
                'id', a.id, 'investisseur_nom', inv.nom, 'investisseur_avatar', inv.avatar_url
            )) FROM associations a LEFT JOIN utilisateurs inv ON a.id_investisseur = inv.id
            WHERE a.id_projet = p.id) as associations
            FROM likes_projets lp
            JOIN projets p ON lp.projet_id = p.id
            LEFT JOIN utilisateurs u ON p.porteur_id = u.id
            WHERE lp.utilisateur_id = $1 AND p.statut = 'actif'
            ORDER BY lp.created_at DESC
            LIMIT $2 OFFSET $3
        `, [req.user.id, limit, offset]);

        const countRes = await pool.query(
            'SELECT COUNT(*) FROM likes_projets lp JOIN projets p ON lp.projet_id = p.id WHERE lp.utilisateur_id = $1 AND p.statut = \'actif\'',
            [req.user.id]
        );
        const total = parseInt(countRes.rows[0].count);

        // Calculer le score de matching
        const userRes = await pool.query('SELECT * FROM utilisateurs WHERE id = $1', [req.user.id]);
        let projects = result.rows;
        if (userRes.rows.length > 0) {
            const user = userRes.rows[0];
            projects = projects.map(p => {
                const match = calculateMatchScore(user, p);
                return { ...p, match_score: match.score };
            });
        }

        res.json({
            projects,
            total,
            page: parseInt(page),
            pages: Math.ceil(total / limit)
        });
    } catch (err) {
        console.error('Erreur GET /api/projects/likes:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// GET /api/projects/recommandes - Projets recommandés pour l'utilisateur
router.get('/recommandes/me', authMiddleware, async (req, res) => {
    const { page = 1, limit = 12 } = req.query;
    const offset = (page - 1) * limit;

    try {
        // Récupérer le profil complet de l'utilisateur pour le matching
        const userRes = await pool.query('SELECT * FROM utilisateurs WHERE id = $1', [req.user.id]);
        const user = userRes.rows[0];

        if (!user.secteur && !user.competences) {
            return res.json({ projects: [], total: 0, page: 1, pages: 0 });
        }

        const competences = user.competences ? user.competences.split(',').map(c => c.trim()).filter(Boolean) : [];
        
        let baseQuery = `
            FROM projets p
            LEFT JOIN utilisateurs u ON p.porteur_id = u.id
            WHERE p.statut = 'actif' AND p.porteur_id != $1
        `;
        const params = [req.user.id];
        let conditions = [];

        if (user.secteur) {
            conditions.push(`p.secteur ILIKE $${params.length + 1}`);
            params.push(`%${user.secteur}%`);
        }

        if (competences.length > 0) {
            const competencesCond = competences.map((_, i) => `p.technologies ILIKE $${params.length + i + 1}`).join(' OR ');
            conditions.push(`(${competencesCond})`);
            competences.forEach(c => params.push(`%${c}%`));
        }

        if (conditions.length > 0) {
            baseQuery += ` AND (${conditions.join(' OR ')})`;
        }

        const countResult = await pool.query(`SELECT COUNT(*) ${baseQuery}`, params);
        const total = parseInt(countResult.rows[0].count);

        const selectQuery = `
            SELECT p.*, u.nom as porteur_nom, u.avatar_url as porteur_avatar, u.slug as porteur_slug,
            EXISTS(SELECT 1 FROM likes_projets lp WHERE lp.projet_id = p.id AND lp.utilisateur_id = $1) as is_liked,
            (SELECT json_agg(json_build_object(
                'id', a.id, 'investisseur_nom', inv.nom, 'investisseur_avatar', inv.avatar_url
            )) FROM associations a LEFT JOIN utilisateurs inv ON a.id_investisseur = inv.id
            WHERE a.id_projet = p.id) as associations
            ${baseQuery}
            ORDER BY p.date_creation DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}
        `;
        params.push(limit, offset);

        const result = await pool.query(selectQuery, params);
        
        // Calculer les scores pour chaque projet recommandé
        const projects = result.rows.map(p => {
            const match = calculateMatchScore(user, p);
            return { ...p, match_score: match.score };
        }).sort((a, b) => b.match_score - a.match_score); // Optionnel: Trier par score

        res.json({
            projects,
            total,
            page: parseInt(page),
            pages: Math.ceil(total / limit)
        });
    } catch (err) {
        console.error('Erreur GET /api/projects/recommandes:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// POST /api/projects/:id/like - Liker/Disliker un projet
router.post('/:id/like', authMiddleware, async (req, res) => {
    try {
        const projetId = req.params.id;
        const utilisateurId = req.user.id;

        // Vérifier si le like existe déjà
        const existing = await pool.query(
            'SELECT id FROM likes_projets WHERE utilisateur_id = $1 AND projet_id = $2',
            [utilisateurId, projetId]
        );

        if (existing.rows.length > 0) {
            // Un-like
            await pool.query('DELETE FROM likes_projets WHERE id = $1', [existing.rows[0].id]);
            return res.json({ liked: false });
        } else {
            // Check monthly limits
            const planRes = await pool.query(
                `SELECT pp.limit_likes 
                 FROM pricing_plans pp
                 JOIN utilisateurs u ON u.current_plan = pp.name
                 WHERE u.id = $1`,
                [utilisateurId]
            );

            const limitLikes = planRes.rows.length > 0 ? planRes.rows[0].limit_likes : null;

            if (limitLikes !== null) {
                const countRes = await pool.query(
                    `SELECT COUNT(*) FROM likes_projets 
                     WHERE utilisateur_id = $1 AND date_creation > NOW() - INTERVAL '30 days'`,
                    [utilisateurId]
                );
                const currentLikes = parseInt(countRes.rows[0].count);
                
                if (currentLikes >= limitLikes) {
                    await createNotification({
                        userId: utilisateurId,
                        type: 'limite',
                        titre: 'Limite atteinte ⚠️',
                        contenu: `Vous avez atteint votre limite de ${limitLikes} coups de cœur pour ce mois.`,
                        lien: '/dashboard/abonnement'
                    });
                    return res.status(403).json({ 
                        error: 'Limite de coups de cœur atteinte', 
                        message: `Votre forfait limite à ${limitLikes} coups de cœur par mois.` 
                    });
                }
            }

            // Like
            await pool.query(
                'INSERT INTO likes_projets (utilisateur_id, projet_id) VALUES ($1, $2)',
                [utilisateurId, projetId]
            );

            // Notifier le talent (l'utilisateur qui like)
            const projectRes = await pool.query('SELECT titre FROM projets WHERE id = $1', [projetId]);
            const projectName = projectRes.rows.length > 0 ? projectRes.rows[0].titre : 'un projet';
            
            await createNotification({
                userId: utilisateurId,
                type: 'like_confirmation',
                titre: 'Projet ajouté aux favoris ❤️',
                contenu: `Vous avez ajouté "${projectName}" à vos favoris.`,
                lien: '/dashboard/projets?tab=favoris'
            });

            // Email (non-bloquant)
            sendLikeConfirmationEmail(req.user.email, req.user.prenom || req.user.nom, projectName)
                .catch(err => console.error('Erreur email confirmation like:', err));

            return res.json({ liked: true });
        }
    } catch (err) {
        console.error('Erreur POST /api/projects/:id/like:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// GET /api/projects/:id/match - Obtenir le score de matching pour l'utilisateur connecté
router.get('/:id/match', authMiddleware, async (req, res) => {
    try {
        const projetId = req.params.id;
        const utilisateurId = req.user.id;
        const isNumeric = /^\d+$/.test(projetId);

        const projectRes = await pool.query(`SELECT * FROM projets WHERE ${isNumeric ? 'id' : 'slug'} = $1`, [projetId]);
        if (projectRes.rows.length === 0) return res.status(404).json({ error: 'Projet non trouvé' });
        
        const userRes = await pool.query('SELECT * FROM utilisateurs WHERE id = $1', [utilisateurId]);
        if (userRes.rows.length === 0) return res.status(404).json({ error: 'Utilisateur non trouvé' });

        const match = calculateMatchScore(userRes.rows[0], projectRes.rows[0]);
        res.json(match);
    } catch (err) {
        console.error('Erreur matching:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// POST /api/projects/:id/boost - Mettre en avant un projet (Top Projet) par l'utilisateur
router.post('/:id/boost', authMiddleware, async (req, res) => {
    try {
        const projetId = req.params.id;
        const userId = req.user.id;

        // 1. Vérifier la propriété du projet
        const check = await pool.query('SELECT porteur_id, mis_en_avant, titre FROM projets WHERE id = $1', [projetId]);
        if (check.rows.length === 0) return res.status(404).json({ error: 'Projet non trouvé' });
        if (check.rows[0].porteur_id !== userId) return res.status(403).json({ error: 'Action non autorisée' });

        const projet = check.rows[0];
        
        // Si déjà boosté, on peut l'enlever
        if (projet.mis_en_avant) {
            await pool.query('UPDATE projets SET mis_en_avant = FALSE WHERE id = $1', [projetId]);
            return res.json({ message: 'Mise en avant retirée', mis_en_avant: false });
        }

        // 2. Vérifier les limites du forfait
        const planRes = await pool.query(
            `SELECT pp.limit_top_projects 
             FROM pricing_plans pp
             JOIN utilisateurs u ON u.current_plan = pp.name
             WHERE u.id = $1`,
            [userId]
        );

        const limitTop = planRes.rows.length > 0 ? planRes.rows[0].limit_top_projects : 0;

        // 3. Compter les top projets actuels
        const countRes = await pool.query(
            "SELECT COUNT(*) FROM projets WHERE porteur_id = $1 AND mis_en_avant = TRUE",
            [userId]
        );
        const currentTop = parseInt(countRes.rows[0].count);

        if (currentTop >= limitTop) {
            return res.status(403).json({ 
                error: 'Limite de Top Projets atteinte',
                message: `Votre forfait actuel vous permet d'avoir au maximum ${limitTop} projets en "Top Projet" simultanément.` 
            });
        }

        // 4. Appliquer le boost
        await pool.query('UPDATE projets SET mis_en_avant = TRUE WHERE id = $1', [projetId]);

        // Notification
        await createNotification({
            userId: userId,
            type: 'systeme',
            titre: 'Projet propulsé ! 🚀',
            contenu: `Votre projet "${projet.titre}" est désormais mis en avant dans la section Top Projets.`,
            lien: '/projets/top'
        });

        res.json({ message: 'Projet mis en avant avec succès', mis_en_avant: true });
    } catch (err) {
        console.error('Erreur boost projet:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// POST /api/projects/:id/boost-with-credits - Booster un projet avec des crédits
router.post('/:id/boost-with-credits', authMiddleware, async (req, res) => {
    const client = await pool.connect();
    try {
        const projetId = req.params.id;
        const userId = req.user.id;
        const { weeks } = req.body;

        if (!weeks || weeks < 1) {
            return res.status(400).json({ error: 'Durée invalide', message: 'La durée doit être d\'au moins 1 semaine.' });
        }

        await client.query('BEGIN');

        // 1. Vérifier la propriété du projet et les crédits de l'utilisateur
        const userProjectCheck = await client.query(
            `SELECT p.titre, p.boost_expires_at, u.credits 
             FROM projets p 
             JOIN utilisateurs u ON u.id = $1 
             WHERE p.id = $2 AND p.porteur_id = $1`,
            [userId, projetId]
        );

        if (userProjectCheck.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ error: 'Projet non trouvé ou non autorisé' });
        }

        const { titre, boost_expires_at, credits } = userProjectCheck.rows[0];

        if (credits < weeks) {
            await client.query('ROLLBACK');
            return res.status(400).json({ 
                error: 'Crédits insuffisants', 
                message: `Désolé ce projet ne peut être boosté. Vous avez besoin de ${weeks} crédits, vous en avez ${credits}.` 
            });
        }

        // 2. Calculer la nouvelle date d'expiration
        let newExpiry = new Date();
        if (boost_expires_at && boost_expires_at > new Date()) {
            newExpiry = new Date(boost_expires_at);
        }
        newExpiry.setDate(newExpiry.getDate() + (weeks * 7));

        // 3. Déduire les crédits et mettre à jour le projet
        await client.query('UPDATE utilisateurs SET credits = credits - $1 WHERE id = $2', [weeks, userId]);
        await client.query('UPDATE projets SET boost_expires_at = $1 WHERE id = $2', [newExpiry, projetId]);

        // 4. Créer une notification
        await createNotification({
            userId: userId,
            type: 'systeme',
            titre: 'Projet Propulsé 🚀',
            contenu: `Le projet "${titre}" est maintenant en avant jusqu'au ${newExpiry.toLocaleDateString('fr-FR')}.`,
            lien: '/projets/top'
        });

        await client.query('COMMIT');

        res.json({
            message: `Boost activé jusqu'au ${newExpiry.toLocaleDateString('fr-FR')}`,
            boost_expires_at: newExpiry
        });
    } catch (err) {
        await client.query('ROLLBACK');
        console.error('Erreur boost-with-credits:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    } finally {
        client.release();
    }
});

module.exports = router;
