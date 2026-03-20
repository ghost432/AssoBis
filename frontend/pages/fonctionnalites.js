import Head from 'next/head';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
    FiZap, FiUsers, FiShield, FiSearch, 
    FiMessageCircle, FiTarget, FiTrendingUp, 
    FiCheckCircle, FiArrowRight, FiActivity
} from 'react-icons/fi';
import Header from '../components/Header';
import Footer from '../components/Footer';

const features = [
    {
        title: "IA de Matching Avancé",
        description: "Notre algorithme propriétaire analyse vos compétences, vos valeurs et votre vision pour vous proposer des associés avec un score de compatibilité précis.",
        icon: FiZap,
        color: "bg-amber-100 text-amber-600",
        details: ["Analyse de personnalité", "Matching de compétences techniques", "Alignement des objectifs financiers", "Détection de complémentarité"]
    },
    {
        title: "Réseau d'Entrepreneurs",
        description: "Accédez à la plus grande base de données de porteurs de projets et de talents en Belgique. Plus de 20 000 profils qualifiés vous attendent.",
        icon: FiUsers,
        color: "bg-blue-100 text-blue-600",
        details: ["CTO, CEO, CMO, CFO", "Filtres géographiques (Bruxelles, Liège, Gand...)", "Vérification des profils", "Statut de recherche active"]
    },
    {
        title: "Protection & Sécurité",
        description: "Entreprendre est un risque, nous vous aidons à le minimiser. Profitez d'outils pour sécuriser vos échanges et votre future association.",
        icon: FiShield,
        color: "bg-emerald-100 text-emerald-600",
        details: ["Modèles de clauses de confidentialité (NDA)", "Kit de pacte d'associés", "Guides juridiques", "Vérification d'identité (optionnelle)"]
    },
    {
        title: "Outils de Collaboration",
        description: "Une suite d'outils intégrée pour passer de la simple mise en relation au lancement effectif de votre projet sans quitter la plateforme.",
        icon: FiMessageCircle,
        color: "bg-indigo-100 text-indigo-600",
        details: ["Messagerie instantanée sécurisée", "Notifications temps réel", "Tableau de bord de suivi", "Gestion des candidatures"]
    }
];

