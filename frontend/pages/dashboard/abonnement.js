import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { FiCheck, FiX, FiZap, FiStar, FiTarget, FiChevronRight, FiShield, FiCreditCard, FiCalendar, FiSettings, FiExternalLink, FiEye } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { loadStripe } from '@stripe/stripe-js';

const getStripe = () => {
    const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    if (!key) {
        console.error("❌ Stripe Publishable Key is missing in environment variables!");
        return null;
    }
    return loadStripe(key);
};

let stripePromise = null;
if (typeof window !== 'undefined') {
    stripePromise = getStripe();
}

export default function Subscription() {
    const { user, login } = useAuth();
    const router = useRouter();
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [subscribing, setSubscribing] = useState(false);
    const [usageData, setUsageData] = useState(null);
    const [boosting, setBoosting] = useState(false);

    useEffect(() => {
        if (user) {
            fetchPlans();
            fetchUsage();
        }
    }, [user]);

    const fetchPlans = async () => {
        if (!user) return;
        try {
            const planType = user.type === 'porteur' ? 'porteur' : 'talent';
            const res = await api.get(`/api/pricing?type=${planType}`);
            setPlans(res.data);
        } catch (err) {
            console.error('Erreur plans:', err);
            toast.error("Erreur lors du chargement des plans");
        } finally {
            setLoading(false);
        }
    };

    const fetchUsage = async () => {
        try {
            const res = await api.get('/api/pricing/usage');
            setUsageData(res.data);
        } catch (err) {
            console.error('Erreur usage:', err);
        }
    };

    const handleSubscribe = async (planId) => {
        setSubscribing(true);
        try {
            const res = await api.post('/api/pricing/create-checkout-session', { planId });
            const stripe = await stripePromise;
            if (res.data.url) {
                window.location.href = res.data.url;
            } else {
                await stripe.redirectToCheckout({ sessionId: res.data.id });
            }
        } catch (err) {
            console.error('Erreur Stripe:', err);
            toast.error(err.response?.data?.error || "Erreur lors de l'abonnement");
        } finally {
            setSubscribing(false);
        }
    };

    const handleManageSubscription = async () => {
        try {
            const res = await api.post('/api/pricing/create-portal-session');
            window.location.href = res.data.url;
        } catch (err) {
            toast.error("Impossible d'accéder à la gestion de l'abonnement.");
        }
    };

    const handleUseCredit = async () => {
        if (!user || user.credits <= 0) return;
        if (!window.confirm("Utiliser 1 crédit pour mettre en avant votre profil pendant 1 semaine ?")) return;

        setBoosting(true);
        try {
            const res = await api.post('/api/users/use-credit');
            toast.success("Votre profil est maintenant mis en avant ! 🚀");
            // Update local user state if possible or refresh
            if (typeof window !== 'undefined') window.location.reload();
        } catch (err) {
            toast.error(err.response?.data?.message || "Erreur lors de l'utilisation du crédit");
        } finally {
            setBoosting(false);
        }
    };

    const getIcon = (planName) => {
        if (planName === 'Gratuit') return <FiZap className="text-dark-400" />;
        if (planName === 'Standard') return <FiStar className="text-primary-500" />;
        if (planName === 'Premium') return <FiTarget className="text-accent-500" />;
        return <FiShield />;
    };

    return (
        <DashboardLayout activeTab="mon-abonnement">
            <Head><title>Mon Abonnement | Assobis</title></Head>

            <div className="max-w-5xl mx-auto pb-20">
                <header className="mb-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-4xl font-display font-bold text-dark-900 mb-2">Mon Abonnement 💳</h1>
                        <p className="text-dark-500">Gérez votre formule et accédez à des fonctionnalités exclusives.</p>
                    </div>
                    {user?.current_plan && user.current_plan !== 'Gratuit' && (
                        <button 
                            onClick={handleManageSubscription}
                            className="inline-flex items-center gap-2 py-3 px-6 bg-white border border-dark-200 text-dark-700 rounded-2xl font-bold hover:bg-dark-50 transition-all shadow-sm"
                        >
                            <FiSettings /> Gérer mon abonnement <FiExternalLink />
                        </button>
                    )}
                </header>

                {/* Status Actuel */}
                <div className="bg-white rounded-[2rem] p-8 border border-dark-100 shadow-sm mb-12 flex flex-col md:flex-row md:items-center justify-between gap-8">
                    <div className="flex items-center gap-6">
                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl ${
                            user?.current_plan === 'Premium' ? 'bg-accent-50 text-accent-600' :
                            user?.current_plan === 'Standard' ? 'bg-primary-50 text-primary-600' :
                            'bg-dark-50 text-dark-400'
                        }`}>
                            {getIcon(user?.current_plan)}
                        </div>
                        <div>
                            <span className="text-[10px] font-bold uppercase tracking-widest text-dark-400 mb-1 block">Plan Actuel</span>
                            <h2 className="text-2xl font-bold text-dark-900">{user?.current_plan || 'Gratuit'}</h2>
                        </div>
                    </div>
                    
                    {user?.current_plan !== 'Gratuit' && user?.subscription_expiry && (
                        <div className="flex items-center gap-4 py-4 px-6 bg-dark-50/50 rounded-2xl border border-dark-100">
                            <FiCalendar className="text-dark-400" />
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-dark-400">Prochain renouvellement</p>
                                <p className="font-bold text-dark-800">
                                    {format(new Date(user.subscription_expiry), 'dd MMMM yyyy', { locale: fr })}
                                </p>
                            </div>
                        </div>
                    )}

                    <div className="flex items-center justify-between gap-4 py-4 px-6 bg-primary-50/50 rounded-2xl border border-primary-100 min-w-[200px]">
                        <div className="flex items-center gap-4">
                            <FiCreditCard className="text-primary-500" />
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-primary-500">Crédits restants</p>
                                <p className="font-bold text-primary-700">{user?.credits || 0} crédits</p>
                            </div>
                        </div>
                        {user?.credits > 0 && (
                            <button 
                                onClick={handleUseCredit}
                                disabled={boosting}
                                className="ml-4 p-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors tooltip"
                                title="Mettre en avant mon profil (1 crédit = 1 semaine)"
                            >
                                <FiZap />
                            </button>
                        )}
                    </div>
                </div>

                {/* Featured Status Indicator */}
                {user?.featured_until && new Date(user.featured_until) > new Date() && (
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-12 p-6 bg-gradient-to-r from-accent-500 to-accent-600 rounded-[2rem] text-white flex items-center justify-between shadow-xl shadow-accent-500/20"
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center text-2xl">🚀</div>
                            <div>
                                <h3 className="font-bold text-lg">Votre profil est mis en avant !</h3>
                                <p className="text-white/80 text-sm">Boost actif jusqu'au {format(new Date(user.featured_until), 'dd MMMM yyyy', { locale: fr })}</p>
                            </div>
                        </div>
                        <button 
                            onClick={handleUseCredit}
                            className="px-6 py-2 bg-white/20 hover:bg-white/30 rounded-full font-bold transition-all"
                        >
                            Prolonger le boost
                        </button>
                    </motion.div>
                )}

                {/* Usage Stats Section */}
                {usageData && (
                    <div className="bg-white rounded-[2rem] p-8 border border-dark-100 shadow-sm mb-12">
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-xl font-bold text-dark-900 flex items-center gap-2">
                                <span className="p-2 bg-dark-50 rounded-lg"><FiSettings className="text-dark-400" /></span>
                                Utilisation des limites (30 derniers jours)
                            </h2>
                            <span className="text-xs font-bold uppercase tracking-widest text-dark-400 px-3 py-1 bg-dark-50 rounded-full">Renouvellement automatique</span>
                        </div>
                        
                        <div className="grid md:grid-cols-3 gap-8">
                            {/* Likes Progress */}
                            <div className="space-y-3">
                                <div className="flex justify-between items-end">
                                    <p className="text-sm font-bold text-dark-700">Coups de cœur</p>
                                    <p className="text-xs text-dark-500">{usageData.usage.likes} / {usageData.limits.limit_likes || '∞'}</p>
                                </div>
                                <div className="h-2 w-full bg-dark-50 rounded-full overflow-hidden">
                                    <div 
                                        className={`h-full rounded-full transition-all duration-1000 ${
                                            usageData.limits.limit_likes && (usageData.usage.likes / usageData.limits.limit_likes) > 0.8 ? 'bg-red-500' : 'bg-primary-500'
                                        }`}
                                        style={{ width: `${usageData.limits.limit_likes ? Math.min(100, (usageData.usage.likes / usageData.limits.limit_likes) * 100) : 0}%` }}
                                    ></div>
                                </div>
                            </div>

                            {/* Proposals Progress */}
                            <div className="space-y-3">
                                <div className="flex justify-between items-end">
                                    <p className="text-sm font-bold text-dark-700">Propositions envoyées</p>
                                    <p className="text-xs text-dark-500">{usageData.usage.proposals} / {usageData.limits.limit_proposals || '∞'}</p>
                                </div>
                                <div className="h-2 w-full bg-dark-50 rounded-full overflow-hidden">
                                    <div 
                                        className={`h-full rounded-full transition-all duration-1000 ${
                                            usageData.limits.limit_proposals && (usageData.usage.proposals / usageData.limits.limit_proposals) > 0.8 ? 'bg-red-500' : 'bg-primary-500'
                                        }`}
                                        style={{ width: `${usageData.limits.limit_proposals ? Math.min(100, (usageData.usage.proposals / usageData.limits.limit_proposals) * 100) : 0}%` }}
                                    ></div>
                                </div>
                            </div>

                            {/* Discussions Progress */}
                            <div className="space-y-3">
                                <div className="flex justify-between items-end">
                                    <p className="text-sm font-bold text-dark-700">Nouvelles discussions</p>
                                    <p className="text-xs text-dark-500">
                                        {usageData.limits.unlimited_discussions ? 'Illimité' : `${usageData.usage.discussions} / ${usageData.limits.limit_discussions || '∞'}`}
                                    </p>
                                </div>
                                <div className="h-2 w-full bg-dark-50 rounded-full overflow-hidden">
                                    <div 
                                        className={`h-full rounded-full transition-all duration-1000 ${
                                            !usageData.limits.unlimited_discussions && usageData.limits.limit_discussions && (usageData.usage.discussions / usageData.limits.limit_discussions) > 0.8 ? 'bg-red-500' : 'bg-primary-500'
                                        }`}
                                        style={{ width: `${usageData.limits.unlimited_discussions ? 100 : (usageData.limits.limit_discussions ? Math.min(100, (usageData.usage.discussions / usageData.limits.limit_discussions) * 100) : 0)}%` }}
                                    ></div>
                                </div>
                            </div>

                            {/* Projects Progress (Porteurs only) */}
                            {user?.type === 'porteur' && (
                                <div className="space-y-3">
                                    <div className="flex justify-between items-end">
                                        <p className="text-sm font-bold text-dark-700">Projets publiés</p>
                                        <p className="text-xs text-dark-500">{usageData.usage.projects} / {usageData.limits.limit_projects || '∞'}</p>
                                    </div>
                                    <div className="h-2 w-full bg-dark-50 rounded-full overflow-hidden">
                                        <div 
                                            className={`h-full rounded-full transition-all duration-1000 ${
                                                usageData.limits.limit_projects && (usageData.usage.projects / usageData.limits.limit_projects) >= 1 ? 'bg-red-500' : 'bg-primary-500'
                                            }`}
                                            style={{ width: `${usageData.limits.limit_projects ? Math.min(100, (usageData.usage.projects / usageData.limits.limit_projects) * 100) : 0}%` }}
                                        ></div>
                                    </div>
                                </div>
                            )}

                            {/* Top Projects Progress (Porteurs only) */}
                            {user?.type === 'porteur' && (
                                <div className="space-y-3">
                                    <div className="flex justify-between items-end">
                                        <p className="text-sm font-bold text-dark-700">Top Projets (Actifs)</p>
                                        <p className="text-xs text-dark-500">{usageData.usage.top_projects} / {usageData.limits.limit_top_projects || 0}</p>
                                    </div>
                                    <div className="h-2 w-full bg-dark-50 rounded-full overflow-hidden">
                                        <div 
                                            className={`h-full rounded-full transition-all duration-1000 ${
                                                usageData.limits.limit_top_projects && (usageData.usage.top_projects / usageData.limits.limit_top_projects) >= 1 ? 'bg-red-500' : 'bg-primary-500'
                                            }`}
                                            style={{ width: `${usageData.limits.limit_top_projects ? Math.min(100, (usageData.usage.top_projects / usageData.limits.limit_top_projects) * 100) : 0}%` }}
                                        ></div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="mt-8 grid md:grid-cols-2 gap-4">
                            <div className="p-4 bg-primary-50 rounded-2xl border border-primary-100 flex items-center gap-4">
                                <FiZap className="text-primary-600 shrink-0" />
                                <div className="text-sm text-primary-700">
                                    <strong>Coordonnées :</strong> 
                                    <span className="ml-1">
                                        {usageData.limits.contact_visibility === 'full' ? 'Visibilité Totale' : usageData.limits.contact_visibility === 'partial' ? 'Visibilité Partielle' : 'Masquées'}
                                    </span>
                                </div>
                            </div>
                            
                            <div className={`p-4 rounded-2xl border flex items-center gap-4 ${usageData.limits.has_badge ? 'bg-green-50 border-green-100' : 'bg-dark-50 border-dark-100'}`}>
                                <FiStar className={usageData.limits.has_badge ? 'text-green-600' : 'text-dark-400'} />
                                <div className={`text-sm ${usageData.limits.has_badge ? 'text-green-700 font-bold' : 'text-dark-500'}`}>
                                    {usageData.limits.has_badge ? 'Badge de confiance disponible 🛡️' : 'Badge de confiance indisponible'}
                                </div>
                            </div>

                            <div className="p-4 bg-primary-50 rounded-2xl border border-primary-100 flex items-center justify-between col-span-full">
                                <div className="flex items-center gap-4">
                                    <FiEye className="text-primary-600" />
                                    <p className="text-sm text-primary-700 font-medium">
                                        Accès aux statistiques de visites : 
                                        <strong className="ml-1">{usageData.limits.can_see_profile_views && usageData.limits.can_see_project_views ? 'Complet' : usageData.limits.can_see_profile_views ? 'Profil uniquement' : 'Aucun'}</strong>
                                    </p>
                                </div>
                                <button 
                                    onClick={() => router.push(user?.type === 'porteur' ? '/dashboard/visites-projets' : '/dashboard/visites')}
                                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                                        usageData.limits.can_see_profile_views || usageData.limits.can_see_project_views
                                        ? 'bg-primary-600 text-white hover:bg-primary-700 shadow-md'
                                        : 'bg-dark-200 text-dark-600 hover:bg-dark-300'
                                    }`}
                                >
                                    {usageData.limits.can_see_profile_views || usageData.limits.can_see_project_views ? 'Accéder aux statistiques' : 'Débloquer les statistiques'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Grid des Plans */}
                <div className="grid md:grid-cols-3 gap-8">
                    {loading ? (
                        [1, 2, 3].map(i => <div key={i} className="h-96 bg-white rounded-[2.5rem] animate-pulse border border-dark-100"></div>)
                    ) : (
                        plans.map((plan) => {
                            const isCurrent = user?.current_plan?.trim().toLowerCase() === plan.name?.trim().toLowerCase();
                            const isPremium = plan.name === 'Premium';

                            return (
                                <div 
                                    key={plan.id}
                                    className={`relative p-8 rounded-[2.5rem] border transition-all duration-300 flex flex-col ${
                                        isCurrent ? 'border-primary-500 bg-primary-50/10 ring-4 ring-primary-500/5' : 
                                        'bg-white border-dark-100 hover:border-primary-200 shadow-sm'
                                    }`}
                                >
                                    {isCurrent && (
                                        <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-primary-500 text-white text-[10px] font-bold uppercase tracking-widest rounded-full">
                                            Plan Actuel
                                        </div>
                                    )}

                                    <div className="mb-8">
                                        <h3 className="text-xl font-bold text-dark-900 mb-2">{plan.name}</h3>
                                        <div className="flex items-baseline gap-1 mb-2">
                                            <span className="text-4xl font-bold text-dark-900">{parseFloat(plan.price).toFixed(0)}€</span>
                                            <span className="text-dark-400 text-sm">/ {plan.interval_count > 1 ? plan.interval_count : ''} {plan.interval_unit === 'year' ? (plan.interval_count > 1 ? 'ans' : 'an') : 'mois'}</span>
                                        </div>
                                        {parseFloat(plan.price) > 0 ? (
                                            <p className="text-[10px] text-dark-400 font-bold uppercase tracking-widest mb-4 italic">
                                                + TVA 21% (Belgique) appliquée au paiement
                                            </p>
                                        ) : (
                                            <div className="h-4 mb-4"></div>
                                        )}
                                        <p className="text-sm text-dark-500 leading-relaxed min-h-[3rem]">
                                            {plan.description}
                                        </p>
                                    </div>

                                    {plan.plan_benefits && plan.plan_benefits.length > 0 && (
                                        <div className="mb-6 p-4 bg-dark-50 rounded-2xl border border-dark-100">
                                            <h4 className="text-xs font-bold uppercase tracking-widest text-dark-400 mb-3">Points clés</h4>
                                            <ul className="space-y-2">
                                                {plan.plan_benefits.map((benefit, bIdx) => (
                                                    <li key={bIdx} className="flex items-center gap-2 text-sm text-dark-700">
                                                        <FiCheck className="text-green-500 shrink-0" />
                                                        <span>{benefit}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    <ul className="space-y-4 mb-10 flex-1 border-t border-dark-50 pt-6">
                                        {plan.features.map((feat, idx) => (
                                            <li key={idx} className="flex gap-3 text-sm">
                                                <div className={`mt-0.5 shrink-0 ${feat.included ? 'text-green-500' : 'text-dark-300'}`}>
                                                    {feat.included ? <FiCheck size={18} /> : <FiX size={18} />}
                                                </div>
                                                <span className={feat.included ? 'text-dark-700 font-medium' : 'text-dark-400 line-through'}>
                                                    {feat.name} {feat.value && `(${feat.value})`}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>

                                    <button
                                        onClick={() => handleSubscribe(plan.id)}
                                        disabled={isCurrent || subscribing}
                                        className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all ${
                                            isCurrent ? 'bg-dark-100 text-dark-400 cursor-default' :
                                            isPremium ? 'bg-accent-600 hover:bg-accent-700 text-white shadow-lg shadow-accent-600/20' :
                                            'bg-primary-600 hover:bg-primary-700 text-white shadow-lg shadow-primary-600/20'
                                        }`}
                                    >
                                        {isCurrent ? 'Forfait actuel' : plan.button_text} <FiChevronRight />
                                    </button>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
