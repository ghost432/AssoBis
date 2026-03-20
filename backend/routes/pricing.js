const express = require('express');
const pool = require('../config/db');
const { authMiddleware: auth } = require('../middleware/auth');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { createNotification } = require('../utils/notificationService');
const { sendSubscriptionEmail } = require('../utils/mailer');

const router = express.Router();

// POST /api/pricing/create-checkout-session - Créer une session de paiement Stripe
router.post('/create-checkout-session', auth, async (req, res) => {
    const { planId } = req.body;
    const userId = req.user.id;

    try {
        const planResult = await pool.query('SELECT * FROM pricing_plans WHERE id = $1', [planId]);
        if (planResult.rows.length === 0) return res.status(404).json({ error: 'Plan non trouvé' });
        const plan = planResult.rows[0];

        const vatRate = 0.21;
        const baseAmount = parseFloat(plan.price);
        const vatAmount = baseAmount * vatRate;
        const totalAmount = baseAmount + vatAmount;

        // Créer la session Stripe
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [{
                price_data: {
                    currency: 'eur',
                    product_data: {
                        name: `Abonnement AssoBis - ${plan.name}`,
                        description: `${plan.description} (Prix HT: ${baseAmount}€ + TVA 21%: ${vatAmount.toFixed(2)}€)`,
                    },
                    unit_amount: Math.round(totalAmount * 100), // En centimes TTC
                    recurring: {
                        interval: plan.interval_unit || 'month',
                        interval_count: plan.interval_count || 1,
                    }
                },
                quantity: 1,
            }],
            mode: 'subscription',
            success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?status=success&session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/pricing?status=cancel`,
            customer_email: req.user.email,
            metadata: {
                userId: userId.toString(),
                planId: planId.toString(),
                planName: plan.name,
                baseAmount: baseAmount.toString(),
                vatAmount: vatAmount.toString(),
                totalAmount: totalAmount.toString()
            }
        });

        res.json({ id: session.id, url: session.url });
    } catch (err) {
        console.error('❌ Erreur Stripe Détail:', {
            message: err.message,
            type: err.type,
            code: err.code,
            param: err.param,
            statusCode: err.statusCode
        });
        res.status(500).json({
            error: 'Erreur lors de la création de la session de paiement',
            detail: err.message
        });
    }
});

// POST /api/pricing/create-portal-session - Gérer l'abonnement via le portail Stripe
router.post('/create-portal-session', auth, async (req, res) => {
    try {
        const userResult = await pool.query('SELECT stripe_customer_id FROM user_subscriptions WHERE user_id = $1', [req.user.id]);
        
        let customerId;
        if (userResult.rows.length > 0 && userResult.rows[0].stripe_customer_id) {
            customerId = userResult.rows[0].stripe_customer_id;
        } else {
            // Si pas de customerId dans user_subscriptions, on en crée un ou on le cherche par email
            const customers = await stripe.customers.list({ email: req.user.email, limit: 1 });
            if (customers.data.length > 0) {
                customerId = customers.data[0].id;
            } else {
                return res.status(400).json({ error: "Vous n'avez pas encore d'abonnement actif." });
            }
        }

        const portalSession = await stripe.billingPortal.sessions.create({
            customer: customerId,
            return_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/abonnement`,
        });

        res.json({ url: portalSession.url });
    } catch (err) {
        console.error('Erreur Portal Session:', err);
        res.status(500).json({ error: 'Impossible d\'accéder au portail de gestion' });
    }
});