export default function Fonctionnalites() {
    return (
        <div className="min-h-screen flex flex-col pt-20 bg-white dark:bg-dark-950">
            <Head>
                <title>Fonctionnalités | IA Matching & Réseau Entrepreneurs | Assobis</title>
                <meta name="description" content="Découvrez les outils Assobis pour propulser votre startup : IA de matching, réseau de talents, suivi de projets et sécurité juridique." />
            </Head>

            <Header />

            <main className="flex-1">
                {/* Hero section */}
                <section className="relative py-24 overflow-hidden">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none z-0">
                        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary-100/50 dark:bg-primary-900/10 rounded-full blur-[120px]"></div>
                        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent-100/50 dark:bg-accent-900/10 rounded-full blur-[120px]"></div>
                    </div>

                    <div className="container-app relative z-10 text-center">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6 }}
                            className="inline-block px-4 py-2 rounded-full bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 font-bold text-sm mb-6"
                        >
                            EXPÉRIENCE SUR-MESURE
                        </motion.div>
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.1 }}
                            className="text-4xl md:text-6xl font-display font-black mb-8 leading-tight tracking-tight text-dark-950 dark:text-white"
                        >
                            Propulsez votre Startup avec<br/>
                            <span className="gradient-text">les meilleurs outils.</span>
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                            className="text-xl text-dark-500 dark:text-dark-400 max-w-3xl mx-auto mb-12"
                        >
                            Assobis n'est pas qu'un annuaire. C'est une plateforme intelligente conçue pour 
                            trouver, connecter et sécuriser vos futures associations entrepreneuriales.
                        </motion.p>
                    </div>
                </section>

                {/* Features Grid */}
                <section className="py-12 pb-32">
                    <div className="container-app">
                        <div className="grid md:grid-cols-2 gap-8">
                            {features.map((f, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    whileInView={{ opacity: 1, scale: 1 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.5, delay: i * 0.1 }}
                                    className="p-8 md:p-12 rounded-[3rem] bg-dark-50 dark:bg-dark-900/50 border border-dark-100 dark:border-dark-800 hover:border-primary-200 transition-all group"
                                >
                                    <div className={`w-16 h-16 rounded-2xl ${f.color} flex items-center justify-center text-3xl mb-8 group-hover:scale-110 transition-transform`}>
                                        <f.icon />
                                    </div>
                                    <h3 className="text-2xl md:text-3xl font-display font-bold mb-6 italic">{f.title}</h3>
                                    <p className="text-lg text-dark-500 mb-8 leading-relaxed">
                                        {f.description}
                                    </p>
                                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {f.details.map((detail, j) => (
                                            <li key={j} className="flex items-center gap-3 text-sm font-medium text-dark-700 dark:text-dark-300">
                                                <FiCheckCircle className="text-primary-500 shrink-0" /> {detail}
                                            </li>
                                        ))}
                                    </ul>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Focus Sections */}
                <section className="py-24 bg-dark-950 text-white overflow-hidden relative">
                    <div className="container-app relative z-10">
                        <div className="flex flex-col lg:flex-row items-center gap-20">
                            <div className="flex-1">
                                <h2 className="text-3xl md:text-5xl font-display font-bold mb-8 italic">
                                    Une expérience <span className="text-primary-500">unifiée</span>
                                </h2>
                                <div className="space-y-8">
                                    {[
                                        { title: "Publiez votre projet", desc: "Décrivez votre vision et vos besoins en quelques minutes." },
                                        { title: "Recevez des candidatures", desc: "Des talents motivés vous contactent directement via la plateforme." },
                                        { title: "Filtrez & Discutez", desc: "Utilisez nos filtres IA pour identifier les meilleurs profils et lancez la discussion." }
                                    ].map((step, i) => (
                                        <div key={i} className="flex gap-6">
                                            <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center font-bold text-primary-500 shrink-0 border border-white/10">
                                                {i + 1}
                                            </div>
                                            <div>
                                                <h4 className="text-xl font-bold mb-2">{step.title}</h4>
                                                <p className="opacity-60">{step.desc}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="flex-1 relative">
                                <div className="absolute inset-0 bg-primary-600/20 blur-[100px] rounded-full"></div>
                                <div className="relative z-10 bg-white/5 backdrop-blur-md rounded-[3rem] p-8 border border-white/10 shadow-2xl">
                                    <div className="flex items-center gap-4 mb-8">
                                        <div className="w-12 h-12 rounded-full bg-primary-600 flex items-center justify-center text-xl">
                                            <FiActivity />
                                        </div>
                                        <div>
                                            <p className="font-bold text-lg">Matching en cours...</p>
                                            <p className="text-sm opacity-50">Analyse de 3 400 profils</p>
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        {[65, 89, 94].map((v, i) => (
                                            <div key={i} className="bg-white/5 rounded-2xl p-4 flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-dark-800 border border-white/10"></div>
                                                    <div className="h-4 w-24 bg-white/10 rounded-full"></div>
                                                </div>
                                                <div className="text-primary-400 font-bold">{v}%</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Final CTA */}
                <section className="py-32 container-app text-center">
                    <h2 className="text-3xl md:text-5xl font-display font-bold mb-12 italic">
                        Prêt à bâtir votre <span className="gradient-text">Dream Team ?</span>
                    </h2>
                    <div className="flex flex-col sm:flex-row gap-6 justify-center">
                        <Link href="/choix-profil" className="btn-primary px-12 h-16 text-lg">Démarrer gratuitement</Link>
                        <Link href="/talents" className="btn-ghost px-12 h-16 text-lg">Découvrir les talents</Link>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
