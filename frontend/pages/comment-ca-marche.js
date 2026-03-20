import Head from 'next/head';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { motion } from 'framer-motion';
import { FiUserCheck, FiCpu, FiMessageCircle, FiArrowRight, FiZap, FiTarget, FiStar } from 'react-icons/fi';
import { useRouter } from 'next/router';

export default function HowItWorks() {
    const router = useRouter();

    const fadeIn = {
        initial: { opacity: 0, y: 30 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true },
        transition: { duration: 0.6 }
    };

    const steps = [
        {
            icon: <FiUserCheck size={28} />,
            title: "1. Créez votre profil",
            desc: "Que vous soyez un porteur de projet avec une idée visionnaire ou un talent aux compétences pointues (développeur, marketeur, designer), inscrivez-vous et complétez votre profil en détaillant vos besoins ou vos expertises.",
            color: "primary"
        },
        {
            icon: <FiCpu size={28} />,
            title: "2. Matching Intelligent",
            desc: "Notre algorithme analyse vos critères, vos secteurs d'activité et vos ambitions pour vous proposer les profils les plus compatibles. Plus votre profil est complet, plus le matching est précis.",
            color: "accent"
        },
        {
            icon: <FiMessageCircle size={28} />,
            title: "3. Connectez & Collaborez",
            desc: "Engagez la conversation via notre messagerie sécurisée. Discutez de votre vision, partagez vos objectifs et lancez ensemble le prochain succès entrepreneurial belge.",
            color: "green"
        }
    ];

    return (
        <div className="min-h-screen flex flex-col pt-28 bg-white dark:bg-dark-950 font-body">
            <Head>
                <title>Comment ça marche | Assobis - Le Matching Intelligent</title>
                <meta name="description" content="Découvrez comment Assobis utilise l'intelligence pour connecter porteurs de projets et talents." />
            </Head>

            <Header />

            <main className="flex-1">
                {/* Hero Section */}
                <section className="py-20 md:py-28 relative overflow-hidden">
                    <div className="container-app relative z-10">
                        <div className="max-w-4xl mx-auto text-center">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.8 }}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-primary-50 dark:bg-primary-900/20 text-primary-600 rounded-full text-sm font-bold mb-8"
                            >
                                <FiZap className="animate-pulse" /> La technologie au service de l'humain
                            </motion.div>
                            <motion.h1 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.2 }}
                                className="text-4xl md:text-6xl font-display font-bold text-dark-950 dark:text-white mb-8"
                            >
                                Comment fonctionne le <span className="gradient-text">Matching Intelligent</span> ?
                            </motion.h1>
                            <motion.p 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.4 }}
                                className="text-xl text-dark-500 dark:text-dark-400 leading-relaxed max-w-2xl mx-auto"
                            >
                                Finis les balayages infinis. Assobis utilise des algorithmes avancés pour faire matcher les bonnes personnes au bon moment.
                            </motion.p>
                        </div>

                        <motion.div 
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 1, delay: 0.6 }}
                            className="mt-20 rounded-[3rem] overflow-hidden shadow-3xl border-4 border-white dark:border-dark-900"
                        >
                            <img 
                                src="/images/how_it_works.png" 
                                alt="Visualisation du système de matching" 
                                className="w-full h-auto max-h-[600px] object-cover"
                            />
                        </motion.div>
                    </div>
                </section>

                {/* Steps Section */}
                <section className="py-24 bg-dark-50 dark:bg-dark-900/30">
                    <div className="container-app">
                        <div className="grid md:grid-cols-3 gap-12">
                            {steps.map((step, idx) => (
                                <motion.div 
                                    key={idx}
                                    {...fadeIn}
                                    transition={{ ...fadeIn.transition, delay: idx * 0.2 }}
                                    className="relative p-10 bg-white dark:bg-dark-900 rounded-[2.5rem] border border-dark-100 dark:border-dark-800 shadow-sm"
                                >
                                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-8 shadow-lg ${
                                        step.color === 'primary' ? 'bg-primary-600 text-white' :
                                        step.color === 'accent' ? 'bg-accent-500 text-white' :
                                        'bg-green-500 text-white'
                                    }`}>
                                        {step.icon}
                                    </div>
                                    <h3 className="text-2xl font-bold text-dark-900 dark:text-white mb-4">{step.title}</h3>
                                    <p className="text-dark-500 dark:text-dark-400 leading-relaxed">{step.desc}</p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Focus Sections */}
                <section className="py-24 bg-white dark:bg-dark-950">
                    <div className="container-app">
                        <div className="grid lg:grid-cols-2 gap-20 items-center">
                            <motion.div {...fadeIn}>
                                <h2 className="text-3xl md:text-5xl font-display font-bold text-dark-950 dark:text-white mb-8">
                                    Pour les Porteurs de Projets
                                </h2>
                                <p className="text-xl text-dark-600 dark:text-dark-400 mb-8 leading-relaxed">
                                    Ne perdez plus de temps à chercher une aiguille dans une botte de foin. Décrivez votre projet, vos valeurs et le type de co-fondateur ou collaborateur qu'il vous faut.
                                </p>
                                <ul className="space-y-4">
                                    {[
                                        "Mise en avant de votre vision",
                                        "Accès à un vivier de talents qualifiés",
                                        "Filtres de recherche par compétences techniques",
                                        "Recommandations de profils affinitaires"
                                    ].map((item, i) => (
                                        <li key={i} className="flex items-center gap-3 text-dark-700 dark:text-dark-300">
                                            <FiStar className="text-primary-600 shrink-0" />
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </motion.div>
                            <motion.div {...fadeIn} className="p-12 bg-primary-50 dark:bg-primary-900/10 rounded-[3rem] border border-primary-100 dark:border-primary-800">
                                <FiTarget size={60} className="text-primary-600 mb-8" />
                                <h3 className="text-3xl font-bold mb-4 text-dark-950 dark:text-white transform -rotate-1">Objectif : La Cohésion</h3>
                                <p className="text-lg text-dark-600 dark:text-dark-400">
                                    Nous analysons plus que des CV. Nous cherchons l'adéquation humaine et la passion commune pour garantir que votre équipe soit soudée dès le premier jour.
                                </p>
                            </motion.div>
                        </div>
                    </div>
                </section>

                {/* Final Call to Action */}
                <section className="py-24 bg-dark-900 text-white rounded-[4rem] mx-4 md:mx-12 mb-20">
                    <div className="container-app text-center">
                        <motion.h2 {...fadeIn} className="text-4xl md:text-5xl font-display font-bold mb-8">
                            Alors, on commence quand ?
                        </motion.h2>
                        <motion.p {...fadeIn} className="text-xl text-dark-300 mb-12 max-w-2xl mx-auto">
                            Rejoignez la première communauté de mise en relation entrepreneuriale et profitez de la puissance du matching intelligent.
                        </motion.p>
                        <motion.div {...fadeIn} className="flex flex-wrap justify-center gap-6">
                            <button onClick={() => router.push('/choix-profil')} className="btn-primary px-10 h-16 text-lg rounded-2xl">
                                Créer mon compte gratuit
                            </button>
                            <button onClick={() => router.push('/projets')} className="btn-ghost border-2 border-white/20 hover:border-white/40 px-10 h-16 text-lg rounded-2xl">
                                Parcourir les projets
                            </button>
                        </motion.div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