// Helper pour traiter le succès d'un abonnement de manière idempotente
async function processSubscriptionSuccess(session, pool) {
    const { userId, planId, planName } = session.metadata;
    const sessionId = session.id;

    // 1. Vérifier si déjà traité (Double protection avec le unique constraint)
    const existingInvoice = await pool.query('SELECT id FROM invoices WHERE stripe_session_id = $1', [sessionId]);
    if (existingInvoice.rows.length > 0) {
        console.log(`[Idempotency] Session ${sessionId} already processed.`);
        return { status: 'already_processed', plan: planName };
    }

    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // 2. Récupérer les détails du plan
        const planRes = await client.query('SELECT credits_offered, interval_count, interval_unit FROM pricing_plans WHERE id = $1', [planId]);
        const plan = planRes.rows[0] || { credits_offered: 0, interval_count: 1, interval_unit: 'month' };

        // 3. Calculer l'expiration
        const expiry = new Date();
        if (plan.interval_unit === 'year') {
            expiry.setFullYear(expiry.getFullYear() + plan.interval_count);
        } else {
            expiry.setMonth(expiry.getMonth() + plan.interval_count);
        }

        // 4. Mettre à jour l'utilisateur (Current plan, expiry, credits)
        await client.query(
            'UPDATE utilisateurs SET current_plan = $1, subscription_expiry = $2, credits = credits + $3 WHERE id = $4',
            [planName, expiry, plan.credits_offered, userId]
        );

        // 5. Mettre à jour user_subscriptions
        await client.query(
            `INSERT INTO user_subscriptions (user_id, plan_id, stripe_customer_id, stripe_subscription_id, status)
             VALUES ($1, $2, $3, $4, 'active')
             ON CONFLICT (user_id) DO UPDATE SET 
                plan_id = EXCLUDED.plan_id, 
                stripe_subscription_id = EXCLUDED.stripe_subscription_id,
                status = 'active'`,
            [userId, planId, session.customer, session.subscription]
        );

        // 6. Créer la facture (Sert de marqueur d'idempotence)
        const invoiceNumber = `INV-${Date.now()}-${userId}`;
        await client.query(
            `INSERT INTO invoices (user_id, plan_id, amount, status, stripe_session_id, invoice_number, paid_at)
             VALUES ($1, $2, $3, 'paid', $4, $5, NOW())`,
            [userId, planId, session.amount_total / 100, sessionId, invoiceNumber]
        );

        // 6.5. Boost automatique pour les Talents
        // Si c'est un talent et qu'il a des crédits offerts, on active le premier boost immédiatement
        const userTypeRes = await client.query('SELECT type FROM utilisateurs WHERE id = $1', [userId]);
        const userType = userTypeRes.rows[0]?.type;

        if ((userType === 'talent' || userType === 'associe') && plan.credits_offered > 0) {
            await client.query(
                `UPDATE utilisateurs 
                 SET credits = credits - 1, 
                     featured_until = NOW() + INTERVAL '7 days' 
                 WHERE id = $1`,
                [userId]
            );
            console.log(`[AutoBoost] Premier boost activé pour le talent ${userId}`);
        }

        await client.query('COMMIT');

        // 7. Actions post-transaction (Notifications, Emails)
        const userRes = await pool.query('SELECT nom, prenom, email, type FROM utilisateurs WHERE id = $1', [userId]);
        if (userRes.rows.length > 0) {
            const user = userRes.rows[0];
            const userName = user.prenom || user.nom;
            const amount = (session.amount_total / 100).toFixed(2);

            // Notification d'activation
            await createNotification({
                userId: userId,
                type: 'systeme',
                titre: 'Abonnement Activé ! 💎',
                contenu: `Félicitations, votre forfait ${planName} est désormais actif. Profitez de vos nouveaux avantages !`,
                lien: '/dashboard/abonnement'
            });

            // Email de confirmation
            await sendSubscriptionEmail(user.email, userName, planName, amount);

            // Crédits & Notification spécifique
            if (plan.credits_offered > 0) {
                if (user.type === 'talent' || user.type === 'associe') {
                    // Pour les talents, on informe du boost auto
                    await require('../utils/mailer').sendAutoBoostActivatedEmail(user.email, userName, plan.credits_offered - 1);
                    
                    await createNotification({
                        userId: userId,
                        type: 'systeme',
                        titre: 'Profil boosté automatiquement ! 🚀',
                        contenu: `Félicitations ! 1 crédit a été utilisé pour propulser votre profil. Il vous en reste ${plan.credits_offered - 1}.`,
                        lien: '/dashboard'
                    });
                } else {
                    // Pour les porteurs, on garde l'info classique
                    await require('../utils/mailer').sendCreditInfoEmail(user.email, userName, plan.credits_offered, user.type);
                    
                    await createNotification({
                        userId: userId,
                        type: 'systeme',
                        titre: 'Vos crédits sont disponibles ! 🎁',
                        contenu: `Vous avez reçu ${plan.credits_offered} crédits. Cliquez pour savoir comment propulser votre activité.`,
                        lien: '/dashboard'
                    });
                }
            }

            // Alerte Admin
            const monitorEmail = 'ulrichthierry47@gmail.com';
            const transporter = require('../utils/mailer').transporter;
            if (transporter && monitorEmail) {
                transporter.sendMail({
                    from: `"AssoBis Alert" <${process.env.SMTP_USER}>`,
                    to: monitorEmail,
                    subject: `🚨 Nouvel Abonnement : ${planName}`,
                    html: `<p>L'utilisateur <strong>${user.nom}</strong> (${user.email}) vient de souscrire au forfait <strong>${planName}</strong> pour <strong>${amount}€</strong>.</p>`
                }).catch(e => console.error('Error monitor email:', e));
            }
        }

        return { status: 'success', plan: planName };
    } catch (err) {
        await client.query('ROLLBACK');
        console.error('[Subscription Error] Transaction failed:', err);
        throw err;
    } finally {
        client.release();
    }
}

