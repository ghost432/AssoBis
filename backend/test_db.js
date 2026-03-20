const pool = require('./config/db');
const { createNotification } = require('./utils/notificationService');

async function testSubscriptionAndNotif() {
    const userId = 11;
    const planId = 5;
    const planName = 'Standard';
    const customer = 'cus_test_manual';
    const subscription = 'sub_test_manual';

    try {
        console.log('--- Testing user_subscriptions insert ---');
        const subResult = await pool.query(
            `INSERT INTO user_subscriptions (user_id, plan_id, stripe_customer_id, stripe_subscription_id, status)
             VALUES ($1, $2, $3, $4, 'active')
             ON CONFLICT (user_id) DO UPDATE SET 
                plan_id = EXCLUDED.plan_id, 
                stripe_subscription_id = EXCLUDED.stripe_subscription_id,
                status = 'active'
             RETURNING *`,
            [userId, planId, customer, subscription]
        );
        console.log('✅ user_subscriptions result:', subResult.rows[0]);

        console.log('\n--- Testing createNotification ---');
        const notifResult = await createNotification({
            userId: userId,
            type: 'systeme',
            titre: 'TEST : Abonnement Activé ! 💎',
            contenu: `Félicitations, votre forfait ${planName} est désormais actif. Profitez de vos nouveaux avantages !`,
            lien: '/dashboard/abonnement'
        });
        console.log('✅ Notification result:', notifResult);

    } catch (err) {
        console.error('❌ Test Error:', err);
    } finally {
        pool.end();
    }
}

testSubscriptionAndNotif();
