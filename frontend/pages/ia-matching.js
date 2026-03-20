import Head from 'next/head';
import { motion } from 'framer-motion';
import { FiCpu, FiBarChart2, FiUsers, FiCheckCircle, FiZap, FiTarget } from 'react-icons/fi';
import Header from '../components/Header';
import Footer from '../components/Footer';

export default function IAMatching() {
    return (
        <div className="min-h-screen flex flex-col pt-28 bg-white dark:bg-dark-950 font-body">
            <Head>
                <title>IA Matching Avancé | Assobis</title>
                <meta name="description" content="Découvrez comment notre intelligence artificielle révolutionne la recherche d'associés en Belgique." />
            </Head>

            <Header />

            <main className="flex-1">
                {/* Hero Section */}
                <section className="py-20 container-app">
                    <div className="flex flex-col lg:flex-row items-center gap-16">
                        <div className="flex-1 text-center lg:text-left">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="inline-block px-4 py-2 rounded-full bg-primary-100 text-primary-600 font-bold text-sm mb-6"
                            >
                                TECHNOLOGIE PROPRIÉTAIRE
                            </motion.div>
                            <h1 className="text-4xl md:text-6xl font-display font-bold text-dark-950 dark:text-white mb-6">
                                Le Matching <span className="text-primary-600">Boosté par l'IA</span>.
                            </h1>
                            <p className="text-xl text-dark-500 mb-10 leading-relaxed">
                                Notre IA analyse vos besoins et l’historique des associations réussies pour vous proposer les profils les plus alignés. Trouvez des associés compétents et motivés, prêts à s’investir.
                            </p>
                            <div className="flex flex-wrap gap-4 justify-center lg:justify-start">
                            </div>
                        </div>
                        <div className="flex-1 relative">
                            <div className="absolute inset-0 bg-primary-500/10 blur-[100px] rounded-full"></div>
                            <img 
                                src="/images/ia_hero_people.png?v=3" 
                                alt="Equipe utilisant le Matching IA" 
                                className="relative z-10 w-full rounded-[3rem] shadow-2xl"
                            />
                        </div>
                    </div>
                </section>

                {/* How it works */}
                <section className="py-24 bg-dark-50 dark:bg-dark-900/50">
                    <div className="container-app">
                        <div className="text-center mb-20">
                            <h2 className="text-3xl md:text-5xl font-display font-bold mb-6 italic">Comment fonctionne notre IA ?</h2>
                            <p className="text-dark-500 max-w-2xl mx-auto">Une approche data-driven pour des collaborations humaines durables.</p>
                        </div>

                        <div className="grid md:grid-cols-3 gap-12">
                            {[
                                { 
                                    title: "Analyse Sémantique", 
                                    icon: FiCpu, 
                                    desc: "Nous analysons plus de 50 points de données : compétences techniques, vision long-terme, et valeurs entrepreneuriales." 
                                },
                                { 
                                    title: "Predictive Scoring", 
                                    icon: FiBarChart2, 
                                    desc: "Notre modèle prédit le taux de réussite d'une association en comparant vos profils avec les binômes qui perdurent." 
                                },
                                { 
                                    title: "Filtrage Intelligent", 
                                    icon: FiUsers, 
                                    desc: "Évitez le bruit. L'IA élimine les profils non-pertinents pour vous concentrer sur les perles rares." 
                                }
                            ].map((item, i) => (
                                <motion.div 
                                    key={i}
                                    whileHover={{ y: -10 }}
                                    className="bg-white dark:bg-dark-900 p-10 rounded-[2.5rem] shadow-xl shadow-dark-200/5 transition-all"
                                >
                                    <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 text-primary-600 rounded-2xl flex items-center justify-center text-3xl mb-8">
                                        <item.icon />
                                    </div>
                                    <h3 className="text-2xl font-bold mb-4 italic">{item.title}</h3>
                                    <p className="text-dark-500 leading-relaxed">{item.desc}</p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Results Section */}
                <section className="py-32 container-app">
                    <div className="bg-dark-950 rounded-[4rem] p-12 md:p-20 text-white overflow-hidden relative">
                        <div className="grid lg:grid-cols-2 gap-16 items-center">
                            <div>
                                <h2 className="text-4xl md:text-5xl font-display font-bold mb-8 italic">Des résultats concrets.</h2>
                                <div className="space-y-6">
                                    {[
                                        "3x plus de chances de trouver un associé compatible.",
                                        "Réduction de 70% du temps de recherche initial.",
                                        "Accès à des profils vérifiés et ultra-qualifiés.",
                                        "Accompagnement IA tout au long de votre parcours."
                                    ].map((text, i) => (
                                        <div key={i} className="flex items-center gap-4">
                                            <FiCheckCircle className="text-primary-500 text-2xl shrink-0" />
                                            <span className="text-lg opacity-90">{text}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-6">
                                <div className="p-8 bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 text-center">
                                    <p className="text-4xl font-bold text-primary-500 mb-2">+250</p>
                                    <p className="text-sm opacity-60">Matches réussis</p>
                                </div>
                                <div className="p-8 bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 text-center">
                                    <p className="text-4xl font-bold text-primary-500 mb-2">92%</p>
                                    <p className="text-sm opacity-60">Taux de rétention</p>
                                </div>
                                <div className="p-8 bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 text-center">
                                    <p className="text-4xl font-bold text-primary-500 mb-2">&lt;2min</p>
                                    <p className="text-sm opacity-60">Temps de scoring</p>
                                </div>
                                <div className="p-8 bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 text-center">
                                    <p className="text-4xl font-bold text-primary-500 mb-2">Claude</p>
                                    <p className="text-sm opacity-60">Moteur IA</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