// POST /api/pricing/webhook - Gérer les événements Stripe
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    const sig = req.headers['stripe-signature'];
    const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

    let event;
    try {
        event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
    } catch (err) {
        console.error(`Webhook Error: ${err.message}`);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    try {
        switch (event.type) {
            case 'checkout.session.completed': {
                const session = event.data.object;
                if (session.payment_status === 'paid') {
                    console.log(`[Stripe Webhook] Processing checkout.session.completed for ${session.id}`);
                    await processSubscriptionSuccess(session, pool);
                }
                break;
            }
            case 'invoice.paid': {
                const invoice = event.data.object;
                if (invoice.subscription) {
                    // Pour les renouvellements (sessions sans checkout_session_id direct)
                    const subscription = await stripe.subscriptions.retrieve(invoice.subscription);
                    const customerId = invoice.customer;
                    
                    const userSub = await pool.query('SELECT user_id, plan_id FROM user_subscriptions WHERE stripe_customer_id = $1', [customerId]);
                    if (userSub.rows.length > 0) {
                        const userId = userSub.rows[0].user_id;
                        const planId = userSub.rows[0].plan_id;
                        
                        const expiry = new Date(subscription.current_period_end * 1000);
                        await pool.query('UPDATE utilisateurs SET subscription_expiry = $1 WHERE id = $2', [expiry, userId]);
                        
                        const invoiceNumber = `INV-REN-${Date.now()}-${userId}`;
                        await pool.query(
                            `INSERT INTO invoices (user_id, plan_id, amount, status, invoice_number, paid_at)
                             VALUES ($1, $2, $3, 'paid', $4, NOW())`,
                            [userId, planId, invoice.amount_paid / 100, invoiceNumber]
                        );
                    }
                }
                break;
            }
            case 'customer.subscription.deleted': {
                const subscription = event.data.object;
                await pool.query(
                    "UPDATE utilisateurs SET current_plan = 'Gratuit', subscription_expiry = NULL WHERE id IN (SELECT user_id FROM user_subscriptions WHERE stripe_subscription_id = $1)",
                    [subscription.id]
                );
                await pool.query('UPDATE user_subscriptions SET status = $1 WHERE stripe_subscription_id = $2', ['canceled', subscription.id]);
                break;
            }
        }
        res.json({ received: true });
    } catch (dbErr) {
        console.error('Webhook DB Error:', dbErr);
        res.status(500).json({ error: 'Erreur lors du traitement du webhook' });
    }
});

// GET /api/pricing/verify-session - Vérifier le statut du paiement et mettre à jour le profil (Fallback si webhook lent)
router.get('/verify-session/:sessionId', auth, async (req, res) => {
    const { sessionId } = req.params;
    try {
        const session = await stripe.checkout.sessions.retrieve(sessionId);
        if (session.payment_status === 'paid') {
            const result = await processSubscriptionSuccess(session, pool);
            res.json(result);
        } else {
            res.json({ status: 'pending' });
        }
    } catch (err) {
        console.error('Erreur Verification Stripe:', err);
        res.status(500).json({ error: 'Erreur lors de la vérification du paiement' });
    }
});

