import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { FiCheck, FiX, FiZap, FiTarget, FiStar, FiChevronRight, FiAward, FiSearch, FiPhoneCall, FiHelpCircle } from 'react-icons/fi';
import Header from '../components/Header';
import Footer from '../components/Footer';
import api from '../lib/api';
import { loadStripe } from '@stripe/stripe-js';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'next/router';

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

export default function Pricing() {
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [subscribingId, setSubscribingId] = useState(null);
    const { user } = useAuth();
    const router = useRouter();

    useEffect(() => {
        const fetchPlans = async () => {
            try {
                const res = await api.get('/api/pricing');
                setPlans(res.data);
            } catch (err) {
                console.error('Erreur plans:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchPlans();
    }, []);

    const handleSubscribe = async (planId) => {
        if (!user) {
            toast.error("Veuillez vous connecter pour souscrire à un plan.");
            router.push('/login?redirect=/tarifs');
            return;
        }

        setSubscribingId(planId);
        try {
            const res = await api.post('/api/pricing/create-checkout-session', { planId });
            const stripe = await stripePromise;
            if (res.data.url) {
                window.location.href = res.data.url;
            } else {
                await stripe.redirectToCheckout({ sessionId: res.data.id });
            }
        } catch (err) {
            console.error('Erreur souscription:', err);
            toast.error("Une erreur est survenue lors de l'initialisation du paiement.");
        } finally {
            setSubscribingId(null);
        }
    };

    const getIcon = (idx) => {
        const icons = [<FiZap key="1" />, <FiStar key="2" />, <FiTarget key="3" />];
        return icons[idx % icons.length];
    };

    return (
        <div className="min-h-screen flex flex-col pt-28 bg-white dark:bg-dark-950 font-body">
            <Head>
                <title>Tarifs & Plans | Assobis</title>
                <meta name="description" content="Découvrez nos plans et tarifs pour propulser votre projet entrepreneurial avec Assobis." />
            </Head>

            <Header />

            <main className="flex-1">
                {/* Hero Section */}
                <section className="py-20 text-center container-app">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <h1 className="text-4xl md:text-6xl font-display font-bold text-dark-950 dark:text-white mb-6">
                            Propulsez votre ambition avec <span className="text-primary-600">le bon plan</span>.
                        </h1>
                        <p className="text-xl text-dark-500 max-w-2xl mx-auto mb-10">
                            Choisissez la solution qui correspond à l'avancement de votre projet. Pas de frais cachés, une transparence totale.
                        </p>
                    </motion.div>
                </section>

                {/* Pricing Grid */}
                <section className="pb-32 container-app">
                    <div className="grid lg:grid-cols-3 gap-8">
                        {loading ? (
                            [1, 2, 3].map(i => (
                                <div key={i} className="h-[600px] bg-dark-50 dark:bg-dark-900 rounded-[3rem] animate-pulse"></div>
                            ))
                        ) : (
                            plans.map((plan, idx) => (
                                <motion.div
                                    key={plan.id}
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.6, delay: idx * 0.1 }}
                                    className={`relative p-8 md:p-12 rounded-[3rem] border transition-all duration-500 group overflow-hidden ${
                                        plan.is_popular 
                                            ? 'bg-dark-950 text-white border-primary-500 shadow-2xl scale-105 z-10' 
                                            : 'bg-white dark:bg-dark-900 border-dark-100 dark:border-dark-800 hover:border-primary-300'
                                    }`}
                                >
                                    {plan.is_popular && (
                                        <div className="absolute top-0 right-0 py-2 px-8 bg-primary-600 text-white font-bold text-sm rounded-bl-3xl">
                                            CONSEILLÉ
                                        </div>
                                    )}

                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mb-8 ${
                                        plan.is_popular ? 'bg-primary-600 text-white' : 'bg-primary-50 dark:bg-primary-900/20 text-primary-600'
                                    }`}>
                                        {getIcon(idx)}
                                    </div>

                                    <h3 className="text-2xl font-display font-bold mb-4">{plan.name}</h3>
                                    <p className={`mb-8 ${plan.is_popular ? 'text-dark-400' : 'text-dark-500'}`}>
                                        {plan.description}
                                    </p>

                                    <div className="flex items-baseline gap-1 mb-2">
                                        <span className="text-5xl font-bold">{parseFloat(plan.price).toFixed(0)}€</span>
                                        <span className={plan.is_popular ? 'text-dark-400' : 'text-dark-500'}>/{plan.period}</span>
                                    </div>
                                    {parseFloat(plan.price) > 0 ? (
                                        <p className="text-[10px] text-dark-400 font-bold uppercase tracking-widest mb-8 italic">
                                            + TVA 21% (Belgique) appliquée au paiement
                                        </p>
                                    ) : (
                                        <div className="h-4 mb-8"></div>
                                    )}

                                    <ul className="space-y-4 mb-12">
                                        {plan.features.map((feat, fidx) => (
                                            <li key={fidx} className="flex items-start gap-4">
                                                <div className={`mt-1 shrink-0 ${feat.included ? 'text-green-500' : 'text-dark-400 opacity-40'}`}>
                                                    {feat.included ? <FiCheck /> : <FiX />}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className={`font-medium ${!feat.included && 'opacity-40 line-through'}`}>
                                                        {feat.name}
                                                    </span>
                                                    {feat.value && feat.included && (
                                                        <span className="text-xs font-bold text-primary-500 uppercase tracking-wider mt-1">
                                                            {feat.value}
                                                        </span>
                                                    )}
                                                </div>
                                            </li>
                                        ))}
                                    </ul>

                                    <button 
                                        onClick={() => handleSubscribe(plan.id)}
                                        disabled={subscribingId === plan.id || user?.current_plan?.toLowerCase() === plan.name?.toLowerCase()}
                                        className={`w-full py-5 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all ${
                                        user?.current_plan?.toLowerCase() === plan.name?.toLowerCase()
                                            ? 'bg-dark-100 dark:bg-dark-800 text-dark-400 cursor-default' :
                                        plan.is_popular 
                                            ? 'bg-primary-600 hover:bg-primary-700 text-white shadow-xl shadow-primary-600/20' 
                                            : 'bg-dark-100 dark:bg-dark-800 hover:bg-dark-200 text-dark-900 dark:text-white'
                                    }`}>
                                        {subscribingId === plan.id ? 'Chargement...' : user?.current_plan?.toLowerCase() === plan.name?.toLowerCase() ? 'Forfait actuel' : plan.button_text} <FiChevronRight />
                                    </button>
                                </motion.div>
                            ))
                        )}
                    </div>
                </section>

                {/* Features Highlights */}
                <section className="py-24 bg-dark-50 dark:bg-dark-900/50">
                    <div className="container-app">
                        <div className="text-center mb-16">
                            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4 italic">Pourquoi passer au Premium ?</h2>
                            <p className="text-dark-500 max-w-2xl mx-auto">Maximisez vos chances de réussite avec nos outils exclusifs.</p>
                        </div>
                        <div className="grid md:grid-cols-3 gap-12">
                            <div className="text-center">
                                <div className="w-16 h-16 bg-white dark:bg-dark-800 rounded-3xl shadow-sm flex items-center justify-center text-primary-600 text-3xl mx-auto mb-6">
                                    <FiSearch />
                                </div>
                                <h4 className="text-xl font-bold mb-3">Matching Intelligent via IA</h4>
                                <p className="text-dark-500">Notre algorithme analyse les compétences et les visions pour vous proposer les profils les plus compatibles avec votre ADN.</p>
                            </div>
                            <div className="text-center">
                                <div className="w-16 h-16 bg-white dark:bg-dark-800 rounded-3xl shadow-sm flex items-center justify-center text-primary-600 text-3xl mx-auto mb-6">
                                    <FiAward />
                                </div>
                                <h4 className="text-xl font-bold mb-3">Kit AssoBis Pro</h4>
                                <p className="text-dark-500">Accédez à nos modèles de contrats, pactes d'associés et guides stratégiques pour sécuriser votre collaboration dès le premier jour.</p>
                            </div>
                            <div className="text-center">
                                <div className="w-16 h-16 bg-white dark:bg-dark-800 rounded-3xl shadow-sm flex items-center justify-center text-primary-600 text-3xl mx-auto mb-6">
                                    <FiPhoneCall />
                                </div>
                                <h4 className="text-xl font-bold mb-3">Call d'Onboarding</h4>
                                <p className="text-dark-500">Un expert AssoBis vous accompagne lors d'un appel privé pour optimiser votre profil et votre stratégie de recherche.</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* FAQ Section */}
                <section className="py-32 container-app max-w-4xl mx-auto">
                    <div className="text-center mb-16">
                        <FiHelpCircle className="text-primary-600 text-5xl mx-auto mb-6 opacity-20" />
                        <h2 className="text-3xl md:text-5xl font-display font-bold">Questions fréquentes</h2>
                    </div>
                    
                    <div className="space-y-6">
                        {[
                            { q: "Puis-je changer de plan à tout moment ?", a: "Oui, vous pouvez passer d'un plan à un autre ou annuler votre abonnement quand vous le souhaitez depuis votre tableau de bord." },
                            { q: "Comment fonctionnent les boosts de projet ?", a: "Un boost met votre projet en tête de liste dans les résultats de recherche et dans les recommandations envoyées aux talents pendant 7 jours." },
                            { q: "Le paiement est-il sécurisé ?", a: "Absolument. Nous utilisons Stripe pour garantir des transactions 100% sécurisées. Vos informations bancaires ne transitent jamais par nos serveurs." },
                            { q: "Besoin de plusieurs associés ?", a: "Les plans Premium et Elite vous permettent de gérer plusieurs processus de recherche simultanément pour bâtir une équipe complète." }
                        ].map((item, i) => (
                            <div key={i} className="p-8 bg-white dark:bg-dark-900 border border-dark-100 dark:border-dark-800 rounded-3xl">
                                <h4 className="text-lg font-bold mb-4 flex items-center gap-3">
                                    <span className="w-2 h-2 bg-primary-500 rounded-full"></span> {item.q}
                                </h4>
                                <p className="text-dark-500 leading-relaxed">{item.a}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Custom CTA */}
                <section className="py-20 mb-32">
                    <div className="container-app">
                        <div className="bg-primary-600 rounded-[3rem] p-12 md:p-20 text-center text-white shadow-2xl shadow-primary-500/30 overflow-hidden relative">
                            <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-white rounded-full blur-[120px]"></div>
                                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-white rounded-full blur-[120px]"></div>
                            </div>
                            
                            <h2 className="text-4xl md:text-5xl font-display font-bold mb-6 relative z-10 italic">Besoin d'une solution sur-mesure ?</h2>
                            <p className="text-xl opacity-90 mb-12 max-w-2xl mx-auto relative z-10 italic font-medium">Vous êtes une structure d'accompagnement ou vous avez des besoins spécifiques pour votre équipe ? Discutons-en.</p>
                            <Link 
                                href="/contact"
                                className="inline-block bg-white text-primary-600 px-10 py-5 rounded-2xl font-bold text-lg hover:bg-dark-50 transition-all shadow-xl relative z-10"
                            >
                                Contacter l'équipe Sales
                            </Link>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
