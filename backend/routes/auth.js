const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const pool = require('../config/db');
const { slugify } = require('../utils/helpers');
const { sendOtpEmail, sendWelcomeEmail, sendAdminRegistrationEmail, sendPasswordChangeEmail } = require('../utils/mailer');
const { createNotification, notifyAdmins } = require('../utils/notificationService');
const ProfileService = require('../services/profileService');

const router = express.Router();

// POST /api/auth/register
router.post('/register', [
    body('nom').notEmpty().withMessage('Nom requis'),
    body('email').isEmail().withMessage('Email invalide'),
    body('mot_de_passe').isLength({ min: 6 }).withMessage('Mot de passe: 6 caractères minimum'),
    body('type').isIn(['porteur', 'investisseur', 'associe']).withMessage('Type invalide'),
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const {
        nom, prenom, email, mot_de_passe, type,
        localisation, ville, code_postal, adresse, telephone,
        secteur, description_projet, besoins,
        titre_professionnel, experience_annees, competences, bio, budget,
        competences_manageriales, motivations_entreprendre
    } = req.body;

    try {
        // Vérifier si l'email existe déjà
        const existing = await pool.query('SELECT id FROM utilisateurs WHERE email = $1', [email]);
        if (existing.rows.length > 0) {
            return res.status(409).json({ error: 'Cet email est déjà utilisé' });
        }

        const hash = await bcrypt.hash(mot_de_passe, 10);

        // Créer un slug temporaire (sera finalisé avec l'ID)
        const baseSlug = slugify(prenom ? `${prenom} ${nom}` : nom);

        const result = await pool.query(`
      INSERT INTO utilisateurs (
        nom, prenom, email, mot_de_passe, type, 
        localisation, ville, code_postal, adresse, telephone,
        secteur, description_projet, besoins,
        titre_professionnel, experience_annees, competences, bio, budget,
        slug, current_plan, competences_manageriales, motivations_entreprendre
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, 'Gratuit', $20, $21)
      RETURNING id, nom, prenom, email, type, localisation, date_inscription, slug
    `, [
            nom, prenom, email, hash, type,
            localisation, ville, code_postal, adresse, telephone,
            secteur, description_projet, besoins,
            titre_professionnel, experience_annees, competences, bio, budget,
            baseSlug, // Slug provisoire
            competences_manageriales || null,
            motivations_entreprendre || null
        ]);

        const user = result.rows[0];

        // Finaliser le slug avec l'ID pour garantir l'unicité
        const finalSlug = `${baseSlug}-${user.id}`;
        
        // Générer OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

        await pool.query(
            'UPDATE utilisateurs SET slug = $1, otp_code = $2, otp_expires_at = $3 WHERE id = $4',
            [finalSlug, otp, otpExpires, user.id]
        );

        user.slug = finalSlug;

        // Envoyer l'email
        try {
            await sendOtpEmail(email, otp, prenom || nom);
        } catch (mailErr) {
            console.error('Erreur envoi email OTP:', mailErr);
            // On continue quand même, l'utilisateur pourra demander un renvoi
        }

        // Notifications automatiques
        createNotification({
            userId: user.id,
            type: 'systeme',
            titre: 'Bienvenue sur Assobis ! 🇧🇪',
            contenu: `Félicitations ${prenom || nom}, votre compte a été créé avec succès. Vérifiez votre email pour activer toutes les fonctionnalités.`,
            lien: '/dashboard'
        }).catch(err => console.error('Erreur notification bienvenue:', err));

        // Alerte Email Admin
        sendAdminRegistrationEmail(user).catch(err => console.error('Erreur email admin:', err));

        // Notification Admin temps réel
        notifyAdmins({
            titre: 'Nouvelle inscription 👤',
            contenu: `Un nouvel utilisateur (${user.nom} - ${user.type}) vient de s'inscrire sur la plateforme.`,
            lien: `/admin/utilisateurs`
        }).catch(err => console.error('Erreur notifyAdmins:', err));

        res.status(201).json({ 
            message: 'Inscription réussie. Veuillez vérifier votre email.',
            otp_required: true,
            email: user.email 
        });
    } catch (err) {
        console.error('Erreur register:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// POST /api/auth/login
router.post('/login', [
    body('email').isEmail(),
    body('mot_de_passe').notEmpty(),
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, mot_de_passe } = req.body;

    try {
        const result = await pool.query(
            'SELECT * FROM utilisateurs WHERE email = $1 AND actif = TRUE',
            [email]
        );
        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
        }

        const user = result.rows[0];
        const valid = await bcrypt.compare(mot_de_passe, user.mot_de_passe);
        if (!valid) return res.status(401).json({ error: 'Email ou mot de passe incorrect' });

        // Vérification si OTP nécessaire
        let otpNeeded = !user.is_verified;
        
        // Vérification inactivité (4 jours)
        const lastLogin = new Date(user.last_login);
        const fourDaysAgo = new Date(Date.now() - 4 * 24 * 60 * 60 * 1000);
        
        if (lastLogin < fourDaysAgo) {
            otpNeeded = true;
        }

        // EXCEPTION : Les administrateurs ne sont jamais soumis à l'OTP
        const isAdmin = user.type === 'admin' || user.email === 'admin@assobis.be';
        if (isAdmin) {
            otpNeeded = false;
        }

        if (otpNeeded) {
            const otp = Math.floor(100000 + Math.random() * 900000).toString();
            const otpExpires = new Date(Date.now() + 15 * 60 * 1000);
            
            await pool.query(
                'UPDATE utilisateurs SET otp_code = $1, otp_expires_at = $2 WHERE id = $3',
                [otp, otpExpires, user.id]
            );

            try {
                await sendOtpEmail(user.email, otp, user.prenom || user.nom);
            } catch (mailErr) {
                console.error('Erreur envoi email OTP login:', mailErr);
            }

            return res.json({ 
                otp_required: true, 
                message: 'Un code de vérification a été envoyé à votre email.',
                email: user.email 
            });
        }

        // Si pas d'OTP (ou admin ou déjà vérifié récemment)
        await pool.query('UPDATE utilisateurs SET last_login = CURRENT_TIMESTAMP WHERE id = $1', [user.id]);

        // Engagement checks (Non-blocking)
        if (!isAdmin) {
            ProfileService.checkAndNotifyIncompleteProfile(user.id).catch(e => console.error(e));
            ProfileService.checkAndNotifyPremiumUpsell(user.id).catch(e => console.error(e));
        }

        const token = jwt.sign(
            { 
                id: user.id, 
                email: user.email, 
                type: user.type,
                nom: user.nom,
                prenom: user.prenom,
                current_plan: user.current_plan
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        const { mot_de_passe: _, otp_code: __, otp_expires_at: ___, ...userSafe } = user;
        res.json({ user: userSafe, token });
    } catch (err) {
        console.error('Erreur login:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});
// POST /api/auth/verify-otp
router.post('/verify-otp', [
    body('email').isEmail(),
    body('code').isLength({ min: 6, max: 6 }),
], async (req, res) => {
    const { email, code } = req.body;

    try {
        const result = await pool.query(
            'SELECT * FROM utilisateurs WHERE email = $1 AND otp_code = $2 AND otp_expires_at > CURRENT_TIMESTAMP',
            [email, code]
        );

        if (result.rows.length === 0) {
            return res.status(400).json({ error: 'Code invalide ou expiré' });
        }

        const user = result.rows[0];

        // Marquer comme vérifié et mettre à jour last_login
        await pool.query(
            'UPDATE utilisateurs SET is_verified = TRUE, last_login = CURRENT_TIMESTAMP, otp_code = NULL, otp_expires_at = NULL WHERE id = $1',
            [user.id]
        );

        // Envoyer l'email de bienvenue (car c'est sa première vérification)
        if (!user.is_verified) {
            try {
                await sendWelcomeEmail(user);
                await createNotification({
                    userId: user.id,
                    type: 'systeme',
                    titre: 'Profil Activé ! 🎉',
                    contenu: `Félicitations ${user.prenom || user.nom}, votre compte est maintenant entièrement activé. Bienvenue chez Assobis !`,
                    lien: '/dashboard'
                });

                // Engagement checks (Non-blocking)
                ProfileService.checkAndNotifyIncompleteProfile(user.id).catch(e => console.error(e));
                ProfileService.checkAndNotifyPremiumUpsell(user.id).catch(e => console.error(e));
            } catch (err) {
                console.error('Erreur suite à vérification OTP:', err);
            }
        }

        const token = jwt.sign(
            { 
                id: user.id, 
                email: user.email, 
                type: user.type,
                nom: user.nom,
                prenom: user.prenom,
                current_plan: user.current_plan
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        const { mot_de_passe: _, otp_code: __, otp_expires_at: ___, ...userSafe } = user;
        res.json({ user: userSafe, token });
    } catch (err) {
        console.error('Erreur verify-otp:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// POST /api/auth/resend-otp
router.post('/resend-otp', [
    body('email').isEmail()
], async (req, res) => {
    const { email } = req.body;
    try {
        const result = await pool.query('SELECT id, nom, prenom FROM utilisateurs WHERE email = $1', [email]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'Utilisateur non trouvé' });

        const user = result.rows[0];
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpires = new Date(Date.now() + 15 * 60 * 1000);

        await pool.query(
            'UPDATE utilisateurs SET otp_code = $1, otp_expires_at = $2 WHERE id = $3',
            [otp, otpExpires, user.id]
        );

        await sendOtpEmail(email, otp, user.prenom || user.nom);

        res.json({ message: 'Nouveau code envoyé' });
    } catch (err) {
        console.error('Erreur resend-otp:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// GET /api/auth/me
router.get('/me', require('../middleware/auth').authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM utilisateurs WHERE id = $1',
            [req.user.id]
        );
        if (result.rows.length === 0) return res.status(404).json({ error: 'Utilisateur non trouvé' });

        const { mot_de_passe, otp_code, otp_expires_at, ...userSafe } = result.rows[0];
        res.json(userSafe);
    } catch (err) {
        res.status(500).json({ error: 'Erreur serveur' });
    }
});
// POST /api/auth/forgot-password
router.post('/forgot-password', [
    body('email').isEmail()
], async (req, res) => {
    // Stub: To be configured with SMTP later
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    // Always return success even if email not found to prevent user enumeration
    setTimeout(() => {
        res.json({ message: 'Si un compte existe, un email a été envoyé.' });
    }, 1000);
});

// POST /api/auth/change-password
router.post('/change-password', require('../middleware/auth').authMiddleware, [
    body('current_password').notEmpty(),
    body('new_password').isLength({ min: 6 }).withMessage('Nouveau mot de passe: 6 caractères minimum'),
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { current_password, new_password } = req.body;

    try {
        const result = await pool.query('SELECT mot_de_passe FROM utilisateurs WHERE id = $1', [req.user.id]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'Utilisateur non trouvé' });

        const user = result.rows[0];
        const valid = await bcrypt.compare(current_password, user.mot_de_passe);
        if (!valid) return res.status(401).json({ error: 'Mot de passe actuel incorrect' });

        const hash = await bcrypt.hash(new_password, 10);
        await pool.query('UPDATE utilisateurs SET mot_de_passe = $1 WHERE id = $2', [hash, req.user.id]);

        // Envoyer l'email de confirmation
        const userResult = await pool.query('SELECT nom, prenom, email FROM utilisateurs WHERE id = $1', [req.user.id]);
        const fullUser = userResult.rows[0];
        
        try {
            await sendPasswordChangeEmail(fullUser);
            await createNotification({
                userId: req.user.id,
                type: 'systeme',
                titre: 'Sécurité : Mot de passe modifié 🔒',
                contenu: 'Votre mot de passe a été mis à jour avec succès.',
                lien: '/dashboard/parametres'
            });
        } catch (alertErr) {
            console.error('Erreur lors des alertes de sécurité (changement MDP):', alertErr);
        }

        res.json({ message: 'Mot de passe mis à jour avec succès' });
    } catch (err) {
        console.error('Erreur change-password:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

module.exports = router;