// GET /api/pricing/usage - Récupérer l'utilisation des limites du forfait
router.get('/usage', auth, async (req, res) => {
    try {
        const userId = req.user.id;

        // Récupérer les limites du plan actuel
        const planRes = await pool.query(
            `SELECT pp.limit_likes, pp.limit_proposals, pp.limit_discussions, pp.unlimited_discussions, 
                    pp.credits_offered, pp.contact_visibility, pp.can_see_profile_views, pp.plan_benefits,
                    pp.limit_projects, pp.limit_top_projects, pp.can_see_project_views, pp.has_badge
             FROM pricing_plans pp
             JOIN utilisateurs u ON u.current_plan = pp.name
             WHERE u.id = $1`,
            [userId]
        );

        const limits = planRes.rows.length > 0 ? planRes.rows[0] : {
            limit_likes: null,
            limit_proposals: null,
            limit_discussions: null,
            unlimited_discussions: false,
            credits_offered: 0,
            contact_visibility: 'none',
            can_see_profile_views: false,
            can_see_project_views: false,
            limit_projects: 1,
            limit_top_projects: 0,
            has_badge: false,
            plan_benefits: []
        };

        // Compter les likes (30 derniers jours)
        const likesRes = await pool.query(
            "SELECT COUNT(*) FROM likes_projets WHERE utilisateur_id = $1 AND created_at > NOW() - INTERVAL '30 days'",
            [userId]
        );

        // Compter les propositions (30 derniers jours)
        const proposalsRes = await pool.query(
            "SELECT COUNT(*) FROM associations WHERE id_investisseur = $1 AND date_proposition > NOW() - INTERVAL '30 days'",
            [userId]
        );

        // Compter les nouvelles discussions (30 derniers jours)
        const discussionsRes = await pool.query(
            `SELECT COUNT(DISTINCT CASE WHEN sender_id = $1 THEN receiver_id ELSE sender_id END) 
             FROM messages 
             WHERE (sender_id = $1 OR receiver_id = $1) 
             AND date_envoi > NOW() - INTERVAL '30 days'`,
            [userId]
        );

        // Compter les projets
        const projectsCountRes = await pool.query(
            "SELECT COUNT(*) FROM projets WHERE porteur_id = $1",
            [userId]
        );

        // Compter les top projets
        const topProjectsCountRes = await pool.query(
            "SELECT COUNT(*) FROM projets WHERE porteur_id = $1 AND mis_en_avant = TRUE",
            [userId]
        );

        res.json({
            usage: {
                likes: parseInt(likesRes.rows[0].count),
                proposals: parseInt(proposalsRes.rows[0].count),
                discussions: parseInt(discussionsRes.rows[0].count),
                projects: parseInt(projectsCountRes.rows[0].count),
                top_projects: parseInt(topProjectsCountRes.rows[0].count)
            },
            limits
        });
    } catch (err) {
        console.error('Erreur pricing usage:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// GET /api/pricing/history - Historique des factures de l'utilisateur
router.get('/history', auth, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT i.*, p.name as plan_name 
             FROM invoices i 
             JOIN pricing_plans p ON i.plan_id = p.id 
             WHERE i.user_id = $1 
             ORDER BY i.created_at DESC`,
            [req.user.id]
        );
        res.json(result.rows);
    } catch (err) {
        console.error('Erreur history:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// GET /api/pricing - Get all plans (filtered by type if provided)
router.get('/', async (req, res) => {
    const { type } = req.query; // 'talent' or 'porteur'
    try {
        let query = 'SELECT * FROM pricing_plans';
        const params = [];
        if (type) {
            query += ' WHERE type = $1';
            params.push(type);
        }
        query += ' ORDER BY order_index ASC';
        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (err) {
        console.error('Erreur fetch pricing:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// POST /api/pricing/subscribe - Pick a plan
router.post('/subscribe', auth, async (req, res) => {
    const { planId } = req.body;
    try {
        const planResult = await pool.query('SELECT * FROM pricing_plans WHERE id = $1', [planId]);
        if (planResult.rows.length === 0) return res.status(404).json({ error: 'Plan non trouvé' });
        
        const plan = planResult.rows[0];
        // Calculate expiry (30 days for now)
        const expiry = new Date();
        expiry.setDate(expiry.getDate() + 30);

        // Update user
        const userResult = await pool.query(
            'UPDATE utilisateurs SET current_plan = $1, subscription_expiry = $2 WHERE id = $3 RETURNING *',
            [plan.name, expiry, req.user.id]
        );

        res.json({ message: `Abonnement ${plan.name} activé`, user: userResult.rows[0] });
    } catch (err) {
        console.error('Erreur subscription:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Admin routes - Update or Create a plan
router.post('/admin', auth, async (req, res) => {
    if (req.user.type !== 'admin') return res.status(403).json({ error: 'Accès réservé aux administrateurs' });

    const { 
        id, name, price, period, description, features, is_popular, button_text, order_index, type,
        limit_likes, limit_proposals, limit_discussions, unlimited_discussions, credits_offered, contact_visibility,
        interval_count, interval_unit, can_see_profile_views, plan_benefits,
        limit_projects, limit_top_projects, can_see_project_views, has_badge
    } = req.body;

    try {
        if (id) {
            // Update
            const result = await pool.query(
                `UPDATE pricing_plans 
                 SET name = $1, price = $2, period = $3, description = $4, features = $5, is_popular = $6, 
                     button_text = $7, order_index = $8, type = $9, limit_likes = $10, limit_proposals = $11, 
                     limit_discussions = $12, unlimited_discussions = $13, credits_offered = $14, contact_visibility = $15,
                     interval_count = $16, interval_unit = $17, can_see_profile_views = $18, plan_benefits = $19,
                     limit_projects = $20, limit_top_projects = $21, can_see_project_views = $22, has_badge = $23
                 WHERE id = $24 RETURNING *`,
                [
                    name, price, period, description, JSON.stringify(features), is_popular, 
                    button_text, order_index, type || 'porteur', limit_likes, limit_proposals, 
                    limit_discussions, unlimited_discussions, credits_offered, contact_visibility || 'none',
                    interval_count || 1, interval_unit || 'month', can_see_profile_views || false, 
                    JSON.stringify(plan_benefits || []), 
                    limit_projects || 0, limit_top_projects || 0, can_see_project_views || false, has_badge || false,
                    id
                ]
            );
            res.json(result.rows[0]);
        } else {
            // Create
            const result = await pool.query(
                `INSERT INTO pricing_plans (
                    name, price, period, description, features, is_popular, button_text, 
                    order_index, type, limit_likes, limit_proposals, limit_discussions, 
                    unlimited_discussions, credits_offered, contact_visibility,
                    interval_count, interval_unit, can_see_profile_views, plan_benefits,
                    limit_projects, limit_top_projects, can_see_project_views, has_badge
                )
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23) RETURNING *`,
                [
                    name, price, period, description, JSON.stringify(features), is_popular, 
                    button_text, order_index, type || 'porteur', limit_likes, limit_proposals, 
                    limit_discussions, unlimited_discussions, credits_offered, contact_visibility || 'none',
                    interval_count || 1, interval_unit || 'month', can_see_profile_views || false,
                    JSON.stringify(plan_benefits || []),
                    limit_projects || 0, limit_top_projects || 0, can_see_project_views || false, has_badge || false
                ]
            );
            res.status(201).json(result.rows[0]);
        }
    } catch (err) {
        console.error('Erreur admin pricing:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// DELETE plan
router.delete('/admin/:id', auth, async (req, res) => {
    if (req.user.type !== 'admin') return res.status(403).json({ error: 'Accès réservé aux administrateurs' });

    try {
        await pool.query('DELETE FROM pricing_plans WHERE id = $1', [req.params.id]);
        res.json({ message: 'Plan supprimé' });
    } catch (err) {
        console.error('Erreur delete pricing:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

const { generateInvoicePDF } = require('../services/invoiceService');

// GET /api/pricing/invoice/:id/pdf - Télécharger la facture en PDF
router.get('/invoice/:id/pdf', auth, async (req, res) => {
    try {
        const invoiceResult = await pool.query(
            'SELECT i.*, p.name as plan_name FROM invoices i JOIN pricing_plans p ON i.plan_id = p.id WHERE i.id = $1 AND i.user_id = $2',
            [req.params.id, req.user.id]
        );
        
        if (invoiceResult.rows.length === 0) return res.status(404).json({ error: 'Facture non trouvée' });
        
        const invoice = invoiceResult.rows[0];
        const userResult = await pool.query('SELECT * FROM utilisateurs WHERE id = $1', [req.user.id]);
        const user = userResult.rows[0];
        const planResult = await pool.query('SELECT * FROM pricing_plans WHERE id = $1', [invoice.plan_id]);
        const plan = planResult.rows[0];

        const pdfBuffer = await generateInvoicePDF(invoice, user, plan);
        
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=facture-${invoice.invoice_number}.pdf`);
        res.send(pdfBuffer);
    } catch (err) {
        console.error('Erreur PDF:', err);
        res.status(500).json({ error: 'Erreur lors de la génération du PDF' });
    }
});

module.exports = router;
